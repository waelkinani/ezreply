import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main style={{ lineHeight: 1.6 }}>
      <nav style={{ fontSize: 14, marginBottom: "1.5rem" }}>
        <a href="/">EZReply</a> | <a href="/privacy">Privacy</a> | <a href="/terms">Terms</a> |{" "}
        <a href="/data-deletion">Data deletion</a>
      </nav>
      <h1>{title}</h1>
      <p style={{ color: "#555" }}>Last updated: {updated}</p>
      {children}
    </main>
  );
}
