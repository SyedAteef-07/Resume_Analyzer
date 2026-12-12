"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Report, readResponse, type Analysis } from "../report";

const MAX_FILE = 5 * 1024 * 1024;
const MAX_DESCRIPTION = 12000;

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    if (!file || !/\.(pdf|docx)$/i.test(file.name) || file.size > MAX_FILE) {
      setError("Choose a PDF or DOCX file up to 5 MB.");
      return;
    }
    if (description.trim().length < 30) {
      setError("Enter at least 30 characters from the job description.");
      return;
    }
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const body = new FormData();
      body.append("resume", file);
      body.append("jobDescription", description.trim());
      const result = await readResponse(await fetch("/api/resume/upload", { method: "POST", body }));
      setAnalysis(result.analysis);
      requestAnimationFrame(() => document.getElementById("results-heading")?.focus());
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not analyze the resume.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main id="main" className="shell workspace">
      <header className="page-heading"><h1>Analyze your resume</h1><p>Upload your resume and paste the job description for the role you’re targeting.</p></header>
      <form onSubmit={submit} aria-busy={loading}>
        <div className="two-columns input-grid">
          <section className="panel section-panel">
            <label htmlFor="resume" className="field-label">Resume file</label>
            <p id="file-help" className="muted small">Text-based PDF or DOCX, up to 5 MB.</p>
            <div className="file-area">
              <input type="file" id="resume" name="resume" accept=".pdf,.docx" required disabled={loading} aria-describedby="file-help" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
            </div>
          </section>
          <section className="panel section-panel">
            <label htmlFor="job-description" className="field-label">Job description</label>
            <p id="description-help" className="muted small">Include responsibilities and qualifications.</p>
            <textarea id="job-description" name="jobDescription" required minLength={30} maxLength={MAX_DESCRIPTION} disabled={loading} aria-describedby="description-help" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Paste the job description here…" />
            <p className="small muted count">{description.length.toLocaleString()} / 12,000</p>
          </section>
        </div>
        <div className="form-actions">
          <button className="button" type="submit" disabled={loading}>{loading ? "Analyzing…" : "Analyze resume"}</button>
          <p className="small muted">The service stores the report, job description, and selected resume excerpts. View saved reports from this browser.</p>
        </div>
        {loading && <p className="notice" role="status">Reading your resume and comparing it with the job description.</p>}
        {error && <p role="alert" className="notice error">{error}</p>}
      </form>
      {analysis && <section className="result-section" aria-labelledby="results-heading">
        <div className="row"><h2 id="results-heading" tabIndex={-1}>Your report</h2><Link href={`/history/${analysis.id}`}>Open saved report →</Link></div>
        <Report analysis={analysis} />
      </section>}
    </main>
  );
}
