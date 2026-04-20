"use client";

import React, { createContext, useContext } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import ProductGrid, { type ProductCard } from "./ProductGrid";

interface Props {
  analysis: string;
  query: string;
  products: ProductCard[];
  onReset: () => void;
}

/* ── Contexts ─────────────────────────────────────────────────────── */
const RowIndexCtx    = createContext(-1);
const ColIndexCtx    = createContext(-1);
const PriceColorsCtx = createContext<string[]>([]);
const TableProdsCtx  = createContext<ProductCard[]>([]);

/* ── Price → color (low price = green, high price = red) ─────────── */
function priceToColor(normalized: number): string {
  // 0 = cheapest (#00ffaa green) → 0.5 (#ffd700 yellow) → 1 (#ff4466 red)
  if (normalized <= 0.5) {
    const t = normalized * 2;
    return `rgb(${Math.round(t * 255)},${Math.round(255 + t * (215 - 255))},${Math.round(170 - t * 170)})`;
  }
  const t = (normalized - 0.5) * 2;
  return `rgb(255,${Math.round(215 + t * (68 - 215))},${Math.round(t * 102)})`;
}

/* ── Extract plain text from a React node tree ───────────────────── */
function nodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (React.isValidElement(node))
    return nodeText((node.props as { children?: React.ReactNode }).children);
  return "";
}

/* ── Star rating renderer ─────────────────────────────────────────── */
function StarRating({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span style={{ color: "#ffd700", filter: "drop-shadow(0 0 4px #ffd70099)", letterSpacing: "1px" }}>
        {"★".repeat(Math.max(0, full))}{"☆".repeat(Math.max(0, 5 - full))}
      </span>
      <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{value.toFixed(1)}</span>
    </span>
  );
}

function parseRating(children: React.ReactNode): number | null {
  const text = nodeText(children).trim();
  const m = text.match(/^(\d+\.?\d*)/);
  if (!m) return null;
  const v = parseFloat(m[1]);
  return v >= 1 && v <= 5 ? v : null;
}

/* ── Animated table row ───────────────────────────────────────────── */
function AnimatedTr({ children, index }: { children: React.ReactNode; index: number }) {
  const cells = React.Children.toArray(children);
  return (
    <RowIndexCtx.Provider value={index}>
      <tr
        className="animate-row border-b transition-all duration-200"
        style={{ animationDelay: `${index * 90}ms`, borderColor: "var(--border)" }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLTableRowElement).style.background =
            "color-mix(in srgb, var(--neon) 5%, transparent)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLTableRowElement).style.background = "";
        }}
      >
        {cells.map((cell, colIdx) => (
          <ColIndexCtx.Provider key={colIdx} value={colIdx}>
            {cell}
          </ColIndexCtx.Provider>
        ))}
      </tr>
    </RowIndexCtx.Provider>
  );
}

/* ── Tbody: compute price colors + inject links footer row ────────── */
function AnimatedTbody({ children }: { children: React.ReactNode }) {
  const products = useContext(TableProdsCtx);
  const rows = Array.isArray(children) ? children : [children];

  // Extract price from each row's col 1
  const rawPrices: number[] = rows.map((row) => {
    if (!row || typeof row !== "object" || !("props" in row)) return 0;
    const cells = React.Children.toArray((row as React.ReactElement).props.children);
    const text = nodeText(cells[1] ?? "").replace(/,/g, "");
    const m = text.match(/\d+/);
    return m ? parseInt(m[0]) : 0;
  });

  const validPrices = rawPrices.filter((p) => p > 0);
  const minP = Math.min(...validPrices);
  const maxP = Math.max(...validPrices);
  const priceColors = rawPrices.map((p) => {
    if (p === 0 || minP === maxP) return "#00ffaa";
    return priceToColor((p - minP) / (maxP - minP));
  });

  return (
    <PriceColorsCtx.Provider value={priceColors}>
      <tbody>
        {rows.map((row, i) =>
          row && typeof row === "object" && "props" in row
            ? <AnimatedTr key={i} index={i}>{(row as React.ReactElement).props.children}</AnimatedTr>
            : row
        )}

        {/* Links footer row */}
        {products.length > 0 && (
          <tr style={{ borderTop: "1px solid color-mix(in srgb, var(--neon) 20%, transparent)" }}>
            <td colSpan={99} className="px-5 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider mr-1" style={{ color: "var(--text-muted)" }}>
                  View on Amazon:
                </span>
                {products.map((p, i) => {
                  const label = p.name
                    ? p.name.replace(/\(.*?\)/g, "").trim().slice(0, 26) + (p.name.length > 26 ? "…" : "")
                    : `Product #${i + 1}`;
                  return (
                    <a
                      key={i}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-75"
                      style={{
                        background: "color-mix(in srgb, var(--neon) 10%, transparent)",
                        color: "var(--neon)",
                        border: "1px solid color-mix(in srgb, var(--neon) 35%, transparent)",
                        boxShadow: "0 0 8px color-mix(in srgb, var(--neon) 15%, transparent)",
                      }}
                    >
                      <span
                        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold flex-shrink-0"
                        style={{ background: "color-mix(in srgb, var(--neon) 20%, transparent)" }}
                      >
                        {i + 1}
                      </span>
                      {label}
                      <svg className="h-3 w-3 flex-shrink-0 opacity-75" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  );
                })}
              </div>
            </td>
          </tr>
        )}
      </tbody>
    </PriceColorsCtx.Provider>
  );
}

/* ── Markdown component map ───────────────────────────────────────── */
const mdComponents: Components = {
  h2: ({ children }) => (
    <h2 className="mt-10 mb-5 text-xl font-bold first:mt-0 flex items-center gap-3">
      <span className="inline-block h-0.5 w-6 rounded-full" style={{ background: "var(--neon)", boxShadow: "0 0 6px var(--neon)" }} />
      <span style={{ color: "var(--text)" }}>{children}</span>
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-6 mb-3 text-base font-semibold" style={{ color: "var(--neon)" }}>{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 leading-relaxed" style={{ color: "var(--text-muted)" }}>{children}</p>
  ),
  ul: ({ children }) => <ul className="mb-4 space-y-2 pl-1">{children}</ul>,
  ol: ({ children }) => <ol className="mb-4 space-y-2 pl-4 list-decimal">{children}</ol>,
  li: ({ children }) => (
    <li className="flex items-start gap-2.5 text-sm" style={{ color: "var(--text-muted)" }}>
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--neon)", boxShadow: "0 0 4px var(--neon)" }} />
      <span>{children}</span>
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold" style={{ color: "var(--text)" }}>{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-0.5 font-medium underline underline-offset-2 transition-all hover:opacity-80"
      style={{ color: "var(--neon)", textShadow: "0 0 8px color-mix(in srgb, var(--neon) 40%, transparent)" }}
    >
      {children}
      <svg className="inline h-3 w-3 flex-shrink-0 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  ),
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto rounded-xl neon-card">
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead style={{ background: "color-mix(in srgb, var(--neon) 8%, transparent)", borderBottom: "1px solid color-mix(in srgb, var(--neon) 20%, transparent)" }}>
      {children}
    </thead>
  ),
  tbody: ({ children }) => <AnimatedTbody>{children}</AnimatedTbody>,
  tr: ({ children }) => <tr>{children}</tr>,
  th: ({ children }) => (
    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: "var(--neon)" }}>
      {children}
    </th>
  ),
  td: ({ children }) => {
    const rowIdx    = useContext(RowIndexCtx);
    const colIdx    = useContext(ColIndexCtx);
    const priceClrs = useContext(PriceColorsCtx);
    const numColor  = priceClrs[rowIdx] ?? "var(--neon)";

    /* Rating column (index 2) → stars */
    if (colIdx === 2) {
      const rating = parseRating(children);
      if (rating !== null)
        return <td className="px-5 py-3.5 text-sm"><StarRating value={rating} /></td>;
    }

    /* Product column (index 0) → plain name */
    if (colIdx === 0) {
      return (
        <td className="px-5 py-3.5 text-sm" style={{ color: "var(--text-muted)" }}>
          {children}
        </td>
      );
    }

    /* Price column (index 1) → price-range color */
    if (colIdx === 1) {
      return (
        <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: numColor, textShadow: `0 0 8px color-mix(in srgb, ${numColor} 40%, transparent)` }}>
          {children}
        </td>
      );
    }

    return (
      <td className="px-5 py-3.5 text-sm transition-colors" style={{ color: "var(--text-muted)" }}>
        {children}
      </td>
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="my-4 rounded-r-lg py-3 pl-4 italic"
      style={{ borderLeft: "3px solid var(--neon)", background: "color-mix(in srgb, var(--neon) 5%, transparent)", color: "var(--text-muted)" }}>
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded px-1.5 py-0.5 text-xs font-mono"
      style={{ background: "color-mix(in srgb, var(--neon) 10%, transparent)", color: "var(--neon)" }}>
      {children}
    </code>
  ),
  hr: () => (
    <hr className="my-6"
      style={{ borderColor: "color-mix(in srgb, var(--neon) 15%, transparent)", boxShadow: "0 0 4px color-mix(in srgb, var(--neon) 20%, transparent)" }} />
  ),
};

/* ── Main component ───────────────────────────────────────────────── */
export default function ResultsPanel({ analysis, query, products, onReset }: Props) {
  return (
    <motion.div
      key="results"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen px-4 py-16 md:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Top bar */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-10 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest neon-text">Research complete</p>
            <h1 className="mt-1 text-2xl font-bold" style={{ color: "var(--text)" }}>{query}</h1>
          </div>
          <button
            onClick={onReset}
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm backdrop-blur-md transition-all"
            style={{ border: "1px solid var(--border)", color: "var(--text-muted)", background: "var(--bg-surface)" }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "var(--neon)";
              el.style.color = "var(--neon)";
              el.style.boxShadow = "0 0 10px color-mix(in srgb, var(--neon) 25%, transparent)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "var(--border)";
              el.style.color = "var(--text-muted)";
              el.style.boxShadow = "none";
            }}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            New search
          </button>
        </motion.div>

        {/* Product image grid */}
        {products.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <ProductGrid products={products} />
          </motion.div>
        )}

        {/* Analysis card — wrap in context so table has access to products */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl p-8 neon-card backdrop-blur-md"
          style={{ background: "var(--bg-card)" }}
        >
          <TableProdsCtx.Provider value={products}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
              {analysis}
            </ReactMarkdown>
          </TableProdsCtx.Provider>
        </motion.div>

        {/* Footer CTA */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-8 flex justify-center">
          <button
            onClick={onReset}
            className="flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-white neon-btn"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="m21 21-4.35-4.35" />
            </svg>
            Research another product
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
