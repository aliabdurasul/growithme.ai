import React from "react";

export default function App() {
  return (
    <div
      style={{ padding: 24, fontFamily: "system-ui, sans-serif", maxWidth: 800, margin: "0 auto" }}
    >
      <h1>NEXORA</h1>
      <p>AI Marketing SaaS for Small & Medium Businesses</p>

      <div style={{ marginTop: 32, border: "1px solid #e2e8f0", borderRadius: 8, padding: 16 }}>
        <h2>System Status</h2>
        <p>Phase 0 — Architecture & System Foundation</p>
        <ul>
          <li>Repository: Initialized</li>
          <li>SYSTEM_BIBLE.md: Created</li>
          <li>Documentation: Complete</li>
          <li>ADRs: ADR-001 through ADR-008</li>
          <li>Monorepo: npm workspaces</li>
          <li>Mock adapters: Available (development mode)</li>
        </ul>
      </div>

      <div style={{ marginTop: 24, color: "#64748B", fontSize: 14 }}>
        <p>Next: Phase 1 — MVP Skeleton (PWA shell, auth, business profile, dashboard)</p>
      </div>
    </div>
  );
}
