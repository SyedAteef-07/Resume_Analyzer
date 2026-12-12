import Link from "next/link";

export default function Home() {
  return (
    <main id="main" className="shell home">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Resume review</p>
          <h1>See how your resume fits the role.</h1>
          <p>Compare your resume with a job description. Find skills already reflected in your resume, see the evidence behind each match, and decide what to revise before you apply.</p>
          <Link href="/dashboard" className="button">Analyze my resume <span aria-hidden="true">→</span></Link>
          <p className="small">Accepts PDF and DOCX files up to 5 MB.</p>
        </div>
        <div className="preview panel" aria-label="Example report">
          <div className="row preview-header"><strong>Match report</strong><span className="tag">Example</span></div>
          <div className="preview-score"><strong>82<span>/100</span></strong><p>Overall match</p></div>
          <div className="preview-content">
            <section><h2>Skills found</h2><ul className="tags"><li>React</li><li>TypeScript</li><li>SQL</li></ul></section>
            <section className="sample-evidence"><h2>Resume evidence</h2><p>“Built a React dashboard that reduced weekly reporting time.”</p></section>
          </div>
        </div>
      </section>
      <section className="benefits" aria-label="What the report covers">
        <article><h2>Skills and keywords</h2><p>See which terms from the posting appear in your resume.</p></article>
        <article><h2>Requirement evidence</h2><p>Review resume excerpts that relate to the job description.</p></article>
        <article><h2>Revision priorities</h2><p>Find areas where a more specific example could help.</p></article>
      </section>
    </main>
  );
}
