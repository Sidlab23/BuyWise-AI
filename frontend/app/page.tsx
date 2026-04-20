"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AnimatedBackground from "@/components/AnimatedBackground";
import HealthBadge from "@/components/HealthBadge";
import ThemeToggle from "@/components/ThemeToggle";
import SearchBar from "@/components/SearchBar";
import LoadingState from "@/components/LoadingState";
import ResultsPanel from "@/components/ResultsPanel";
import { type ProductCard } from "@/lib/api";

type AppState = "hero" | "loading" | "results";

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.12 } } },
  item: {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
  },
};

export default function Home() {
  const [appState, setAppState] = useState<AppState>("hero");
  const [query, setQuery] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [products, setProducts] = useState<ProductCard[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [stepMessage, setStepMessage] = useState("");
  const [error, setError] = useState("");

  const handleSearch = (q: string) => {
    setQuery(q);
    setError("");
    setCurrentStep(0);
    setStepMessage("");
    setAppState("loading");

    const url = `http://localhost:8000/api/research/stream?query=${encodeURIComponent(q)}`;
    const es = new EventSource(url);

    es.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data);

        if (event.type === "progress") {
          setCurrentStep(event.step);
          setStepMessage(event.message);
        } else if (event.type === "result") {
          es.close();
          setAnalysis(event.raw_analysis || "");
          setProducts(event.products || []);
          setAppState("results");
        } else if (event.type === "error") {
          es.close();
          setError(event.message || "Something went wrong.");
          setAppState("hero");
        }
      } catch {
        // ignore parse errors
      }
    };

    es.onerror = () => {
      es.close();
      setError("Connection to API lost. Is uvicorn running?");
      setAppState("hero");
    };
  };

  const handleReset = () => {
    setAppState("hero");
    setAnalysis("");
    setQuery("");
    setProducts([]);
    setCurrentStep(0);
    setStepMessage("");
  };

  return (
    <main className="relative min-h-screen">
      <AnimatedBackground />
      <HealthBadge />
      <ThemeToggle />

      <AnimatePresence mode="wait">
        {appState === "hero" && (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="flex min-h-screen flex-col items-center justify-center px-6"
          >
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mb-10 animate-float"
            >
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                <rect width="64" height="64" rx="18" fill="url(#logoGrad)" />
                <rect width="64" height="64" rx="18" fill="none" stroke="url(#logoStroke)" strokeWidth="1.5"
                  style={{ filter: "drop-shadow(0 0 12px rgba(0,207,255,0.5))" }} />
                <circle cx="28" cy="28" r="10" stroke="white" strokeWidth="2.5" fill="none" />
                <line x1="36" y1="36" x2="45" y2="45" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="48" cy="16" r="2.5" fill="rgba(255,255,255,0.6)" />
                <circle cx="53" cy="23" r="1.5" fill="rgba(255,255,255,0.35)" />
                <circle cx="43" cy="11" r="1.8" fill="rgba(255,255,255,0.45)" />
                <defs>
                  <linearGradient id="logoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#00cfff" />
                    <stop offset="1" stopColor="#b347ff" />
                  </linearGradient>
                  <linearGradient id="logoStroke" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#00cfff" stopOpacity="0.6" />
                    <stop offset="1" stopColor="#b347ff" stopOpacity="0.6" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>

            {/* Hero text */}
            <motion.div variants={stagger.container} initial="initial" animate="animate" className="mb-12 text-center">
              <motion.p variants={stagger.item} className="mb-3 text-sm font-semibold uppercase tracking-widest neon-text">
                Amazon India · AI Research
              </motion.p>
              <motion.h1
                variants={stagger.item}
                className="mb-5 text-6xl font-bold tracking-tight md:text-8xl"
                style={{
                  background: "linear-gradient(135deg, var(--text) 0%, var(--neon) 50%, var(--neon-2, #b347ff) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Buy Wise.
              </motion.h1>
              <motion.p variants={stagger.item} className="max-w-lg text-lg leading-relaxed" style={{ color: "var(--text-muted)" }}>
                Describe what you need. We read hundreds of Amazon India reviews
                and surface the one product worth buying.
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="w-full"
            >
              <SearchBar onSearch={handleSearch} />
            </motion.div>

            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm" style={{ color: "#ff4466" }}>
                {error}
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
              className="mt-14 flex flex-wrap justify-center gap-3"
            >
              {[
                { icon: "🔍", label: "Searches 15+ products" },
                { icon: "⭐", label: "Reads real reviews" },
                { icon: "🏆", label: "Picks the best one" },
                { icon: "🚫", label: "Never buys without you" },
              ].map(({ icon, label }) => (
                <div key={label}
                  className="flex items-center gap-2 rounded-full px-4 py-2 text-sm backdrop-blur-sm"
                  style={{ border: "1px solid var(--border)", color: "var(--text-muted)", background: "color-mix(in srgb, var(--bg-surface) 60%, transparent)" }}
                >
                  <span>{icon}</span><span>{label}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {appState === "loading" && (
          <LoadingState key="loading" query={query} currentStep={currentStep} stepMessage={stepMessage} />
        )}

        {appState === "results" && (
          <ResultsPanel key="results" analysis={analysis} query={query} products={products} onReset={handleReset} />
        )}
      </AnimatePresence>
    </main>
  );
}
