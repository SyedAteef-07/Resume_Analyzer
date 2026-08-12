"use client";

import Link from "next/link";
import { useState } from "react";

interface AIAnalysis { strengths: string[]; weaknesses: string[]; recommendations: string[]; interviewQuestions: string[]; }
interface Analysis { resumeSkills: string[]; jobSkills: string[]; matchedSkills: string[]; missingSkills: string[]; skillScore: number; keywordScore: number; educationScore: number; experienceScore: number; semanticScore: number; finalScore: number; aiAnalysis?: AIAnalysis; }

const scoreColor = (score: number) => score >= 80 ? "text-emerald-300" : score >= 60 ? "text-sky-300" : score >= 40 ? "text-amber-300" : "text-rose-300";
const scoreRing = (score: number) => ({ background: `conic-gradient(#38bdf8 ${score * 3.6}deg, rgba(51,65,85,.7) 0deg)` });

export default function Dashboard() {
  const [resume, setResume] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const ready = Boolean(resume && jobDescription.trim());

  const handleAnalyze = async () => {
    if (!resume) return alert("Please upload your resume first.");
    if (!jobDescription.trim()) return alert("Please enter the job description.");
    try {
      setLoading(true); setAnalysis(null);
      const formData = new FormData();
      formData.append("resume", resume); formData.append("jobDescription", jobDescription);
      const response = await fetch("http://localhost:5000/api/resume/upload", { method: "POST", body: formData });
      const data = await response.json();
      if (data.success) setAnalysis(data.analysis); else alert(data.message || "Something went wrong.");
    } catch (error) { console.error("Upload error:", error); alert("Could not connect to the backend.");
    } finally { setLoading(false); }
  };

  const label = (score: number) => score >= 80 ? "Excellent match" : score >= 60 ? "Strong potential" : score >= 40 ? "Room to tailor" : "Needs improvement";
  const ai = analysis?.aiAnalysis;
  const metrics = analysis ? [["Skill match", analysis.skillScore, "bg-sky-400"], ["Keywords", analysis.keywordScore, "bg-violet-400"], ["Education", analysis.educationScore, "bg-emerald-400"], ["Experience", analysis.experienceScore, "bg-amber-400"], ["AI relevance", analysis.semanticScore, "bg-cyan-400"]] : [];

  return <main className="min-h-screen overflow-hidden bg-[#07111f] text-slate-100">
    <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_8%,rgba(14,165,233,.18),transparent_28%),radial-gradient(circle_at_88%_12%,rgba(139,92,246,.16),transparent_26%),radial-gradient(circle_at_55%_90%,rgba(16,185,129,.1),transparent_32%)]" />
    <nav className="relative border-b border-white/10 bg-slate-950/40 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6"><Link href="/" className="text-xl font-bold tracking-tight">Resume<span className="text-sky-400">AI</span></Link><div className="flex items-center gap-5 text-sm"><span className="hidden text-slate-400 sm:block">Your career co-pilot</span><Link href="/history" className="rounded-full border border-white/10 px-4 py-2 text-slate-300 transition hover:border-sky-400/50 hover:text-white">History</Link></div></div></nav>

    <section className="relative mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:py-14">
      <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_.8fr]"><div><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-sky-200"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" />AI-POWERED CAREER INTELLIGENCE</div><h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Know exactly what your <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">next application</span> needs.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-slate-400">Upload your resume, add a role, and uncover the skills, language, and experience that make your profile stand out.</p></div><div className="rounded-2xl border border-white/10 bg-white/[.045] p-5 shadow-2xl shadow-sky-950/30 backdrop-blur"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-300">Analysis readiness</p><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ready ? "bg-emerald-400/15 text-emerald-300" : "bg-slate-700/60 text-slate-400"}`}>{ready ? "Ready" : "In progress"}</span></div><div className="mt-5 flex gap-2">{[Boolean(resume), Boolean(jobDescription.trim())].map((done, i) => <div key={i} className={`h-2 flex-1 rounded-full transition-all ${done ? "bg-sky-400" : "bg-slate-700"}`} />)}</div><div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-400"><span className={resume ? "text-sky-200" : ""}>01 · Resume {resume ? "added" : "needed"}</span><span className={jobDescription.trim() ? "text-sky-200" : ""}>02 · Role {jobDescription.trim() ? "added" : "needed"}</span></div></div></div>

      <div className="mt-10 grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 backdrop-blur sm:p-7"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold text-slate-100">Your resume</p><p className="mt-1 text-sm text-slate-400">PDF or DOCX · max 5 MB</p></div><span className="rounded-xl bg-sky-400/10 p-2 text-xl">⌁</span></div><label className={`mt-6 flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition ${resume ? "border-sky-400/50 bg-sky-400/[.07]" : "border-slate-600 bg-slate-950/30 hover:border-sky-400/60 hover:bg-sky-400/[.04]"}`}><span className="text-4xl">{resume ? "✓" : "↑"}</span><p className="mt-3 font-medium text-slate-200">{resume ? resume.name : "Drop your resume here"}</p><p className="mt-1 text-xs text-slate-500">{resume ? `${(resume.size / 1024).toFixed(1)} KB · Click to replace` : "or click to browse files"}</p><input type="file" accept=".pdf,.docx" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) setResume(file); }} /></label></section>
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-xl shadow-black/10 backdrop-blur sm:p-7"><div className="flex items-start justify-between"><div><p className="text-sm font-semibold text-slate-100">Target role</p><p className="mt-1 text-sm text-slate-400">Paste the complete job description.</p></div><span className="rounded-xl bg-violet-400/10 p-2 text-xl">✦</span></div><textarea value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Paste the job description, responsibilities, and must-have skills here..." className="mt-6 h-52 w-full resize-none rounded-2xl border border-slate-700/80 bg-slate-950/50 p-4 text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-sky-400/70 focus:ring-4 focus:ring-sky-400/10" /><div className="mt-3 flex items-center justify-between text-xs text-slate-500"><span>More detail means sharper insights</span><span>{jobDescription.length.toLocaleString()} characters</span></div></section>
      </div>
      <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-sky-400/15 bg-gradient-to-r from-sky-500/10 to-violet-500/10 p-4 sm:flex-row sm:px-6"><p className="text-sm text-slate-300"><span className="mr-2 text-sky-300">✦</span>Your analysis includes ATS scoring, skill gaps, and AI insights.</p><button onClick={handleAnalyze} disabled={loading || !ready} className="group inline-flex min-w-52 items-center justify-center gap-2 rounded-xl bg-sky-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40">{loading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />Analyzing...</> : <>Analyze resume <span className="transition group-hover:translate-x-1">→</span></>}</button></div>

      {analysis && <section className="mt-14 animate-in fade-in slide-in-from-bottom-4 duration-700"><div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[.18em] text-sky-300">Your results</p><h2 className="mt-2 text-3xl font-bold">A clearer path to the interview.</h2></div><p className="text-sm text-slate-400">Based on your resume and target role</p></div><div className="grid gap-5 lg:grid-cols-[.75fr_1.25fr]"><section className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-sky-500/15 via-slate-900 to-violet-500/15 p-8"><div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" /><p className="relative text-sm font-medium text-sky-100">OVERALL ATS SCORE</p><div className="relative mt-6 flex items-center gap-6"><div className="grid h-32 w-32 shrink-0 place-items-center rounded-full p-2" style={scoreRing(analysis.finalScore)}><div className="grid h-full w-full place-items-center rounded-full bg-[#0b1727]"><span className="text-3xl font-bold">{analysis.finalScore}%</span></div></div><div><p className={`text-xl font-semibold ${scoreColor(analysis.finalScore)}`}>{label(analysis.finalScore)}</p><p className="mt-2 text-sm leading-6 text-slate-400">Your score combines skills, role language, education, experience, and semantic relevance.</p></div></div></section><section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6"><div className="flex items-center justify-between"><h3 className="font-semibold">Score breakdown</h3><span className="text-xs text-slate-500">Live analysis</span></div><div className="mt-5 grid gap-4 sm:grid-cols-2">{metrics.map(([name, score, color]) => <div key={String(name)}><div className="flex justify-between text-sm"><span className="text-slate-400">{name}</span><span className="font-semibold text-slate-200">{score}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} /></div></div>)}</div></section></div>
      <div className="mt-5 grid gap-5 md:grid-cols-2"><SkillPanel title="Matched skills" subtitle="Strengths already visible to recruiters" skills={analysis.matchedSkills} tone="green" /><SkillPanel title="Skills to strengthen" subtitle="Only add skills you genuinely have" skills={analysis.missingSkills} tone="red" /></div>
      <section className="mt-5 grid gap-5 lg:grid-cols-2">{ai && <><InsightCard title="What is working" icon="↗" color="text-emerald-300" items={ai.strengths} /><InsightCard title="How to improve" icon="✦" color="text-amber-300" items={[...ai.weaknesses, ...ai.recommendations]} /></>}<InsightCard title="Interview prep" icon="?" color="text-sky-300" items={ai?.interviewQuestions ?? []} /></section></section>}
    </section>
  </main>;
}

function SkillPanel({ title, subtitle, skills, tone }: { title: string; subtitle: string; skills: string[]; tone: "green" | "red" }) {
  const classes = tone === "green" ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200" : "border-rose-400/20 bg-rose-400/10 text-rose-200";
  return <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6"><h3 className="font-semibold">{title} <span className="ml-1 text-slate-500">{skills.length}</span></h3><p className="mt-1 text-sm text-slate-500">{subtitle}</p><div className="mt-5 flex flex-wrap gap-2">{skills.length ? skills.map((skill) => <span key={skill} className={`rounded-full border px-3 py-1.5 text-sm ${classes}`}>{tone === "green" ? "✓" : "+"} {skill}</span>) : <p className="text-sm text-slate-500">Nothing to show yet.</p>}</div></section>;
}

function InsightCard({ title, icon, color, items }: { title: string; icon: string; color: string; items: string[] }) {
  if (!items.length) return null;
  return <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6"><div className="flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-lg bg-white/5 font-bold ${color}`}>{icon}</span><h3 className="font-semibold">{title}</h3></div><ul className="mt-5 space-y-3">{items.map((item, index) => <li key={`${item}-${index}`} className="border-l border-slate-700 pl-3 text-sm leading-6 text-slate-300">{item}</li>)}</ul></section>;
}
