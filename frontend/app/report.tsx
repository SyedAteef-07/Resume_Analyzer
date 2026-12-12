import { ImprovementPlan, InterviewPrep } from "./interview-prep";

type Evidence = { requirement: string; resumeEvidence: string; similarity: number };

export type Summary = {
  id: number;
  resume_name: string;
  final_score: number;
  semantic_score: number | null;
  created_at: string;
};

export type Analysis = Summary & {
  job_description: string;
  skill_score: number | null;
  keyword_score: number | null;
  education_score: number | null;
  experience_score: number | null;
  matched_skills: string[];
  missing_skills: string[];
  recommendations: string[];
  matched_requirements: Evidence[];
  partial_matches: Evidence[];
  improvement_areas: string[];
  evidence_mode?: "model" | "text" | null;
};

export async function readResponse(response: Response) {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    throw new Error(data?.message || "The service is unavailable. Try again shortly.");
  }
  return data;
}

export function Report({ analysis }: { analysis: Analysis }) {
  const textMode = analysis.evidence_mode === "text";
  const metrics = [
    ["Skills", analysis.skill_score],
    ["Keywords", analysis.keyword_score],
    ["Education terms", analysis.education_score],
    ["Experience terms", analysis.experience_score],
    ...(textMode ? [] : [["Semantic similarity", analysis.semantic_score] as const]),
  ] as const;

  return (
    <div className="report">
      <section className="panel score-panel">
        <div><p className="eyebrow">Overall match</p><h2>{analysis.resume_name}</h2>
          <p className="muted">A comparison with the job description you supplied. Hiring systems and employers may assess the same resume differently.</p></div>
        <div className="score-number">{analysis.final_score}<span>/100</span></div>
      </section>
      {textMode && <p className="notice">This report uses keyword matching. Evidence excerpts are ranked by shared terms.</p>}
      {!textMode && analysis.semantic_score === null && <p className="notice">Semantic comparison was unavailable. This score uses skills and keyword-based signals.</p>}
      <section aria-labelledby="breakdown"><h2 id="breakdown">Score breakdown</h2>
        <div className="metrics">{metrics.map(([label, value]) =>
          <div className="panel metric" key={label}>
            <strong>{value === null ? "—" : `${value}%`}</strong><span>{label}</span>
            {value !== null && <progress aria-label={label} value={value} max={100} />}
          </div>
        )}</div>
      </section>
      <div className="two-columns">
        <SkillList title="Skills found" items={analysis.matched_skills} empty="No tracked job skills were found in the resume." />
        <SkillList title="Skills to review" items={analysis.missing_skills} empty="No gaps were found among the job skills tracked by this tool." />
      </div>
      <ImprovementPlan analysis={analysis} />
      <InterviewPrep analysis={analysis} />
      <EvidenceList title={textMode ? "Strong keyword matches" : "Strong contextual matches"} items={analysis.matched_requirements} textMode={textMode} />
      <EvidenceList title={textMode ? "Partial keyword matches" : "Partial contextual matches"} items={analysis.partial_matches} textMode={textMode} />
      {analysis.improvement_areas?.length > 0 && <section className="panel section-panel"><h2>Job text with limited evidence</h2>
        <ul className="detail-list">{analysis.improvement_areas.map((item, i) => <li key={i}>{item}</li>)}</ul></section>}
      <details className="panel section-panel"><summary>Original job description</summary><p className="description">{analysis.job_description}</p></details>
    </div>
  );
}

function SkillList({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return <section className="panel section-panel"><h2>{title}</h2>
    {items?.length ? <ul className="tags">{items.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="muted">{empty}</p>}
  </section>;
}

function EvidenceList({ title, items, textMode }: { title: string; items: Evidence[]; textMode: boolean }) {
  if (!items?.length) return null;
  return <section className="panel section-panel"><h2>{title}</h2>
    <ul className="evidence-list">{items.map((item, i) => <li key={i}>
      <div className="row"><strong>{item.requirement}</strong><span className="tag">{item.similarity}% {textMode ? "term coverage" : "similarity"}</span></div>
      <blockquote>{item.resumeEvidence}</blockquote>
    </li>)}</ul>
  </section>;
}
