"use client";

import { useEffect, useState } from "react";

type Status = "checking" | "online" | "offline";

export default function HealthBadge() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/health");
        setStatus(res.ok ? "online" : "offline");
      } catch {
        setStatus("offline");
      }
    };
    check();
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, []);

  const cfg = {
    checking: { dot: "#facc15", label: "Connecting…",  glow: "rgba(250,204,21,0.5)" },
    online:   { dot: "#00ffaa", label: "API Online",   glow: "rgba(0,255,170,0.5)" },
    offline:  { dot: "#ff3366", label: "API Offline",  glow: "rgba(255,51,102,0.5)" },
  }[status];

  return (
    <div
      className="fixed right-5 top-5 z-50 flex items-center gap-2 rounded-full px-3 py-1.5 backdrop-blur-md"
      style={{ border: "1px solid var(--border)", background: "color-mix(in srgb, var(--bg-surface) 80%, transparent)" }}
    >
      <span className="relative flex h-2 w-2">
        {status === "online" && (
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ background: cfg.dot }}
          />
        )}
        <span
          className="relative inline-flex h-2 w-2 rounded-full"
          style={{ background: cfg.dot, boxShadow: `0 0 6px ${cfg.glow}` }}
        />
      </span>
      <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{cfg.label}</span>
    </div>
  );
}
