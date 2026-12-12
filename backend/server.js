require("dotenv").config();

const { createHash, randomBytes } = require("node:crypto");
const { readFileSync } = require('node:fs');
const path = require('node:path');
const express = require('express');
const multer = require("multer");
const axios = require("axios");
const pool = require("./config/db");
const { extractResumeText, PDF, DOCX } = require("./services/resumeParser");
const { analyzeResume } = require("./services/analyzer");
const { compareText } = require("./services/textEvidence");

const app = express();
app.disable("x-powered-by");

const cookieName = "resume_history";
const aiUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, fieldSize: 64 * 1024, fields: 1, files: 1 },
});

function historyToken(req) {
  return req.headers.cookie?.match(/(?:^|;\s*)resume_history=([a-f0-9]{64})(?:;|$)/)?.[1];
}

function ownerHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

app.get(["/", "/health", "/api/health"], (_req, res) => res.json({ success: true }));

app.get("/api/analyses", async (req, res) => {
  const token = historyToken(req);
  if (!token) return res.json({ success: true, analyses: [] });

  const result = await pool.query(
    `SELECT id, resume_name, final_score, semantic_score, created_at
     FROM analyses WHERE owner_hash = $1
     ORDER BY created_at DESC, id DESC LIMIT 100`,
    [ownerHash(token)]
  );
  res.json({ success: true, analyses: result.rows });
});

app.get("/api/analyses/:id", async (req, res) => {
  const { id } = req.params;
  const token = historyToken(req);
  if (!/^\d{1,10}$/.test(id) || Number(id) < 1 || Number(id) > 2147483647 || !token) {
    return res.status(404).json({ success: false, message: "Report not found for this browser." });
  }

  const result = await pool.query(
    `SELECT id, resume_name, job_description, skill_score, keyword_score, semantic_score,
            education_score, experience_score, final_score, matched_skills, missing_skills,
            recommendations, matched_requirements, partial_matches, improvement_areas, evidence_mode, created_at
     FROM analyses WHERE id = $1 AND owner_hash = $2`,
    [id, ownerHash(token)]
  );
  if (!result.rowCount) {
    return res.status(404).json({ success: false, message: "Report not found for this browser." });
  }
  res.json({ success: true, analysis: result.rows[0] });
});

let activeUploads = 0;
const maxActiveUploads = Number(process.env.MAX_ACTIVE_UPLOADS) || 4;

function limitUploadConcurrency(_req, res, next) {
  if (activeUploads >= maxActiveUploads) {
    return res.status(503).json({ success: false, message: "The service is busy. Try again shortly." });
  }
  activeUploads += 1;
  res.once("close", () => { activeUploads -= 1; });
  next();
}

app.post("/api/resume/upload", limitUploadConcurrency, upload.single("resume"), async (req, res) => {
  const file = req.file;
  const jobDescription = typeof req.body?.jobDescription === "string" ? req.body.jobDescription.trim() : "";
  if (jobDescription.length < 30 || jobDescription.length > 12000) {
    return res.status(400).json({ success: false, message: "Enter a job description between 30 and 12,000 characters." });
  }
  const extension = file?.originalname.toLowerCase().split(".").pop();
  const mime = extension === "pdf" ? PDF : extension === "docx" ? DOCX : null;
  if (!file || !mime) {
    return res.status(400).json({ success: false, message: "Choose a PDF or DOCX resume." });
  }

  let resumeText;
  try {
    resumeText = (await extractResumeText(file.buffer, mime)).trim();
  } catch {
    return res.status(422).json({ success: false, message: "This file could not be read. Try exporting a fresh PDF or DOCX." });
  }
  if (resumeText.length < 20 || resumeText.length > 60000) {
    return res.status(422).json({ success: false, message: "Use a text-based resume with 20 to 60,000 characters. Scanned PDFs need a text layer." });
  }

  const analysis = analyzeResume(resumeText, jobDescription);
  let semantic = {
    semanticScore: null, matchedRequirements: [], partialMatches: [], improvementAreas: [], recommendations: [],
  };
  const textMode = process.env.EVIDENCE_MODE === "text";
  if (textMode) {
    semantic = compareText(resumeText, jobDescription);
  } else {
    try {
      const { data } = await axios.post(new URL("/analyze", aiUrl).href,
        { resumeText, jobDescription }, { timeout: 25000 });
      if (data.success && Number.isInteger(data.semanticScore) && data.semanticScore >= 0 && data.semanticScore <= 100 &&
          ["matchedRequirements", "partialMatches", "improvementAreas", "recommendations"].every(key => Array.isArray(data[key]))) {
        semantic = data;
      }
    } catch (error) {
      console.warn("Semantic analysis unavailable", error.code || error.name);
    }
  }
  const evidenceMode = textMode ? "text" : semantic.semanticScore === null ? null : "model";

  const finalScore = semantic.semanticScore === null
    ? analysis.finalScore
    : Math.round(analysis.finalScore * 0.75 + semantic.semanticScore * 0.25);
  const recommendations = [...new Set([...analysis.recommendations, ...semantic.recommendations])];
  const existingToken = historyToken(req);
  const token = existingToken || randomBytes(32).toString("hex");
  const saved = await pool.query(
    `INSERT INTO analyses (
      owner_hash, resume_name, job_description, resume_skills, job_skills, matched_skills, missing_skills,
      skill_score, keyword_score, semantic_score, education_score, experience_score, final_score,
      recommendations, matched_requirements, partial_matches, improvement_areas, evidence_mode
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
    RETURNING id, created_at`,
    [
      ownerHash(token), file.originalname, jobDescription,
      JSON.stringify(analysis.resumeSkills), JSON.stringify(analysis.jobSkills),
      JSON.stringify(analysis.matchedSkills), JSON.stringify(analysis.missingSkills),
      analysis.skillScore, analysis.keywordScore, semantic.semanticScore, analysis.educationScore,
      analysis.experienceScore, finalScore, JSON.stringify(recommendations),
      JSON.stringify(semantic.matchedRequirements), JSON.stringify(semantic.partialMatches),
      JSON.stringify(semantic.improvementAreas), evidenceMode,
    ]
  );

  if (!existingToken) {
    res.cookie(cookieName, token, {
      httpOnly: true, sameSite: "strict", secure: process.env.SECURE_COOKIES === "true", maxAge: 365 * 86400000,
    });
  }

  res.json({
    success: true,
    analysis: {
      ...saved.rows[0], resume_name: file.originalname, job_description: jobDescription,
      final_score: finalScore, skill_score: analysis.skillScore, keyword_score: analysis.keywordScore,
      education_score: analysis.educationScore, experience_score: analysis.experienceScore,
      semantic_score: semantic.semanticScore, matched_skills: analysis.matchedSkills,
      missing_skills: analysis.missingSkills, recommendations,
      matched_requirements: semantic.matchedRequirements, partial_matches: semantic.partialMatches,
      improvement_areas: semantic.improvementAreas,
      evidence_mode: evidenceMode,
    },
  });
});

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError || /^(Multipart:|Unexpected end of form)/.test(error.message)) {
    const oversized = ["LIMIT_FILE_SIZE", "LIMIT_FIELD_VALUE"].includes(error.code);
    return res.status(oversized ? 413 : 400).json({
      success: false,
      message: oversized ? "The upload exceeds the file or text limit." : "Upload one resume and one job description.",
    });
  }
  console.error("Request failed", error.code || error.name);
  res.status(500).json({ success: false, message: "The analysis service could not complete this request. Try again shortly." });
});

async function start() {
  await pool.query(readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
  const server = app.listen(Number(process.env.PORT || 5000), process.env.API_HOST || "0.0.0.0");
  server.requestTimeout = 60000;
  server.on("listening", () => console.log("Resume API listening"));
}

start().catch(async (error) => {
  console.error("Could not initialize the database", error.code || error.name);
  await pool.end();
  process.exitCode = 1;
});
