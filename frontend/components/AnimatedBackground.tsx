"use client";

import { useTheme } from "./ThemeProvider";

export default function AnimatedBackground() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden transition-colors duration-500"
      style={{ background: "var(--bg)" }}
    >
      {/* Gradient blobs */}
      <div className="absolute inset-0">
        <div className="animate-blob-1 absolute left-[15%] top-[20%] h-[550px] w-[550px] rounded-full"
          style={{ background: isDark ? "radial-gradient(circle, rgba(0,207,255,0.12) 0%, transparent 70%)" : "radial-gradient(circle, rgba(0,80,204,0.09) 0%, transparent 70%)", filter: "blur(50px)" }} />
        <div className="animate-blob-2 absolute right-[10%] top-[35%] h-[600px] w-[600px] rounded-full"
          style={{ background: isDark ? "radial-gradient(circle, rgba(179,71,255,0.10) 0%, transparent 70%)" : "radial-gradient(circle, rgba(123,34,232,0.07) 0%, transparent 70%)", filter: "blur(55px)" }} />
        <div className="animate-blob-3 absolute bottom-[5%] left-[40%] h-[480px] w-[480px] rounded-full"
          style={{ background: isDark ? "radial-gradient(circle, rgba(0,255,170,0.07) 0%, transparent 70%)" : "radial-gradient(circle, rgba(0,180,130,0.06) 0%, transparent 70%)", filter: "blur(50px)" }} />
      </div>

      {/* Dot grid */}
      <svg className="absolute inset-0 h-full w-full" style={{ opacity: isDark ? 0.06 : 0.04 }}>
        <defs>
          <pattern id="dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.5" fill={isDark ? "#ffffff" : "#0a0a3a"} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>

      {/* Grid lines (dark only) */}
      {isDark && (
        <svg className="absolute inset-0 h-full w-full opacity-[0.03]">
          <defs>
            <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#00cfff" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      )}

      {/* ═══════════ LEFT SIDE ═══════════ */}
      <svg
        className="absolute left-0 top-0 h-full pointer-events-none"
        width="200"
        style={{ opacity: isDark ? 1 : 0.35 }}
        overflow="visible"
      >
        <defs>
          <filter id="glow-c" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-c-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* — Spine — */}
        <line x1="52" y1="0" x2="52" y2="9999" stroke="#00cfff" strokeWidth="1" strokeOpacity="0.18" />

        {/* Major ticks every 10%, minor every 5% */}
        {Array.from({ length: 19 }).map((_, i) => {
          const pct = (i + 1) * 5;
          const major = pct % 10 === 0;
          return (
            <line key={i}
              x1={major ? 36 : 44} y1={`${pct}%`}
              x2="52" y2={`${pct}%`}
              stroke="#00cfff"
              strokeOpacity={major ? 0.45 : 0.2}
              strokeWidth={major ? 1.2 : 0.8}
            />
          );
        })}

        {/* — Concentric rotating rings (centred at x=−40) — */}
        {/* Outermost */}
        <circle cx="-40" cy="500" r="280" fill="none" stroke="#00cfff" strokeWidth="1.5"
          strokeOpacity="0.11" strokeDasharray="18 28">
          <animateTransform attributeName="transform" type="rotate"
            from="0 -40 500" to="360 -40 500" dur="40s" repeatCount="indefinite" />
        </circle>
        {/* Middle */}
        <circle cx="-40" cy="500" r="190" fill="none" stroke="#00cfff" strokeWidth="1"
          strokeOpacity="0.14" strokeDasharray="10 20">
          <animateTransform attributeName="transform" type="rotate"
            from="360 -40 500" to="0 -40 500" dur="28s" repeatCount="indefinite" />
        </circle>
        {/* Inner */}
        <circle cx="-40" cy="500" r="110" fill="none" stroke="#00cfff" strokeWidth="1.2"
          strokeOpacity="0.18" strokeDasharray="5 14">
          <animateTransform attributeName="transform" type="rotate"
            from="0 -40 500" to="360 -40 500" dur="18s" repeatCount="indefinite" />
        </circle>

        {/* — Radar sweep line — */}
        <line x1="-40" y1="500" x2="230" y2="500"
          stroke="#00cfff" strokeWidth="2" strokeOpacity="0.55"
          filter="url(#glow-c)">
          <animateTransform attributeName="transform" type="rotate"
            from="0 -40 500" to="360 -40 500" dur="10s" repeatCount="indefinite" />
        </line>
        {/* Radar tip dot */}
        <circle cx="190" cy="500" r="4" fill="#00cfff" filter="url(#glow-c)" opacity="0.8">
          <animateTransform attributeName="transform" type="rotate"
            from="0 -40 500" to="360 -40 500" dur="10s" repeatCount="indefinite" />
        </circle>

        {/* — Scan dots descending — */}
        <rect x="47" y="0" width="10" height="36" rx="5" fill="#00cfff" filter="url(#glow-c)" opacity="0.85">
          <animateMotion dur="5s" repeatCount="indefinite" path="M 0 -60 L 0 1400" />
        </rect>
        <rect x="47" y="0" width="8" height="24" rx="4" fill="#00cfff" opacity="0.45">
          <animateMotion dur="7s" begin="2.5s" repeatCount="indefinite" path="M 0 -60 L 0 1400" />
        </rect>

        {/* — Corner bracket TL — */}
        <path d="M 10 14 L 10 60" stroke="#00cfff" strokeWidth="2.5" strokeLinecap="round"
          strokeOpacity="0.6" fill="none" filter="url(#glow-c-soft)" />
        <path d="M 10 14 L 56 14" stroke="#00cfff" strokeWidth="2.5" strokeLinecap="round"
          strokeOpacity="0.6" fill="none" filter="url(#glow-c-soft)" />

        {/* — Floating hexagons — */}
        <polygon points="100,0 114,8 114,24 100,32 86,24 86,8"
          fill="none" stroke="#00cfff" strokeWidth="1.2" strokeOpacity="0.22"
          transform="translate(0, 180)">
          <animateTransform attributeName="transform" type="translate"
            values="0,180; 0,196; 0,180" dur="4s" repeatCount="indefinite" />
        </polygon>
        <polygon points="76,0 86,5.8 86,17.3 76,23.1 66,17.3 66,5.8"
          fill="none" stroke="#00cfff" strokeWidth="1" strokeOpacity="0.18"
          transform="translate(10, 580)">
          <animateTransform attributeName="transform" type="translate"
            values="10,580; 10,600; 10,580" dur="5s" begin="1s" repeatCount="indefinite" />
        </polygon>

        {/* — Pulsing node dots on spine — */}
        {[200, 400, 650, 860].map((y, i) => (
          <circle key={i} cx="52" cy={y} r={i % 2 === 0 ? 4 : 3}
            fill="#00cfff" filter="url(#glow-c)" opacity="0">
            <animate attributeName="opacity"
              values="0;0.7;0" dur={`${3 + i * 0.6}s`} begin={`${i * 0.8}s`} repeatCount="indefinite" />
            <animate attributeName="r"
              values={i % 2 === 0 ? "3;5;3" : "2;4;2"} dur={`${3 + i * 0.6}s`} begin={`${i * 0.8}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </svg>

      {/* ═══════════ RIGHT SIDE ═══════════ */}
      <svg
        className="absolute right-0 top-0 h-full pointer-events-none"
        width="200"
        style={{ opacity: isDark ? 1 : 0.35 }}
        overflow="visible"
      >
        <defs>
          <filter id="glow-p" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-p-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* — Spine at x=148 (mirrored) — */}
        <line x1="148" y1="0" x2="148" y2="9999" stroke="#b347ff" strokeWidth="1" strokeOpacity="0.18" />

        {Array.from({ length: 19 }).map((_, i) => {
          const pct = (i + 1) * 5;
          const major = pct % 10 === 0;
          return (
            <line key={i}
              x1="148" y1={`${pct}%`}
              x2={major ? 164 : 156} y2={`${pct}%`}
              stroke="#b347ff"
              strokeOpacity={major ? 0.45 : 0.2}
              strokeWidth={major ? 1.2 : 0.8}
            />
          );
        })}

        {/* — Rotating rings (centred at x=240) — */}
        <circle cx="240" cy="500" r="280" fill="none" stroke="#b347ff" strokeWidth="1.5"
          strokeOpacity="0.11" strokeDasharray="18 28">
          <animateTransform attributeName="transform" type="rotate"
            from="360 240 500" to="0 240 500" dur="44s" repeatCount="indefinite" />
        </circle>
        <circle cx="240" cy="500" r="190" fill="none" stroke="#b347ff" strokeWidth="1"
          strokeOpacity="0.14" strokeDasharray="10 20">
          <animateTransform attributeName="transform" type="rotate"
            from="0 240 500" to="360 240 500" dur="30s" repeatCount="indefinite" />
        </circle>
        <circle cx="240" cy="500" r="110" fill="none" stroke="#b347ff" strokeWidth="1.2"
          strokeOpacity="0.18" strokeDasharray="5 14">
          <animateTransform attributeName="transform" type="rotate"
            from="360 240 500" to="0 240 500" dur="20s" repeatCount="indefinite" />
        </circle>

        {/* — Radar sweep (CCW, offset phase) — */}
        <line x1="240" y1="500" x2="-30" y2="500"
          stroke="#b347ff" strokeWidth="2" strokeOpacity="0.55"
          filter="url(#glow-p)">
          <animateTransform attributeName="transform" type="rotate"
            from="180 240 500" to="-180 240 500" dur="13s" repeatCount="indefinite" />
        </line>
        <circle cx="10" cy="500" r="4" fill="#b347ff" filter="url(#glow-p)" opacity="0.8">
          <animateTransform attributeName="transform" type="rotate"
            from="180 240 500" to="-180 240 500" dur="13s" repeatCount="indefinite" />
        </circle>

        {/* — Scan dots ascending — */}
        <rect x="143" y="0" width="10" height="36" rx="5" fill="#b347ff" filter="url(#glow-p)" opacity="0.85">
          <animateMotion dur="6s" repeatCount="indefinite" path="M 0 1400 L 0 -60" />
        </rect>
        <rect x="143" y="0" width="8" height="24" rx="4" fill="#b347ff" opacity="0.45">
          <animateMotion dur="8.5s" begin="3s" repeatCount="indefinite" path="M 0 1400 L 0 -60" />
        </rect>

        {/* — Corner bracket TR — */}
        <path d="M 190 14 L 190 60" stroke="#b347ff" strokeWidth="2.5" strokeLinecap="round"
          strokeOpacity="0.6" fill="none" filter="url(#glow-p-soft)" />
        <path d="M 190 14 L 144 14" stroke="#b347ff" strokeWidth="2.5" strokeLinecap="round"
          strokeOpacity="0.6" fill="none" filter="url(#glow-p-soft)" />

        {/* — Floating hexagons — */}
        <polygon points="100,0 114,8 114,24 100,32 86,24 86,8"
          fill="none" stroke="#b347ff" strokeWidth="1.2" strokeOpacity="0.22"
          transform="translate(30, 300)">
          <animateTransform attributeName="transform" type="translate"
            values="30,300; 30,318; 30,300" dur="4.5s" begin="0.8s" repeatCount="indefinite" />
        </polygon>
        <polygon points="76,0 86,5.8 86,17.3 76,23.1 66,17.3 66,5.8"
          fill="none" stroke="#b347ff" strokeWidth="1" strokeOpacity="0.18"
          transform="translate(60, 700)">
          <animateTransform attributeName="transform" type="translate"
            values="60,700; 60,716; 60,700" dur="5.5s" begin="2s" repeatCount="indefinite" />
        </polygon>

        {/* — Pulsing node dots — */}
        {[150, 380, 600, 820].map((y, i) => (
          <circle key={i} cx="148" cy={y} r={i % 2 === 0 ? 4 : 3}
            fill="#b347ff" filter="url(#glow-p)" opacity="0">
            <animate attributeName="opacity"
              values="0;0.7;0" dur={`${3.5 + i * 0.5}s`} begin={`${i * 1.1}s`} repeatCount="indefinite" />
            <animate attributeName="r"
              values={i % 2 === 0 ? "3;5;3" : "2;4;2"} dur={`${3.5 + i * 0.5}s`} begin={`${i * 1.1}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </svg>

      {/* Edge fade-outs */}
      <div className="absolute inset-x-0 top-0 h-40"
        style={{ backgroundImage: "linear-gradient(to bottom, var(--bg), transparent)" }} />
      <div className="absolute inset-x-0 bottom-0 h-40"
        style={{ backgroundImage: "linear-gradient(to top, var(--bg), transparent)" }} />
    </div>
  );
}
