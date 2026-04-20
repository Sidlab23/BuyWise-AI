"use client";

import { useState, useRef, FormEvent } from "react";
import { motion } from "framer-motion";

interface Props {
  onSearch: (query: string) => void;
  disabled?: boolean;
}

const SUGGESTIONS = [
  "best kitchen knife",
  "chef knife for home cooking",
  "stainless steel frying pan",
  "pressure cooker for Indian cooking",
  "non-stick cookware set",
];

export default function SearchBar({ onSearch, disabled }: Props) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    if (q) onSearch(q);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit}>
        <motion.div
          animate={{
            boxShadow: focused
              ? "0 0 0 2px var(--neon), 0 0 20px color-mix(in srgb, var(--neon) 25%, transparent)"
              : "0 0 0 1px var(--border)",
          }}
          transition={{ duration: 0.2 }}
          className="relative flex items-center rounded-2xl backdrop-blur-xl"
          style={{ background: "var(--bg-surface)" }}
        >
          {/* Animated search icon */}
          <div className="pointer-events-none absolute left-4 flex items-center">
            <svg
              className="h-5 w-5 transition-all duration-300"
              style={{ color: focused ? "var(--neon)" : "var(--text-muted)", filter: focused ? "drop-shadow(0 0 6px var(--neon))" : "none" }}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="m21 21-4.35-4.35" />
            </svg>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            disabled={disabled}
            placeholder="What are you looking for? e.g. best kitchen knife…"
            className="w-full bg-transparent py-4 pl-12 pr-36 text-base outline-none placeholder:opacity-30"
            style={{ color: "var(--text)" }}
          />

          <button
            type="submit"
            disabled={disabled || !value.trim()}
            className="absolute right-2 flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white neon-btn disabled:cursor-not-allowed disabled:opacity-40 disabled:transform-none disabled:shadow-none"
          >
            Research
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </motion.div>
      </form>

      {/* Suggestion chips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 flex flex-wrap justify-center gap-2"
      >
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => { setValue(s); inputRef.current?.focus(); }}
            disabled={disabled}
            className="rounded-full px-3 py-1 text-xs transition-all duration-150 hover:neon-border"
            style={{
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
              background: "transparent",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--neon)";
              (e.currentTarget as HTMLElement).style.color = "var(--neon)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 0 8px color-mix(in srgb, var(--neon) 30%, transparent)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
              (e.currentTarget as HTMLElement).style.color = "var(--text-muted)";
              (e.currentTarget as HTMLElement).style.boxShadow = "none";
            }}
          >
            {s}
          </button>
        ))}
      </motion.div>
    </div>
  );
}
