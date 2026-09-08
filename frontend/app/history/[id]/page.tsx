"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type RequirementMatch = {
  requirement: string;
  resumeEvidence: string;
  similarity: number;
};

type Analysis = {
  id: number;
  resume_name: string;
  job_description: string;

  resume_skills: string[];
  job_skills: string[];
  matched_skills: string[];
  missing_skills: string[];

  skill_score: number;
  keyword_score: number;
  semantic_score: number;
  education_score: number;
  experience_score: number;
  final_score: number;

  recommendations: string[];

  matchedRequirements?: RequirementMatch[];
  partialMatches?: RequirementMatch[];
  improvementAreas?: string[];
  nlpRecommendations?: string[];

  created_at: string;
};

const getScoreColor = (score: number) => {
  if (score >= 80) return "text-green-400";
  if (score >= 60) return "text-blue-400";
  if (score >= 40) return "text-yellow-400";
  return "text-red-400";
};

const getScoreLabel = (score: number) => {
  if (score >= 80) return "Excellent match";
  if (score >= 60) return "Good match";
  if (score >= 40) return "Needs improvement";
  return "Weak match";
};

function ScoreCard({
  title,
  score,
  description,
}: {
  title: string;
  score: number;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:-translate-y-1 hover:border-slate-700">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <span
          className={`text-xl font-bold ${getScoreColor(score)}`}
        >
          {score}%
        </span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-blue-500 transition-all"
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>

      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function SkillSection({
  title,
  skills,
  color,
  icon,
}: {
  title: string;
  skills: string[];
  color: string;
  icon: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">
          {icon} {title}
        </h2>

        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
          {skills.length}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {skills.length > 0 ? (
          skills.map((skill) => (
            <span
              key={skill}
              className={`rounded-full border border-current/20 bg-slate-950 px-3 py-1.5 text-sm ${color}`}
            >
              {skill}
            </span>
          ))
        ) : (
          <p className="text-sm text-slate-500">
            No skills found.
          </p>
        )}
      </div>
    </section>
  );
}

function RequirementCard({
  item,
  type,
}: {
  item: RequirementMatch;
  type: "matched" | "partial";
}) {
  const isMatched = type === "matched";

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Job requirement
          </p>

          <p className="mt-1 text-sm leading-6 text-white">
            {item.requirement}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
            isMatched
              ? "bg-green-500/10 text-green-400"
              : "bg-yellow-500/10 text-yellow-400"
          }`}
        >
          {item.similarity}% match
        </span>
      </div>

      <div className="mt-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Resume evidence
        </p>

        <p className="mt-2 text-sm leading-6 text-slate-300">
          {item.resumeEvidence}
        </p>
      </div>
    </div>
  );
}

export default function AnalysisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const { id } = await params;

        const response = await fetch(
          `http://localhost:5000/api/analyses/${id}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not load this analysis."
          );
        }

        setAnalysis(data.analysis);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Could not load this analysis."
        );
      }
    })();
  }, [params]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-slate-900 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-2xl">
            !
          </div>

          <h1 className="mt-5 text-xl font-semibold">
            Unable to load analysis
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            {error}
          </p>

          <Link
            href="/history"
            className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            ← Back to history
          </Link>
        </div>
      </main>
    );
  }

  if (!analysis) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-blue-500" />
          <p className="mt-5 text-sm">
            Loading analysis...
          </p>
        </div>
      </main>
    );
  }

  const matchedRequirements =
    analysis.matchedRequirements || [];

  const partialMatches =
    analysis.partialMatches || [];

  const improvementAreas =
    analysis.improvementAreas || [];

  const nlpRecommendations =
    analysis.nlpRecommendations || [];

  const allRecommendations = [
    ...(analysis.recommendations || []),
    ...nlpRecommendations,
  ].filter(
    (recommendation, index, array) =>
      array.indexOf(recommendation) === index
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link
            href="/"
            className="text-2xl font-bold tracking-tight"
          >
            Resume<span className="text-blue-500">AI</span>
          </Link>

          <div className="flex items-center gap-5 text-sm">
            <Link
              href="/dashboard"
              className="text-slate-400 transition hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              href="/history"
              className="rounded-lg bg-slate-900 px-4 py-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              ← History
            </Link>
          </div>

        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-6 py-10">

        {/* HEADER */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span>Analysis #{analysis.id}</span>
              <span>•</span>
              <span>
                {new Date(
                  analysis.created_at
                ).toLocaleString()}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {analysis.resume_name}
            </h1>

            <p className="mt-2 max-w-2xl text-slate-400">
              Detailed ATS, skill and contextual analysis of
              your resume against the selected job description.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex w-fit items-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            + New analysis
          </Link>

        </div>

        {/* MAIN SCORE */}
        <section className="relative mt-10 overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-slate-900 to-slate-900 p-8">

          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative flex flex-col items-center justify-between gap-8 md:flex-row">

            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
                Overall ATS score
              </p>

              <h2 className="mt-3 text-2xl font-bold">
                {getScoreLabel(analysis.final_score)}
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                This score combines your skill match, keyword
                relevance, education, experience and semantic
                alignment with the job description.
              </p>
            </div>

            <div className="flex h-44 w-44 shrink-0 items-center justify-center rounded-full border-[10px] border-blue-500/20 bg-slate-950">
              <div className="text-center">
                <p className="text-5xl font-bold text-blue-400">
                  {analysis.final_score}
                </p>
                <p className="text-sm text-slate-500">
                  out of 100
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* SCORE BREAKDOWN */}
        <section className="mt-8">

          <div className="mb-5">
            <h2 className="text-2xl font-bold">
              Score breakdown
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Understand what contributed to your overall score.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

            <ScoreCard
              title="Skills"
              score={analysis.skill_score}
              description="How well your technical skills match the job."
            />

            <ScoreCard
              title="Keywords"
              score={analysis.keyword_score}
              description="Relevant keywords detected in your resume."
            />

            <ScoreCard
              title="AI Semantic"
              score={analysis.semantic_score}
              description="Contextual similarity between resume and job requirements."
            />

            <ScoreCard
              title="Education"
              score={analysis.education_score}
              description="Education-related requirements detected."
            />

            <ScoreCard
              title="Experience"
              score={analysis.experience_score}
              description="Experience relevance based on the job description."
            />

          </div>
        </section>

        {/* SKILLS */}
        <section className="mt-10">

          <div className="mb-5">
            <h2 className="text-2xl font-bold">
              Skill analysis
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Compare the skills detected in your resume with
              the skills expected by the role.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <SkillSection
              title="Matched skills"
              skills={analysis.matched_skills}
              color="text-green-400"
              icon="✓"
            />

            <SkillSection
              title="Missing skills"
              skills={analysis.missing_skills}
              color="text-red-400"
              icon="!"
            />

          </div>
        </section>

        {/* NLP CONTEXT ANALYSIS */}
        {(matchedRequirements.length > 0 ||
          partialMatches.length > 0 ||
          improvementAreas.length > 0) && (
          <section className="mt-10">

            <div className="mb-5">
              <h2 className="text-2xl font-bold">
                Context & job requirement analysis
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                See how the AI connects job requirements with
                evidence found in your resume.
              </p>
            </div>

            {/* MATCHED */}
            {matchedRequirements.length > 0 && (
              <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-6">

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-green-400">
                      ✓ Strong contextual matches
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Requirements that are strongly supported
                      by your resume.
                    </p>
                  </div>

                  <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                    {matchedRequirements.length}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {matchedRequirements.map((item, index) => (
                    <RequirementCard
                      key={`${item.requirement}-${index}`}
                      item={item}
                      type="matched"
                    />
                  ))}
                </div>

              </div>
            )}

            {/* PARTIAL */}
            {partialMatches.length > 0 && (
              <div className="mt-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-6">

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-yellow-400">
                      ~ Partial contextual matches
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      These requirements have some related
                      evidence but could be explained better.
                    </p>
                  </div>

                  <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-400">
                    {partialMatches.length}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {partialMatches.map((item, index) => (
                    <RequirementCard
                      key={`${item.requirement}-${index}`}
                      item={item}
                      type="partial"
                    />
                  ))}
                </div>

              </div>
            )}

            {/* IMPROVEMENT AREAS */}
            {improvementAreas.length > 0 && (
              <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/5 p-6">

                <h3 className="font-semibold text-red-400">
                  ⚠ Areas to improve
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Job requirements that were not strongly
                  represented in your resume.
                </p>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {improvementAreas.map((area, index) => (
                    <div
                      key={`${area}-${index}`}
                      className="rounded-xl border border-red-500/10 bg-slate-950 p-4 text-sm leading-6 text-slate-300"
                    >
                      {area}
                    </div>
                  ))}
                </div>

              </div>
            )}

          </section>
        )}

        {/* RECOMMENDATIONS */}
        {allRecommendations.length > 0 && (
          <section className="mt-10 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">

            <div className="flex items-start gap-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-xl">
                💡
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Recommendations
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Suggestions to improve your resume for this
                  specific job.
                </p>
              </div>

            </div>

            <div className="mt-6 space-y-3">
              {allRecommendations.map(
                (recommendation, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                  >
                    <div className="flex gap-3">
                      <span className="font-bold text-blue-400">
                        {index + 1}.
                      </span>

                      <p className="text-sm leading-6 text-slate-300">
                        {recommendation}
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>

          </section>
        )}

        {/* JOB DESCRIPTION */}
        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Job description
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Job description used for this analysis.
              </p>
            </div>

            <span className="hidden rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400 sm:block">
              Analysis #{analysis.id}
            </span>
          </div>

          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
              {analysis.job_description}
            </p>
          </div>

        </section>

        {/* BOTTOM ACTIONS */}
        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-slate-800 pt-8 sm:flex-row">

          <Link
            href="/history"
            className="text-sm font-medium text-slate-400 transition hover:text-white"
          >
            ← Back to analysis history
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl bg-blue-600 px-6 py-3 text-center text-sm font-semibold transition hover:bg-blue-500"
          >
            Analyze another resume
          </Link>

        </div>

      </section>
    </main>
  );
}