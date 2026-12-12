"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Report, readResponse, type Analysis } from "../../report";

export default function SavedReport({ params }: PageProps<"/history/[id]">) {
  const { id } = use(params);
  const [result, setResult] = useState<{ id: string; analysis?: Analysis; error?: string }>();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/analyses/${encodeURIComponent(id)}`, { signal: controller.signal }).then(readResponse)
      .then((data) => setResult({ id, analysis: data.analysis }))
      .catch((error) => { if (!controller.signal.aborted) setResult({ id, error: error.message }); });
    return () => controller.abort();
  }, [id]);

  const current = result?.id === id ? result : undefined;

  return (
    <main id="main" className="shell workspace">
      <Link className="back-link" href="/history">← Analysis history</Link>
      <header className="page-heading"><h1>Saved report</h1>
        {current?.analysis && <p>{new Date(current.analysis.created_at).toLocaleDateString(undefined, { dateStyle: "long" })}</p>}
      </header>
      {current?.error ? <p className="notice error" role="alert">{current.error}</p> :
        current?.analysis ? <Report analysis={current.analysis} /> : <p role="status">Loading report…</p>}
    </main>
  );
}
