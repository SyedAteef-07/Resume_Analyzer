import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* ================= NAVBAR ================= */}

      <nav className="border-b border-slate-800">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          {/* Logo */}

          <Link
            href="/"
            className="text-2xl font-bold tracking-tight"
          >
            Resume
            <span className="text-blue-500">
              AI
            </span>
          </Link>

          {/* Navigation */}

          <div className="hidden items-center gap-8 md:flex">

            <Link
              href="/dashboard"
              className="text-slate-400 transition hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              href="/history"
              className="text-slate-400 transition hover:text-white"
            >
              History
            </Link>

          </div>

          {/* Button */}

          <Link
            href="/dashboard"
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium transition hover:bg-blue-700"
          >
            Get Started
          </Link>

        </div>

      </nav>


      {/* ================= HERO ================= */}

      <section className="relative overflow-hidden">

        {/* Background glow */}

        <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-24 md:pb-28 md:pt-32">

          <div className="mx-auto max-w-4xl text-center">

            {/* Badge */}

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-400">

              <span>✦</span>

              AI-Powered Resume Analysis

            </div>


            {/* Heading */}

            <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">

              Make Your Resume

              <span className="block text-blue-500">
                ATS Ready.
              </span>

            </h1>


            {/* Description */}

            <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-slate-400 md:text-xl">

              Analyze your resume against any job description
              using AI-powered semantic analysis and discover
              exactly how to improve your chances of getting noticed.

            </p>


            {/* Buttons */}

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">

              <Link
                href="/dashboard"
                className="rounded-xl bg-blue-600 px-8 py-4 font-semibold transition hover:bg-blue-700"
              >
                Analyze My Resume →
              </Link>

              <Link
                href="/history"
                className="rounded-xl border border-slate-700 bg-slate-900 px-8 py-4 font-semibold transition hover:border-slate-600 hover:bg-slate-800"
              >
                View History
              </Link>

            </div>

          </div>


          {/* ================= SCORE PREVIEW ================= */}

          <div className="mx-auto mt-20 max-w-5xl">

            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl md:p-8">

              <div className="grid gap-6 md:grid-cols-3">

                {/* Score */}

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center">

                  <p className="text-sm uppercase tracking-widest text-slate-500">
                    ATS Score
                  </p>

                  <p className="mt-5 text-6xl font-bold text-blue-500">
                    87%
                  </p>

                  <p className="mt-3 font-medium text-green-400">
                    Excellent Match
                  </p>

                  <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-800">

                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: "87%" }}
                    />

                  </div>

                </div>


                {/* Matched skills */}

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8">

                  <div className="flex items-center justify-between">

                    <h3 className="font-semibold">
                      Matched Skills
                    </h3>

                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-sm text-green-400">
                      8
                    </span>

                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">

                    {[
                      "Java",
                      "React",
                      "SQL",
                      "Git",
                      "Node.js",
                      "Python",
                    ].map((skill) => (

                      <span
                        key={skill}
                        className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 text-xs text-green-400"
                      >
                        ✓ {skill}
                      </span>

                    ))}

                  </div>

                </div>


                {/* Missing skills */}

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8">

                  <div className="flex items-center justify-between">

                    <h3 className="font-semibold">
                      Missing Skills
                    </h3>

                    <span className="rounded-full bg-red-500/10 px-3 py-1 text-sm text-red-400">
                      3
                    </span>

                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">

                    {[
                      "Docker",
                      "AWS",
                      "Kubernetes",
                    ].map((skill) => (

                      <span
                        key={skill}
                        className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-400"
                      >
                        + {skill}
                      </span>

                    ))}

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= FEATURES ================= */}

      <section className="border-t border-slate-800">

        <div className="mx-auto max-w-7xl px-6 py-20">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-sm font-semibold uppercase tracking-widest text-blue-500">
              Powerful Analysis
            </p>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Everything you need to improve your resume
            </h2>

            <p className="mt-4 text-slate-400">
              ResumeAI combines traditional ATS techniques
              with AI-powered semantic analysis.
            </p>

          </div>


          {/* Feature cards */}

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            {/* Feature 1 */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 transition hover:-translate-y-1 hover:border-blue-500/40">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">
                🎯
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                ATS Score
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Get an overall score showing how well your
                resume matches the target job.
              </p>

            </div>


            {/* Feature 2 */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 transition hover:-translate-y-1 hover:border-blue-500/40">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-2xl">
                🧠
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                AI Semantic Analysis
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Understand the meaning of your resume and
                compare it intelligently with the job.
              </p>

            </div>


            {/* Feature 3 */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 transition hover:-translate-y-1 hover:border-blue-500/40">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/10 text-2xl">
                ✓
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                Skill Matching
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                See exactly which skills match the job and
                which important skills are missing.
              </p>

            </div>


            {/* Feature 4 */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 transition hover:-translate-y-1 hover:border-blue-500/40">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-500/10 text-2xl">
                📊
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                Analysis History
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Save your analyses in PostgreSQL and track
                your previous resume performance.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* ================= HOW IT WORKS ================= */}

      <section className="border-t border-slate-800">

        <div className="mx-auto max-w-7xl px-6 py-20">

          <div className="text-center">

            <p className="text-sm font-semibold uppercase tracking-widest text-blue-500">
              Simple Process
            </p>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Analyze your resume in 3 steps
            </h2>

          </div>


          <div className="mt-14 grid gap-8 md:grid-cols-3">

            {/* Step 1 */}

            <div className="text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-xl font-bold">
                1
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                Upload Resume
              </h3>

              <p className="mt-3 text-slate-400">
                Upload your resume in PDF or DOCX format.
              </p>

            </div>


            {/* Step 2 */}

            <div className="text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-xl font-bold">
                2
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                Add Job Description
              </h3>

              <p className="mt-3 text-slate-400">
                Paste the job description you're applying for.
              </p>

            </div>


            {/* Step 3 */}

            <div className="text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-xl font-bold">
                3
              </div>

              <h3 className="mt-6 text-xl font-semibold">
                Get AI Insights
              </h3>

              <p className="mt-3 text-slate-400">
                Receive your ATS score, skill gaps and
                personalized recommendations.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* ================= CTA ================= */}

      <section className="border-t border-slate-800">

        <div className="mx-auto max-w-4xl px-6 py-24 text-center">

          <h2 className="text-3xl font-bold md:text-5xl">
            Ready to improve your resume?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-slate-400">
            Find out how well your resume matches your
            dream job and discover exactly what you can improve.
          </p>

          <Link
            href="/dashboard"
            className="mt-8 inline-block rounded-xl bg-blue-600 px-10 py-4 font-semibold transition hover:bg-blue-700"
          >
            Start Analyzing →
          </Link>

        </div>

      </section>


      {/* ================= FOOTER ================= */}

      <footer className="border-t border-slate-800">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 md:flex-row">

          <p className="text-sm text-slate-500">
            © 2026 ResumeAI. AI-powered resume analysis.
          </p>

          <div className="flex gap-6 text-sm text-slate-500">

            <Link
              href="/dashboard"
              className="hover:text-white"
            >
              Dashboard
            </Link>

            <Link
              href="/history"
              className="hover:text-white"
            >
              History
            </Link>

          </div>

        </div>

      </footer>

    </main>
  );
}