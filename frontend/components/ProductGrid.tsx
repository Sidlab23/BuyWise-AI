"use client";

import { motion } from "framer-motion";

export interface ProductCard {
  rank: number;
  asin: string;
  name: string;
  url: string;
  price: string;
  rating: string;
  review_count: string;
  image_url: string;
}

function StarRating({ rating }: { rating: string }) {
  const num = parseFloat(rating) || 0;
  const full = Math.floor(num);
  const half = num - full >= 0.4;
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} className="h-3 w-3" viewBox="0 0 16 16" fill="currentColor"
          style={{ color: i <= full ? "var(--neon)" : i === full + 1 && half ? "var(--neon)" : "var(--border)", filter: i <= full ? "drop-shadow(0 0 3px var(--neon))" : "none", opacity: i === full + 1 && half ? 0.5 : 1 }}
        >
          <path d="M8 1l1.9 3.9L14 5.6l-3 2.9.7 4.1L8 10.4l-3.7 2.2.7-4.1L2 5.6l4.1-.7z" />
        </svg>
      ))}
      <span className="ml-1 text-xs" style={{ color: "var(--text-muted)" }}>{rating}</span>
    </div>
  );
}

export default function ProductGrid({ products }: { products: ProductCard[] }) {
  if (!products.length) return null;

  return (
    <div className="mb-10">
      <h2 className="mb-5 flex items-center gap-3 text-xl font-bold" style={{ color: "var(--text)" }}>
        <span className="inline-block h-0.5 w-6 rounded-full" style={{ background: "var(--neon)", boxShadow: "0 0 6px var(--neon)" }} />
        Top {products.length} Products
      </h2>

      {/* Card grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {products.map((p, i) => (
          <motion.a
            key={p.asin}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="group relative flex flex-col rounded-xl overflow-hidden transition-all duration-300"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "color-mix(in srgb, var(--neon) 50%, transparent)";
              el.style.boxShadow = "0 0 20px color-mix(in srgb, var(--neon) 12%, transparent), 0 8px 32px rgba(0,0,0,0.3)";
              el.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "var(--border)";
              el.style.boxShadow = "none";
              el.style.transform = "translateY(0)";
            }}
          >
            {/* Rank badge */}
            <div
              className="absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{
                background: i === 0 ? "linear-gradient(135deg, var(--neon), var(--neon-2, #b347ff))" : "rgba(0,0,0,0.5)",
                boxShadow: i === 0 ? "0 0 10px color-mix(in srgb, var(--neon) 50%, transparent)" : "none",
              }}
            >
              {p.rank}
            </div>

            {/* Product image */}
            <div className="relative flex h-36 items-center justify-center overflow-hidden"
              style={{ background: "color-mix(in srgb, var(--bg-surface) 80%, white 20%)" }}
            >
              {p.image_url ? (
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                    (e.currentTarget.nextElementSibling as HTMLElement).style.display = "flex";
                  }}
                />
              ) : null}
              {/* Fallback icon */}
              <div
                className="absolute inset-0 items-center justify-center"
                style={{ display: p.image_url ? "none" : "flex" }}
              >
                <svg className="h-12 w-12 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>

              {/* Neon shimmer on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--neon) 5%, transparent), transparent)" }} />
            </div>

            {/* Info */}
            <div className="flex flex-1 flex-col gap-2 p-3">
              <p className="line-clamp-2 text-xs font-medium leading-snug" style={{ color: "var(--text)" }}>
                {p.name}
              </p>
              <StarRating rating={p.rating} />
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {p.review_count}
              </p>
              <p className="mt-auto text-sm font-bold" style={{ color: "var(--neon)", textShadow: "0 0 8px color-mix(in srgb, var(--neon) 40%, transparent)" }}>
                {p.price}
              </p>
            </div>

            {/* View link */}
            <div
              className="flex items-center justify-center gap-1 py-2 text-xs font-medium opacity-0 group-hover:opacity-100 transition-all duration-200"
              style={{ color: "var(--neon)", borderTop: "1px solid color-mix(in srgb, var(--neon) 15%, transparent)" }}
            >
              View on Amazon
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
