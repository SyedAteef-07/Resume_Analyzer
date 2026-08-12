"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Analysis = {
  id: number;
  resume_name: string;
  keyword_score: number;
  semantic_score: number;
  education_score: number;
  experience_score: number;
  final_score: number;
  recommendations: string[];
  created_at: string;
};

const scoreColor = (score: number) =>
  score >= 80 ? "text-green-400" : score >= 60 ? "text-blue-400" : score >= 40 ? "text-yellow-400" : "text-red-400";

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalyses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:5000/api/analyses");
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message);
      setAnalyses(data.analyses);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not load analysis history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchAnalyses(); }, [fetchAnalyses]);

  return <main className="min-h-screen bg-slate-950 text-white">
    <nav className="border-b border-slate-800"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
      <Link href="/" className="text-2xl font-bold">Resume<span className="text-blue-500">AI</span></Link>
      <div className="flex gap-6"><Link href="/dashboard" className="text-slate-400 hover:text-white">Dashboard</Link><span className="font-medium">History</span></div>
    </div></nav>
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="text-center"><h1 className="text-4xl font-bold">Analysis History</h1><p className="mt-3 text-slate-400">Review your previous resume analyses and scores.</p></div>
      {loading && <div className="mt-16 text-center text-slate-400"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" /><p className="mt-5">Loading analysis history...</p></div>}
      {!loading && error && <div className="mx-auto mt-12 max-w-xl rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-300"><p>{error}</p><button onClick={() => void fetchAnalyses()} className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700">Try again</button></div>}
      {!loading && !error && analyses.length === 0 && <div className="mx-auto mt-14 max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center"><h2 className="text-2xl font-bold">No analyses yet</h2><p className="mt-3 text-slate-400">Analyze a resume to build your history.</p><Link href="/dashboard" className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700">Analyze a resume</Link></div>}
      {!loading && !error && analyses.length > 0 && <div className="mt-12 space-y-5">{analyses.map((analysis) => <article key={analysis.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-6"><div className="flex flex-col justify-between gap-5 sm:flex-row"><div><p className="text-sm text-slate-500">Analysis #{analysis.id} · {new Date(analysis.created_at).toLocaleString()}</p><h2 className="mt-1 text-xl font-semibold">{analysis.resume_name}</h2></div><div className="sm:text-right"><p className="text-sm text-slate-400">ATS score</p><p className={`text-4xl font-bold ${scoreColor(analysis.final_score)}`}>{analysis.final_score}%</p></div></div><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Keyword", analysis.keyword_score, "text-purple-400"], ["AI semantic", analysis.semantic_score, "text-cyan-400"], ["Education", analysis.education_score, "text-green-400"], ["Experience", analysis.experience_score, "text-yellow-400"]].map(([label, score, color]) => <div key={String(label)} className="rounded-xl bg-slate-800 p-3"><p className="text-xs text-slate-500">{label}</p><p className={`mt-1 text-xl font-semibold ${color}`}>{score}%</p></div>)}</div>{analysis.recommendations?.[0] && <p className="mt-5 text-sm text-slate-300">{analysis.recommendations[0]}</p>}<Link href={`/history/${analysis.id}`} className="mt-5 inline-block text-sm font-medium text-blue-400 hover:text-blue-300">View details →</Link></article>)}</div>}
    </section>
  </main>;
}
