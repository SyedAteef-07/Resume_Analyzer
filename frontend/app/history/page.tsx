"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readResponse, type Summary } from "../report";

export default function HistoryPage() {
  const [items, setItems] = useState<Summary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/analyses", { signal: controller.signal }).then(readResponse)
      .then((data) => setItems(data.analyses))
      .catch((error) => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, []);

  return (
    <main id="main" className="shell workspace">
      <header className="page-heading row"><div><h1>Analysis history</h1><p>Recent reports saved from this browser.</p></div>
        <Link href="/dashboard" className="button">New analysis</Link></header>
      {error ? <p className="notice error" role="alert">{error}</p> : items === null ? <p role="status">Loading reports…</p> :
        items.length === 0 ? <section className="panel section-panel"><h2>No reports yet</h2><p className="muted">Your first analysis will appear here.</p></section> :
          <ul className="history-list">{items.map((item) => <li key={item.id}>
            <Link className="panel history-row" href={`/history/${item.id}`}>
              <div><h2>{item.resume_name}</h2><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}</time></div>
              <span className="tag">{item.final_score}/100 match</span>
            </Link>
          </li>)}</ul>}
    </main>
  );
}
