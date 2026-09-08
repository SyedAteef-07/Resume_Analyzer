const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");

const {
  extractResumeText
} = require("./services/resumeParser");

const {
  analyzeResume
} = require("./services/analyzer");

require("dotenv").config();

const pool = require("./config/db");

const app = express();


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true
  })
);


// =====================================================
// MULTER CONFIGURATION
// =====================================================

const storage = multer.diskStorage({

  destination: function (req, file, cb) {

    cb(null, "uploads/");

  },

  filename: function (req, file, cb) {

    const uniqueName =
      Date.now() + "-" + file.originalname;

    cb(null, uniqueName);

  }

});


const upload = multer({

  storage: storage,

  limits: {

    fileSize:
      5 * 1024 * 1024

  },

  fileFilter: function (req, file, cb) {

    const allowedTypes = [

      "application/pdf",

      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    ];


    if (
      allowedTypes.includes(
        file.mimetype
      )
    ) {

      cb(null, true);

    } else {

      cb(
        new Error(
          "Only PDF and DOCX files are allowed."
        )
      );

    }

  }

});


// =====================================================
// TEST ROUTE
// =====================================================

app.get("/", (req, res) => {

  res.json({

    success: true,

    message:
      "AI Resume Analyzer Backend is running!"

  });

});


// =====================================================
// ANALYSIS HISTORY
// =====================================================

app.get("/api/analyses", async (req, res) => {

  try {

    const result = await pool.query(

      `SELECT id, resume_name, keyword_score, semantic_score,
              education_score, experience_score, final_score,
              recommendations, created_at
       FROM analyses
       ORDER BY created_at DESC, id DESC`

    );


    res.json({

      success: true,

      analyses: result.rows

    });

  } catch (error) {

    console.error(
      "Could not load analysis history:",
      error
    );

    res.status(500).json({

      success: false,

      message:
        "Could not load analysis history."

    });

  }

});


// =====================================================
// GET SINGLE ANALYSIS
// =====================================================

app.get("/api/analyses/:id", async (req, res) => {

  const id =
    Number(req.params.id);


  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {

    return res.status(400).json({

      success: false,

      message:
        "A valid analysis ID is required."

    });

  }


  try {

    const result = await pool.query(

      "SELECT * FROM analyses WHERE id = $1",

      [id]

    );


    if (result.rowCount === 0) {

      return res.status(404).json({

        success: false,

        message:
          "Analysis not found."

      });

    }


    res.json({

      success: true,

      analysis:
        result.rows[0]

    });

  } catch (error) {

    console.error(
      "Could not load analysis:",
      error
    );


    res.status(500).json({

      success: false,

      message:
        "Could not load this analysis."

    });

  }

});


// =====================================================
// RESUME UPLOAD + ANALYSIS
// =====================================================

app.post(

  "/api/resume/upload",

  upload.single("resume"),

  async (req, res) => {

    try {

      // -------------------------------------------------
      // Check if resume exists
      // -------------------------------------------------

      if (!req.file) {

        return res.status(400).json({

          success: false,

          message:
            "No resume uploaded."

        });

      }


      console.log("");

      console.log(
        "================================"
      );

      console.log(
        "RESUME RECEIVED"
      );

      console.log(
        "================================"
      );

      console.log(
        req.file.originalname
      );


      // -------------------------------------------------
      // Extract resume text
      // -------------------------------------------------

      const resumeText =
        await extractResumeText(

          req.file.path,

          req.file.mimetype

        );


      console.log("");

      console.log(
        "--------------------------------"
      );

      console.log(
        "EXTRACTED RESUME TEXT"
      );

      console.log(
        "--------------------------------"
      );

      console.log(resumeText);

      console.log(
        "--------------------------------"
      );


      // -------------------------------------------------
      // Get job description
      // -------------------------------------------------

      const jobDescription =
        req.body.jobDescription;


      if (
        !jobDescription ||
        !jobDescription.trim()
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Job description is required."

        });

      }


      console.log("");

      console.log(
        "--------------------------------"
      );

      console.log(
        "JOB DESCRIPTION"
      );

      console.log(
        "--------------------------------"
      );

      console.log(
        jobDescription
      );

      console.log(
        "--------------------------------"
      );


      // =================================================
      // TRADITIONAL ATS ANALYSIS
      // =================================================

      const analysis =
        analyzeResume(

          resumeText,

          jobDescription

        );


      // =================================================
      // AI SEMANTIC / NLP ANALYSIS
      // =================================================

      let semanticScore = 0;


      // Existing AI analysis structure
      let aiAnalysis = {

        strengths: [],

        weaknesses: [],

        recommendations: [],

        interviewQuestions: []

      };


      // New NLP requirement-level analysis
      let matchedRequirements = [];

      let partialMatches = [];

      let improvementAreas = [];

      let nlpRecommendations = [];


      try {

        console.log("");

        console.log(
          "--------------------------------"
        );

        console.log(
          "CONTACTING AI SERVICE"
        );

        console.log(
          "--------------------------------"
        );


        const aiResponse =

          await axios.post(

            "http://127.0.0.1:8000/analyze",

            {

              resumeText:
                resumeText,

              jobDescription:
                jobDescription

            }

          );


        // ------------------------------------------------
        // Get semantic score
        // ------------------------------------------------

        semanticScore =
          aiResponse.data.semanticScore || 0;


        // ------------------------------------------------
        // Get NEW NLP requirement analysis
        // ------------------------------------------------

        matchedRequirements =
          aiResponse.data.matchedRequirements || [];


        partialMatches =
          aiResponse.data.partialMatches || [];


        improvementAreas =
          aiResponse.data.improvementAreas || [];


        nlpRecommendations =
          aiResponse.data.recommendations || [];


        // ------------------------------------------------
        // Get existing AI generated analysis
        // ------------------------------------------------

        if (
          aiResponse.data.aiAnalysis
        ) {

          aiAnalysis =
            aiResponse.data.aiAnalysis;

        }


        // ------------------------------------------------
        // Console output
        // ------------------------------------------------

        console.log(
          "AI Semantic Score:",
          semanticScore + "%"
        );


        console.log("");

        console.log(
          "Matched Requirements:"
        );

        console.log(
          matchedRequirements
        );


        console.log("");

        console.log(
          "Partial Matches:"
        );

        console.log(
          partialMatches
        );


        console.log("");

        console.log(
          "Improvement Areas:"
        );

        console.log(
          improvementAreas
        );


        console.log("");

        console.log(
          "NLP Recommendations:"
        );

        console.log(
          nlpRecommendations
        );


        console.log("");

        console.log(
          "AI Strengths:"
        );

        console.log(
          aiAnalysis.strengths
        );


        console.log("");

        console.log(
          "AI Weaknesses:"
        );

        console.log(
          aiAnalysis.weaknesses
        );


        console.log("");

        console.log(
          "AI Recommendations:"
        );

        console.log(
          aiAnalysis.recommendations
        );


        console.log("");

        console.log(
          "Interview Questions:"
        );

        console.log(
          aiAnalysis.interviewQuestions
        );


      } catch (aiError) {

        console.error("");

        console.error(
          "================================"
        );

        console.error(
          "AI SERVICE ERROR"
        );

        console.error(
          "================================"
        );

        console.error(
          aiError.message
        );

        console.error("");

        console.error(
          "Make sure the Python AI service is running:"
        );

        console.error(
          "uvicorn app:app --reload --port 8000"
        );

        console.error(
          "================================"
        );

      }


      // =================================================
      // CALCULATE COMBINED SCORE
      // =================================================

      const traditionalScore =
        analysis.finalScore;


      const combinedScore =
        Math.round(

          traditionalScore * 0.75 +

          semanticScore * 0.25

        );


      // =================================================
      // ADD AI / NLP DATA TO ANALYSIS
      // =================================================

      analysis.semanticScore =
        semanticScore;


      analysis.aiAnalysis =
        aiAnalysis;


      // New NLP fields

      analysis.matchedRequirements =
        matchedRequirements;


      analysis.partialMatches =
        partialMatches;


      analysis.improvementAreas =
        improvementAreas;


      analysis.nlpRecommendations =
        nlpRecommendations;


      // -------------------------------------------------
      // Replace traditional score with combined score
      // -------------------------------------------------

      analysis.finalScore =
        combinedScore;


      // =================================================
      // DISPLAY COMPLETE ANALYSIS
      // =================================================

      console.log("");

      console.log(
        "================================"
      );

      console.log(
        "ATS ANALYSIS"
      );

      console.log(
        "================================"
      );


      console.log(
        "Resume Skills:"
      );

      console.log(
        analysis.resumeSkills
      );


      console.log(
        "Job Skills:"
      );

      console.log(
        analysis.jobSkills
      );


      console.log(
        "Matched Skills:"
      );

      console.log(
        analysis.matchedSkills
      );


      console.log(
        "Missing Skills:"
      );

      console.log(
        analysis.missingSkills
      );


      console.log(
        "Skill Score:"
      );

      console.log(
        analysis.skillScore + "%"
      );


      console.log(
        "Keyword Score:"
      );

      console.log(
        analysis.keywordScore + "%"
      );


      console.log(
        "Education Score:"
      );

      console.log(
        analysis.educationScore + "%"
      );


      console.log(
        "Experience Score:"
      );

      console.log(
        analysis.experienceScore + "%"
      );


      console.log(
        "AI Semantic Score:"
      );

      console.log(
        analysis.semanticScore + "%"
      );


      console.log(
        "Traditional ATS Score:"
      );

      console.log(
        traditionalScore + "%"
      );


      console.log(
        "FINAL COMBINED ATS SCORE:"
      );

      console.log(
        analysis.finalScore + "%"
      );


      console.log("");

      console.log(
        "NLP MATCHED REQUIREMENTS:"
      );

      console.log(
        JSON.stringify(
          analysis.matchedRequirements,
          null,
          2
        )
      );


      console.log("");

      console.log(
        "NLP PARTIAL MATCHES:"
      );

      console.log(
        JSON.stringify(
          analysis.partialMatches,
          null,
          2
        )
      );


      console.log("");

      console.log(
        "NLP IMPROVEMENT AREAS:"
      );

      console.log(
        JSON.stringify(
          analysis.improvementAreas,
          null,
          2
        )
      );


      console.log("");

      console.log(
        "NLP RECOMMENDATIONS:"
      );

      console.log(
        JSON.stringify(
          analysis.nlpRecommendations,
          null,
          2
        )
      );


      console.log("");

      console.log(
        "AI ANALYSIS:"
      );

      console.log(
        JSON.stringify(
          analysis.aiAnalysis,
          null,
          2
        )
      );


      console.log(
        "================================"
      );


      // =================================================
      // SAVE ANALYSIS HISTORY
      // =================================================

      const savedAnalysis =
        await pool.query(

          `INSERT INTO analyses (
            resume_name,
            job_description,
            resume_skills,
            job_skills,
            matched_skills,
            missing_skills,
            skill_score,
            keyword_score,
            semantic_score,
            education_score,
            experience_score,
            final_score,
            recommendations
          ) VALUES (
            $1,
            $2,
            $3::jsonb,
            $4::jsonb,
            $5::jsonb,
            $6::jsonb,
            $7,
            $8,
            $9,
            $10,
            $11,
            $12,
            $13::jsonb
          )
          RETURNING id, created_at`,

          [

            req.file.originalname,

            jobDescription,

            JSON.stringify(
              analysis.resumeSkills
            ),

            JSON.stringify(
              analysis.jobSkills
            ),

            JSON.stringify(
              analysis.matchedSkills
            ),

            JSON.stringify(
              analysis.missingSkills
            ),

            analysis.skillScore,

            analysis.keywordScore,

            analysis.semanticScore,

            analysis.educationScore,

            analysis.experienceScore,

            analysis.finalScore,

            JSON.stringify([

              ...analysis.recommendations,

              ...nlpRecommendations,

              ...aiAnalysis.recommendations

            ])

          ]

        );


      // =================================================
      // SEND RESPONSE TO FRONTEND
      // =================================================

      res.json({

        success: true,

        message:
          "Resume analyzed successfully!",

        analysisId:
          savedAnalysis.rows[0].id,


        // ------------------------------------------------
        // Uploaded file information
        // ------------------------------------------------

        file: {

          originalName:
            req.file.originalname,

          fileName:
            req.file.filename,

          size:
            req.file.size,

          type:
            req.file.mimetype

        },


        // ------------------------------------------------
        // Resume text
        // ------------------------------------------------

        resumeText:
          resumeText,


        // ------------------------------------------------
        // Job description
        // ------------------------------------------------

        jobDescription:
          jobDescription,


        // ------------------------------------------------
        // Complete analysis
        // ------------------------------------------------

        analysis: {

          ...analysis,

          aiAnalysis:
            aiAnalysis,

          matchedRequirements:
            matchedRequirements,

          partialMatches:
            partialMatches,

          improvementAreas:
            improvementAreas,

          nlpRecommendations:
            nlpRecommendations

        }

      });


    } catch (error) {

      console.error("");

      console.error(
        "================================"
      );

      console.error(
        "ERROR PROCESSING RESUME"
      );

      console.error(
        "================================"
      );

      console.error(
        error
      );


      res.status(500).json({

        success: false,

        message:
          "Could not process the resume.",

        error:
          error.message

      });

    }

  }

);


// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use(

  (error, req, res, next) => {

    console.error(
      "Server error:",
      error.message
    );


    res.status(500).json({

      success: false,

      message:
        error.message ||
        "Something went wrong."

    });

  }

);


// =====================================================
// START SERVER
// =====================================================

const PORT =
  process.env.PORT || 5000;


app.listen(

  PORT,

  () => {

    console.log("");

    console.log(
      "================================"
    );

    console.log(
      `Backend running on http://localhost:${PORT}`
    );

    console.log(
      "================================"
    );

  }

);