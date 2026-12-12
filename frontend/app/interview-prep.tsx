import type { Analysis } from "./report";

type Question = { title: string; prompt: string; practice: string };
type Topic = Question & { terms: RegExp };

const topics: Topic[] = [
  {
    terms: /\b(react|vue|angular|frontend|front.end|accessibility)\b/i,
    title: "Frontend",
    prompt: "How would you build an accessible search interface that fetches results as the user types?",
    practice: "Cover keyboard use, loading and error states, and how you’d prevent an older response from replacing newer results.",
  },
  {
    terms: /\b(node\.js|express|rest apis?|backend|back.end|graphql|fastapi|django|spring boot)\b/i,
    title: "API design",
    prompt: "How would you design a paginated endpoint for a list of records?",
    practice: "Explain input validation, pagination, status codes, and how you’d test an empty result and an invalid request.",
  },
  {
    terms: /\b(sql|postgresql|mysql|relational database|databases)\b/i,
    title: "Databases",
    prompt: "How would you find customers who placed no orders in the last 30 days?",
    practice: "Compare a left join with NOT EXISTS. Cover customers with older orders and explain which columns you’d index.",
  },
  {
    terms: /\b(docker|kubernetes|deploy(?:ing|ment|ments)?|ci\/cd|github actions|aws|azure)\b/i,
    title: "Deployment",
    prompt: "A new release passes local checks but fails to start in production. How would you investigate and recover?",
    practice: "Walk through configuration, logs, health checks, and rollback. Describe what you’d add to catch the same failure earlier.",
  },
  {
    terms: /\b(machine learning|nlp|data scien(?:ce|tist)|model evaluation)\b/i,
    title: "Model evaluation",
    prompt: "How would you evaluate a classifier when the positive cases are rare?",
    practice: "Explain precision, recall, threshold selection, and how you’d prevent leakage between training and evaluation data.",
  },
  {
    terms: /\b(data analyst|data analytics|business intelligence|tableau|power bi|excel)\b/i,
    title: "Data analysis",
    prompt: "A weekly dashboard shows a sudden drop in conversions. How would you determine whether the drop is real?",
    practice: "Check the definition, source data, missing events, and segmentation before explaining the result to a stakeholder.",
  },
  {
    terms: /\b(automated testing|test cases|quality assurance|qa engineer|unit tests?|integration tests?|sdet)\b/i,
    title: "Testing",
    prompt: "How would you test a feature that imports a batch of records and accepts only valid rows?",
    practice: "Cover malformed input, partial failures, duplicate submissions, and how the user verifies what succeeded.",
  },
  {
    terms: /\b(javascript|typescript)\b/i,
    title: "JavaScript and TypeScript",
    prompt: "How would you make several independent API calls concurrently and handle partial failure?",
    practice: "Explain when to use Promise.all or Promise.allSettled and how you’d represent each result in TypeScript if the role uses it.",
  },
];

const codingQuestions: Question[] = [
  {
    title: "Arrays and hash maps",
    prompt: "Given a list of integers and a target, return the indices of two distinct elements that add up to the target, or an empty list if no pair exists.",
    practice: "Clarify how to handle multiple answers. Test duplicate and negative numbers, then compare a nested loop with a one-pass hash map.",
  },
  {
    title: "Sorting and intervals",
    prompt: "Given inclusive start and end points, merge all overlapping intervals and return the merged intervals in order.",
    practice: "Try nested, touching, and disjoint intervals. Explain the cost of sorting and the subsequent scan.",
  },
  {
    title: "Graphs and queues",
    prompt: "Find the minimum number of moves from a start cell to a target in a grid with blocked cells. You can move horizontally or vertically.",
    practice: "Use a queue and track visited cells. Cover an unreachable target, a blocked start, and the time and space cost.",
  },
];

const codingRole = /\b(?:full[- ]stack|front[- ]?end|back[- ]?end|software|web|mobile|platform)\s+(?:\w+\s+){0,2}(?:engineer|developer)\b|\b(?:sde|sdet|software engineering|coding assessment|coding interview|data structures and algorithms|leetcode)\b/i;

function roleQuestions(analysis: Analysis): Question[] {
  const description = analysis.job_description;
  const questions = topics.filter(topic => topic.terms.test(description)).slice(0, 4);
  if (questions.length) return questions;

  const requirement = analysis.partial_matches?.[0]?.requirement ||
    analysis.matched_requirements?.[0]?.requirement || analysis.improvement_areas?.[0];
  return [{
    title: "A responsibility from the posting",
    prompt: requirement
      ? `How would you approach this part of the role? “${requirement}”`
      : "Choose a responsibility from the job description. How would you handle it during your first month?",
    practice: "Explain how you’d start, what information you’d need, and how you’d measure a good outcome.",
  }];
}

export function InterviewPrep({ analysis }: { analysis: Analysis }) {
  const evidence = analysis.matched_requirements?.[0] || analysis.partial_matches?.[0];
  const projectQuestion = {
    title: "Project walkthrough",
    prompt: evidence
      ? `Walk me through this part of your resume. “${evidence.resumeEvidence}”`
      : "Which experience on your resume best demonstrates that you can do this job? Walk me through it.",
    practice: "Explain your own contribution, a decision or trade-off, and how you measured the outcome.",
  };

  return (
    <section className="panel section-panel" aria-labelledby="interview-prep">
      <h2 id="interview-prep">Interview preparation</h2>
      <p className="muted">Practice questions based on the posting and your report. The employer’s interview and assessment formats may differ.</p>
      <QuestionGroup title="Role-specific questions" items={roleQuestions(analysis)} open />
      {codingRole.test(analysis.job_description) && (
        <QuestionGroup title="Online assessment practice · Data structures and algorithms" items={codingQuestions} />
      )}
      <QuestionGroup title="Project and behavioral questions" items={[
        projectQuestion,
        {
          title: "Collaboration",
          prompt: "Tell me about a time you received feedback or disagreed with someone on a project. What happened next?",
          practice: "Describe the situation, your responsibility, what you did, and the result. Include what you’d do differently.",
        },
      ]} />
    </section>
  );
}

function QuestionGroup({ title, items, open }: { title: string; items: Question[]; open?: boolean }) {
  return (
    <details className="prep-group" open={open}>
      <summary>{title}</summary>
      <ol className="prep-questions">
        {items.map(({ title, prompt, practice }) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{prompt}</p>
            <p className="muted small">{practice}</p>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function ImprovementPlan({ analysis }: { analysis: Analysis }) {
  const gap = analysis.missing_skills?.slice(0, 3).join(", ");
  const partial = analysis.partial_matches?.[0];
  const requirement = analysis.improvement_areas?.[0];

  return (
    <section className="panel section-panel" aria-labelledby="improvement-plan">
      <h2 id="improvement-plan">What to improve before applying</h2>
      <ol className="prep-questions">
        {gap && <li><h3>Address the skill gaps</h3>
          <p>{gap}. If you’ve used these skills, add a concrete example under the relevant role or project. If they’re new to you, build a small practice project and label it as such.</p></li>}
        {partial ? <li><h3>Strengthen a partial match</h3>
          <p>Job requirement · {partial.requirement}</p>
          <blockquote>{partial.resumeEvidence}</blockquote>
          <p className="muted small">Revise the bullet to clarify your contribution, the tools you used, and the result. Include a number only if you can verify it.</p></li> :
          <li><h3>Make your strongest evidence easier to find</h3>
            <p>Move the most relevant project or achievement higher in its section. Show what you did, the scope of the work, and the outcome.</p></li>}
        {requirement && <li><h3>Review a requirement with limited evidence</h3>
          <p>{requirement}</p>
          <p className="muted small">If you have related experience, add it where a reviewer can find it. If it’s a genuine gap, prepare to explain how you’d approach the work.</p></li>}
      </ol>
      {analysis.recommendations?.length > 0 && <details className="prep-group">
        <summary>More resume feedback</summary>
        <ul className="detail-list">{analysis.recommendations.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </details>}
    </section>
  );
}
