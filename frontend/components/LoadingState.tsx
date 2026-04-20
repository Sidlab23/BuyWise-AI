"use client";

import { motion } from "framer-motion";

const STEPS = [
  { label: "Searching Amazon India…",          icon: "🔍" },
  { label: "Filtering top 5 products…",        icon: "🎯" },
  { label: "Fetching product details…",        icon: "📦" },
  { label: "Reading customer reviews…",        icon: "💬" },
  { label: "Analyzing with AI…",               icon: "🧠" },
];

const RADIUS = 65;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ≈ 408.4

interface Props {
  query: string;
  currentStep: number;   // 0 = not started, 1-5 = active step
  stepMessage: string;
}

export default function LoadingState({ query, currentStep, stepMessage }: Props) {
  const progress = currentStep / STEPS.length;
  const filledDash = CIRCUMFERENCE * progress;
  // Start arc from top (offset by -CIRCUMFERENCE/4)
  const dashOffset = CIRCUMFERENCE * 0.25;

  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-screen flex-col items-center justify-center px-6"
    >
      {/* Progress SVG */}
      <div className="relative mb-12">
        <svg width="180" height="180" viewBox="0 0 180 180" className="overflow-visible">
          {/* Pulse rings */}
          {[0, 1, 2].map((i) => (
            <motion.circle key={i} cx="90" cy="90" r={RADIUS}
              fill="none" stroke="var(--neon)" strokeWidth="0.8"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: [0.85, 2.1], opacity: [0.4, 0] }}
              transition={{ duration: 2.8, delay: i * 0.9, repeat: Infinity, ease: "easeOut" }}
              style={{ transformOrigin: "90px 90px" }}
            />
          ))}

          {/* Background track */}
          <circle cx="90" cy="90" r={RADIUS}
            fill="none"
            stroke="color-mix(in srgb, var(--neon) 10%, transparent)"
            strokeWidth="4"
          />

          {/* Progress arc — fills based on real step */}
          <motion.circle
            cx="90" cy="90" r={RADIUS}
            fill="none"
            stroke="url(#progressGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${filledDash} ${CIRCUMFERENCE}`}
            strokeDashoffset={dashOffset}
            initial={{ strokeDasharray: `0 ${CIRCUMFERENCE}` }}
            animate={{ strokeDasharray: `${filledDash} ${CIRCUMFERENCE}` }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{
              filter: "drop-shadow(0 0 6px var(--neon))",
              transformOrigin: "90px 90px",
              transform: "rotate(-90deg)",
            }}
          />

          {/* Spinning accent arc (always spinning) */}
          <motion.circle cx="90" cy="90" r={RADIUS - 14}
            fill="none"
            stroke="color-mix(in srgb, var(--neon-2, #b347ff) 60%, transparent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="35 260"
            animate={{ rotate: -360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "90px 90px" }}
          />

          {/* Center glow */}
          <circle cx="90" cy="90" r="32"
            fill="color-mix(in srgb, var(--neon) 5%, transparent)"
            stroke="color-mix(in srgb, var(--neon) 15%, transparent)"
            strokeWidth="1"
          />

          {/* Step counter */}
          <text x="90" y="85" textAnchor="middle"
            fill="var(--neon)" fontSize="20" fontWeight="700"
            style={{ filter: "drop-shadow(0 0 6px var(--neon))", fontFamily: "inherit" }}
          >
            {currentStep > 0 ? currentStep : ""}
          </text>
          <text x="90" y="103" textAnchor="middle"
            fill="var(--text-muted)" fontSize="10"
            style={{ fontFamily: "inherit" }}
          >
            {currentStep > 0 ? `of ${STEPS.length}` : ""}
          </text>

          {/* Magnifying glass (step 0 only) */}
          {currentStep === 0 && (
            <motion.g animate={{ scale: [1, 1.07, 1] }} transition={{ duration: 2, repeat: Infinity }}
              style={{ transformOrigin: "90px 90px" }}>
              <circle cx="86" cy="86" r="11" fill="none" stroke="var(--neon)" strokeWidth="2.5"
                style={{ filter: "drop-shadow(0 0 4px var(--neon))" }} />
              <line x1="94" y1="94" x2="102" y2="102" stroke="var(--neon)" strokeWidth="2.5" strokeLinecap="round" />
            </motion.g>
          )}

          <defs>
            <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--neon)" />
              <stop offset="100%" stopColor="var(--neon-2, #b347ff)" />
            </linearGradient>
          </defs>
        </svg>

        {/* Percentage label outside */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
          <span className="text-xs font-semibold neon-text">
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>

      {/* Query pill */}
      <div
        className="mb-8 rounded-full px-4 py-1.5 text-sm backdrop-blur-md"
        style={{
          border: "1px solid color-mix(in srgb, var(--neon) 30%, transparent)",
          color: "var(--text-muted)",
          background: "color-mix(in srgb, var(--neon) 5%, transparent)",
        }}
      >
        Researching: <span className="font-semibold" style={{ color: "var(--neon)" }}>"{query}"</span>
      </div>

      {/* Live message */}
      {stepMessage && (
        <motion.p
          key={stepMessage}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 text-sm font-medium neon-text"
        >
          {stepMessage}
        </motion.p>
      )}

      {/* Step list */}
      <div className="flex flex-col items-start gap-2.5">
        {STEPS.map((s, i) => {
          const stepNum = i + 1;
          const done = currentStep > stepNum;
          const active = currentStep === stepNum;
          return (
            <motion.div key={s.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-2.5 text-sm"
              style={{ color: active ? "var(--neon)" : done ? "var(--text-muted)" : "var(--text-muted)", opacity: done || active ? 1 : 0.35 }}
            >
              {done ? (
                <svg className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="var(--neon)" strokeWidth={2.5}
                  style={{ filter: "drop-shadow(0 0 3px var(--neon))" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <span
                  className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                  style={{
                    background: active ? "var(--neon)" : "var(--text-muted)",
                    boxShadow: active ? "0 0 6px var(--neon)" : "none",
                  }}
                />
              )}
              <span className={active ? "font-medium" : ""}>{s.icon} {s.label}</span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
