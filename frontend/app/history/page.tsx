"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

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
  score >= 80
    ? "text-emerald-300"
    : score >= 60
      ? "text-sky-300"
      : score >= 40
        ? "text-amber-300"
        : "text-rose-300";

const scoreBg = (score: number) =>
  score >= 80
    ? "border-emerald-400/20 bg-emerald-400/10"
    : score >= 60
      ? "border-sky-400/20 bg-sky-400/10"
      : score >= 40
        ? "border-amber-400/20 bg-amber-400/10"
        : "border-rose-400/20 bg-rose-400/10";

const getScoreLabel = (score: number) =>
  score >= 80
    ? "Excellent"
    : score >= 60
      ? "Strong"
      : score >= 40
        ? "Needs tailoring"
        : "Needs improvement";

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchAnalyses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/analyses"
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not load analysis history."
        );
      }

      setAnalyses(data.analyses);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not load analysis history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAnalyses();
  }, [fetchAnalyses]);

  const filteredAnalyses = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return analyses;

    return analyses.filter((analysis) =>
      analysis.resume_name.toLowerCase().includes(query)
    );
  }, [analyses, search]);

  const stats = useMemo(() => {
    if (!analyses.length) {
      return {
        total: 0,
        average: 0,
        best: 0,
      };
    }

    const total = analyses.length;

    const average = Math.round(
      analyses.reduce(
        (sum, analysis) => sum + analysis.final_score,
        0
      ) / total
    );

    const best = Math.max(
      ...analyses.map((analysis) => analysis.final_score)
    );

    return {
      total,
      average,
      best,
    };
  }, [analyses]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#07111f] text-slate-100">

      {/* Background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-[-10%] top-[-10%] h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute right-[-10%] top-[5%] h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute bottom-[-15%] left-[40%] h-96 w-96 rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="relative border-b border-white/10 bg-slate-950/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">

          <Link
            href="/"
            className="text-xl font-bold tracking-tight"
          >
            Resume<span className="text-sky-400">AI</span>
          </Link>

          <div className="flex items-center gap-2 text-sm">

            <Link
              href="/dashboard"
              className="rounded-full px-4 py-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              Dashboard
            </Link>

            <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 font-medium text-sky-300">
              History
            </span>

          </div>
        </div>
      </nav>

      {/* Main content */}
      <section className="relative mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:py-14">

        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-violet-200">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
              ANALYSIS CENTER
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Your analysis
              <span className="bg-gradient-to-r from-sky-300 to-violet-300 bg-clip-text text-transparent">
                {" "}history
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
              Track your previous resume analyses, compare scores,
              and see how your applications are improving over time.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-sky-300"
          >
            New analysis
            <span>→</span>
          </Link>

        </div>

        {/* Statistics */}
        {!loading && !error && analyses.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-3">

            <StatCard
              label="Total analyses"
              value={stats.total.toString()}
              icon="▣"
              description="Resume evaluations"
              color="text-sky-300"
            />

            <StatCard
              label="Average score"
              value={`${stats.average}%`}
              icon="↗"
              description="Across all analyses"
              color="text-violet-300"
            />

            <StatCard
              label="Best score"
              value={`${stats.best}%`}
              icon="★"
              description="Your highest ATS score"
              color="text-emerald-300"
            />

          </div>
        )}

        {/* Search */}
        {!loading && !error && analyses.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">

            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                ⌕
              </span>

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by resume name..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/60 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-sky-400/50 focus:ring-4 focus:ring-sky-400/10"
              />
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/60 px-5 py-3 text-sm text-slate-400">
              {filteredAnalyses.length}{" "}
              {filteredAnalyses.length === 1
                ? "analysis"
                : "analyses"}
            </div>

          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-16 flex flex-col items-center justify-center">

            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-sky-400" />

            <p className="mt-5 text-sm text-slate-400">
              Loading your analysis history...
            </p>

          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mx-auto mt-16 max-w-xl rounded-3xl border border-rose-400/20 bg-rose-400/5 p-8 text-center">

            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-400/10 text-2xl text-rose-300">
              !
            </div>

            <h2 className="mt-5 text-xl font-semibold">
              Unable to load history
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {error}
            </p>

            <button
              onClick={() => void fetchAnalyses()}
              className="mt-6 rounded-xl bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
            >
              Try again
            </button>

          </div>
        )}

        {/* Empty state */}
        {!loading &&
          !error &&
          analyses.length === 0 && (
            <div className="mx-auto mt-16 max-w-xl rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center shadow-2xl">

              <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-sky-400/10 text-4xl">
                ✦
              </div>

              <h2 className="mt-6 text-2xl font-bold">
                No analyses yet
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Start your first resume analysis to see your
                ATS scores and improvement history here.
              </p>

              <Link
                href="/dashboard"
                className="mt-7 inline-flex rounded-xl bg-sky-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-sky-300"
              >
                Analyze your resume
              </Link>

            </div>
          )}

        {/* Search empty */}
        {!loading &&
          !error &&
          analyses.length > 0 &&
          filteredAnalyses.length === 0 && (
            <div className="mt-12 rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center">

              <div className="text-3xl">
                ⌕
              </div>

              <h2 className="mt-4 text-xl font-semibold">
                No matching analyses
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Try searching for another resume name.
              </p>

              <button
                onClick={() => setSearch("")}
                className="mt-5 text-sm font-medium text-sky-400 hover:text-sky-300"
              >
                Clear search
              </button>

            </div>
          )}

        {/* Analysis Cards */}
        {!loading &&
          !error &&
          filteredAnalyses.length > 0 && (
            <div className="mt-10 space-y-5">

              {filteredAnalyses.map((analysis) => (
                <AnalysisCard
                  key={analysis.id}
                  analysis={analysis}
                />
              ))}

            </div>
          )}

      </section>
    </main>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  value,
  icon,
  description,
  color,
}: {
  label: string;
  value: string;
  icon: string;
  description: string;
  color: string;
}) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-slate-900/60 p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-slate-900/80">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {label}
          </p>

          <p className={`mt-2 text-3xl font-bold ${color}`}>
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div
          className={`grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-lg ${color}`}
        >
          {icon}
        </div>

      </div>
    </div>
  );
}

/* =========================================================
   ANALYSIS CARD
========================================================= */

function AnalysisCard({
  analysis,
}: {
  analysis: Analysis;
}) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-sky-400/20 hover:bg-slate-900/80">

      {/* Top */}
      <div className="p-6 sm:p-7">

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

          {/* Resume information */}
          <div className="flex items-start gap-4">

            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-400/10 text-xl text-sky-300">
              📄
            </div>

            <div className="min-w-0">

              <div className="flex flex-wrap items-center gap-2">

                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-400">
                  ANALYSIS #{analysis.id}
                </span>

                <span className="text-xs text-slate-500">
                  {new Date(
                    analysis.created_at
                  ).toLocaleString()}
                </span>

              </div>

              <h2 className="mt-2 truncate text-xl font-semibold text-slate-100">
                {analysis.resume_name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Resume compatibility analysis
              </p>

            </div>
          </div>

          {/* Score */}
          <div
            className={`flex items-center gap-4 rounded-2xl border px-5 py-3 ${scoreBg(
              analysis.final_score
            )}`}
          >

            <div className="text-right">

              <p className="text-[11px] uppercase tracking-wider text-slate-500">
                ATS score
              </p>

              <p
                className={`text-3xl font-bold ${scoreColor(
                  analysis.final_score
                )}`}
              >
                {analysis.final_score}%
              </p>

            </div>

            <div>
              <p
                className={`text-sm font-semibold ${scoreColor(
                  analysis.final_score
                )}`}
              >
                {getScoreLabel(analysis.final_score)}
              </p>

              <div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-current transition-all"
                  style={{
                    width: `${analysis.final_score}%`,
                  }}
                />
              </div>
            </div>

          </div>

        </div>

        {/* Metrics */}
        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">

          <Metric
            label="Keywords"
            score={analysis.keyword_score}
            icon="⌕"
            color="text-violet-300"
          />

          <Metric
            label="AI semantic"
            score={analysis.semantic_score}
            icon="🧠"
            color="text-cyan-300"
          />

          <Metric
            label="Education"
            score={analysis.education_score}
            icon="◆"
            color="text-emerald-300"
          />

          <Metric
            label="Experience"
            score={analysis.experience_score}
            icon="↗"
            color="text-amber-300"
          />

        </div>

        {/* Recommendation */}
        {analysis.recommendations?.[0] && (
          <div className="mt-5 rounded-2xl border border-sky-400/10 bg-sky-400/[.04] p-4">

            <div className="flex gap-3">

              <span className="mt-0.5 text-sky-300">
                ✦
              </span>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                  Key recommendation
                </p>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  {analysis.recommendations[0]}
                </p>
              </div>

            </div>

          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex flex-col gap-4 border-t border-white/5 pt-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              Semantic analysis included
            </span>

            <span className="h-1 w-1 rounded-full bg-slate-700" />

            <span>
              AI insights available
            </span>
          </div>

          <Link
            href={`/history/${analysis.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-400/20 bg-sky-400/5 px-4 py-2.5 text-sm font-semibold text-sky-300 transition hover:border-sky-400/40 hover:bg-sky-400/10 hover:text-sky-200"
          >
            View full analysis
            <span className="transition group-hover:translate-x-1">
              →
            </span>
          </Link>

        </div>

      </div>
    </article>
  );
}

/* =========================================================
   METRIC
========================================================= */

function Metric({
  label,
  score,
  icon,
  color,
}: {
  label: string;
  score: number;
  icon: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-slate-950/40 p-4 transition hover:bg-slate-950/70">

      <div className="flex items-center justify-between">

        <span className={`text-sm ${color}`}>
          {icon}
        </span>

        <span className="text-lg font-bold text-slate-200">
          {score}%
        </span>

      </div>

      <p className="mt-2 text-xs text-slate-500">
        {label}
      </p>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full bg-current ${color}`}
          style={{
            width: `${score}%`,
          }}
        />
      </div>

    </div>
  );
}