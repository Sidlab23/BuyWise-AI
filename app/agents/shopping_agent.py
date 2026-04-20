"""
Pipeline approach: Python orchestrates all data gathering steps.
The LLM only does final analysis on real scraped data — no tool-calling required.
Supports both streaming (SSE) and one-shot modes.
"""

import asyncio
import json
import math
from collections.abc import AsyncGenerator

from openai import AsyncOpenAI

from app.config import settings
from app.models.schemas import ProductCard, ResearchResponse
from app.tools.amazon_scraper import (
    ScraperError,
    get_product_details,
    get_product_reviews,
    search_amazon_products,
    search_amazon_via_serp,
)

ANALYSIS_PROMPT = """You are BuyWise AI, an AI shopping-research assistant for Amazon India.

You have been given real scraped data for multiple products including their details and customer reviews.
Your job is to analyze this data and produce a recommendation. Do NOT invent any data — only use what is provided below.

Remember the Indian consumer context: price-sensitive, durability-focused, home-cooking-oriented.

RESPOND with this exact structure:

## Best Overall Pick
- **Product**: [name]
- **Link**: [Amazon India URL]
- **Price**: [price]
- **Rating**: [rating] ([review_count] reviews)
- **Why it's the best**: [2-3 sentences]
- **Pros**: [bullet list]
- **Cons**: [bullet list]
- **Best for**: [who should buy this]

## Top 5 List
For each product (rank 1-5):
### [Rank]. [Product Name]
- Link: [url]
- Price: [price]
- Rating: [rating] ([review_count] reviews)
- Positive themes: [summary of positive reviews]
- Negative themes: [summary of negative reviews]
- Verdict: [1 sentence]

## Comparison Table
IMPORTANT: In the Product column use markdown link format exactly like this: [Product Name](amazon_url)
Use the exact URLs provided in the product data above.
| Product | Price | Rating | Reviews | Main Strength | Main Weakness | Best For |
|---------|-------|--------|---------|---------------|---------------|----------|
(fill all rows)

## Final Recommendation
[2-3 sentences naming the winner and explaining why it beats the others, including tradeoffs]

RULES:
- Only use data provided — never invent products, prices, or reviews
- Paraphrase review content — never copy verbatim
- Distinguish minor complaints from major red flags
- Prefer high review count + consistent positives over raw star rating
- Favor long-term durability over first-day performance
"""


def _sse(event: dict) -> str:
    return f"data: {json.dumps(event, ensure_ascii=False)}\n\n"


def _score_product(p: dict) -> float:
    try:
        rating = float(str(p.get("rating", "0")).split()[0])
    except (ValueError, IndexError):
        rating = 0.0
    try:
        count = int(str(p.get("review_count", "0")).replace(",", "").split()[0])
    except (ValueError, IndexError):
        count = 0
    return rating * math.log1p(count)


def _filter_top5(products: list[dict]) -> list[dict]:
    return sorted(products, key=_score_product, reverse=True)[:5]


def _build_analysis_context(products_with_details: list[dict], reviews_map: dict[str, dict]) -> str:
    lines = ["# Product Research Data\n"]
    for i, p in enumerate(products_with_details, 1):
        asin = p.get("asin", "")
        lines.append(f"## Product {i}: {p.get('name', 'Unknown')}")
        lines.append(f"- ASIN: {asin}")
        lines.append(f"- URL: {p.get('url', '')}")
        lines.append(f"- Price: {p.get('price', 'N/A')}")
        lines.append(f"- Rating: {p.get('rating', 'N/A')}")
        lines.append(f"- Review count: {p.get('review_count', 'N/A')}")
        features = p.get("key_features", [])
        if features:
            lines.append(f"- Key features: {'; '.join(features[:5])}")
        rev_data = reviews_map.get(asin, {})
        for tier in ("five_star", "one_star"):
            reviews = rev_data.get(tier, [])
            if reviews:
                lines.append(f"\n### {tier.replace('_', ' ').title()} reviews ({len(reviews)} fetched):")
                for r in reviews[:5]:
                    lines.append(f"  - [{r.get('rating', '?')}★] {r.get('title', '')} — {r.get('body', '')[:200]}")
        lines.append("")
    return "\n".join(lines)


def _build_product_cards(products_with_details: list) -> list[ProductCard]:
    return [
        ProductCard(
            rank=i + 1,
            asin=p.get("asin", ""),
            name=p.get("name", ""),
            url=p.get("url", ""),
            price=p.get("price", ""),
            rating=p.get("rating", ""),
            review_count=p.get("review_count", ""),
            image_url=p.get("image_url", ""),
        )
        for i, p in enumerate(products_with_details)
    ]


async def run_shopping_agent_stream(user_query: str) -> AsyncGenerator[str, None]:
    """Streaming version — yields SSE strings with progress + final result."""

    buy_prefix = ""
    if any(user_query.lower().startswith(w) for w in ("buy", "purchase", "order", "get me")):
        buy_prefix = "I'll research and recommend the best option for you, but I won't purchase it without your approval.\n\n"

    # Step 1 — Search
    yield _sse({"type": "progress", "step": 1, "total": 5, "message": "Searching Amazon India…"})
    try:
        if settings.serp_api_key:
            candidates = await search_amazon_via_serp(user_query, settings.serp_api_key, settings.max_products)
        else:
            candidates = await search_amazon_products(user_query, settings.max_products)
    except ScraperError as exc:
        yield _sse({"type": "error", "message": f"Search failed: {exc}"})
        return

    if not candidates:
        yield _sse({"type": "error", "message": "No products found for that query on Amazon India."})
        return

    # Step 2 — Filter
    yield _sse({"type": "progress", "step": 2, "total": 5, "message": f"Found {len(candidates)} products — filtering top 5…"})
    top5 = _filter_top5(candidates)

    sem = asyncio.Semaphore(3)

    async def safe_details(p: dict) -> dict:
        asin = p.get("asin", "")
        if not asin:
            return p
        async with sem:
            try:
                return await get_product_details(asin)
            except ScraperError:
                return p

    async def safe_reviews(asin: str, tier: str) -> tuple[str, str, list]:
        async with sem:
            try:
                result = await get_product_reviews(asin, tier)
                return asin, tier, result.get("reviews", [])
            except ScraperError:
                return asin, tier, []

    # Step 3 — Details
    yield _sse({"type": "progress", "step": 3, "total": 5, "message": "Fetching product details in parallel…"})
    products_with_details = list(await asyncio.gather(*[safe_details(p) for p in top5]))

    # Step 4 — Reviews
    yield _sse({"type": "progress", "step": 4, "total": 5, "message": "Reading customer reviews in parallel…"})
    review_tasks = [
        safe_reviews(p.get("asin", ""), tier)
        for p in products_with_details if p.get("asin")
        for tier in ("five_star", "one_star")
    ]
    review_results = await asyncio.gather(*review_tasks)

    reviews_map: dict[str, dict] = {}
    for asin, tier, reviews in review_results:
        reviews_map.setdefault(asin, {})[tier] = reviews

    # Step 5 — LLM
    yield _sse({"type": "progress", "step": 5, "total": 5, "message": "Analyzing with AI…"})
    context = _build_analysis_context(products_with_details, reviews_map)
    client = AsyncOpenAI(base_url=settings.ollama_base_url, api_key="ollama")
    response = await client.chat.completions.create(
        model=settings.model,
        messages=[
            {"role": "system", "content": ANALYSIS_PROMPT},
            {"role": "user", "content": f"User query: {user_query}\n\n{context}"},
        ],
        max_tokens=2048,
    )

    analysis = (response.choices[0].message.content or "").strip()
    result = ResearchResponse(
        products=_build_product_cards(products_with_details),
        raw_analysis=buy_prefix + analysis,
    )
    yield _sse({"type": "result", **result.model_dump()})


async def run_shopping_agent(user_query: str) -> ResearchResponse:
    """One-shot version — consumes the stream and returns the final result."""
    result = ResearchResponse(raw_analysis="")
    async for chunk in run_shopping_agent_stream(user_query):
        # chunks are "data: {...}\n\n"
        raw = chunk.removeprefix("data: ").strip()
        try:
            event = json.loads(raw)
        except json.JSONDecodeError:
            continue
        if event.get("type") == "result":
            result = ResearchResponse(**{k: v for k, v in event.items() if k != "type"})
        elif event.get("type") == "error":
            result = ResearchResponse(raw_analysis=event.get("message", "Unknown error"))
    return result
