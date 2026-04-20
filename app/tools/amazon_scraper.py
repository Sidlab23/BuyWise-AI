import asyncio
import json
import random
import re
from urllib.parse import quote_plus, urljoin

import httpx
from bs4 import BeautifulSoup

BASE_URL = "https://www.amazon.in"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-IN,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1",
    "Cache-Control": "max-age=0",
}

STAR_FILTER = {
    "five_star": "five_star",
    "three_star": "three_star",
    "one_star": "one_star",
}


class ScraperError(Exception):
    pass


def _make_client() -> httpx.AsyncClient:
    return httpx.AsyncClient(
        headers=HEADERS,
        follow_redirects=True,
        timeout=httpx.Timeout(20.0),
    )


def _is_blocked(html: str) -> bool:
    indicators = ["captcha", "Robot Check", "Enter the characters you see below", "Sorry, we just need to make sure"]
    return any(i.lower() in html.lower() for i in indicators)


def _extract_asin_from_url(url: str) -> str | None:
    match = re.search(r"/dp/([A-Z0-9]{10})", url)
    return match.group(1) if match else None


def _parse_search_results(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "lxml")
    products = []

    for card in soup.select('[data-component-type="s-search-result"]'):
        try:
            asin = card.get("data-asin", "")
            if not asin:
                continue

            # Title: Amazon India now puts text directly on h2, not inside h2 a span
            title_el = card.select_one("h2")
            title = title_el.get_text(strip=True) if title_el else ""

            link_el = card.select_one("h2 a") or card.select_one("a.a-link-normal[href*='/dp/']")
            relative_url = link_el.get("href", "") if link_el else ""
            url = urljoin(BASE_URL, relative_url) if relative_url else f"{BASE_URL}/dp/{asin}"

            price_whole = card.select_one(".a-price-whole")
            price_fraction = card.select_one(".a-price-fraction")
            if price_whole:
                whole = price_whole.get_text(strip=True).replace(",", "").replace(".", "")
                fraction = price_fraction.get_text(strip=True) if price_fraction else "00"
                price = f"₹{whole}.{fraction}"
            else:
                price = "Price not available"

            rating_el = card.select_one(".a-icon-alt")
            rating = rating_el.get_text(strip=True).split(" ")[0] if rating_el else "No rating"

            # Review count: aria-label="169 ratings"
            review_count_el = card.select_one('[aria-label$="ratings"]') or card.select_one(
                "span.a-size-base.s-underline-text"
            )
            review_count = (
                review_count_el.get("aria-label", review_count_el.get_text(strip=True))
                if review_count_el
                else "0"
            )

            img_el = card.select_one("img.s-image")
            image_url = img_el.get("src", "") if img_el else ""

            if title:
                products.append(
                    {
                        "asin": asin,
                        "name": title,
                        "url": url,
                        "price": price,
                        "rating": rating,
                        "review_count": review_count,
                        "image_url": image_url,
                    }
                )
        except Exception:
            continue

    return products


def _parse_product_details(html: str, asin: str) -> dict:
    soup = BeautifulSoup(html, "lxml")

    title_el = soup.select_one("#productTitle")
    title = title_el.get_text(strip=True) if title_el else "Unknown product"

    price_el = soup.select_one(".a-price-whole") or soup.select_one("#priceblock_ourprice")
    price = price_el.get_text(strip=True) if price_el else "Price not available"
    if price and not price.startswith("₹"):
        price = f"₹{price}"

    rating_el = soup.select_one("#acrPopover")
    rating = rating_el.get("title", "").strip() if rating_el else "No rating"

    review_count_el = soup.select_one("#acrCustomerReviewText")
    review_count = review_count_el.get_text(strip=True) if review_count_el else "0 reviews"

    bullet_els = soup.select("#feature-bullets li span.a-list-item")
    bullets = [b.get_text(strip=True) for b in bullet_els if b.get_text(strip=True)]

    description_el = soup.select_one("#productDescription")
    description = description_el.get_text(strip=True)[:500] if description_el else ""

    img_el = (
        soup.select_one("#landingImage")
        or soup.select_one("#imgBlkFront")
        or soup.select_one(".a-dynamic-image")
    )
    image_url = ""
    if img_el:
        image_url = img_el.get("data-old-hires") or img_el.get("src") or ""

    return {
        "asin": asin,
        "name": title,
        "url": f"{BASE_URL}/dp/{asin}",
        "price": price,
        "rating": rating,
        "review_count": review_count,
        "key_features": bullets[:8],
        "description": description,
        "image_url": image_url,
    }


def _parse_reviews(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "lxml")
    reviews = []

    for review in soup.select('[data-hook="review"]'):
        try:
            rating_el = review.select_one('[data-hook="review-star-rating"] .a-icon-alt')
            rating_text = rating_el.get_text(strip=True) if rating_el else ""
            rating = float(rating_text.split(" ")[0]) if rating_text else 0.0

            title_el = review.select_one('[data-hook="review-title"] span:not(.a-icon-alt)')
            title = title_el.get_text(strip=True) if title_el else ""

            body_el = review.select_one('[data-hook="review-body"] span')
            body = body_el.get_text(strip=True) if body_el else ""

            verified_el = review.select_one('[data-hook="avp-badge"]')
            verified = bool(verified_el)

            if body:
                reviews.append(
                    {
                        "rating": rating,
                        "title": title,
                        "body": body[:600],
                        "verified": verified,
                    }
                )
        except Exception:
            continue

    return reviews


async def search_amazon_products(query: str, num_results: int = 15) -> list[dict]:
    url = f"{BASE_URL}/s?k={quote_plus(query)}&ref=nb_sb_noss"
    async with _make_client() as client:
        await asyncio.sleep(random.uniform(0.2, 0.6))
        response = await client.get(url)
        response.raise_for_status()

    if _is_blocked(response.text):
        raise ScraperError("Amazon returned a CAPTCHA page. Try using SERP_API_KEY instead.")

    products = _parse_search_results(response.text)
    return products[:num_results]


async def get_product_details(asin: str) -> dict:
    url = f"{BASE_URL}/dp/{asin}"
    async with _make_client() as client:
        await asyncio.sleep(random.uniform(0.3, 0.8))
        response = await client.get(url)
        response.raise_for_status()

    if _is_blocked(response.text):
        raise ScraperError(f"Blocked while fetching product {asin}")

    return _parse_product_details(response.text, asin)


async def get_product_reviews(asin: str, star_filter: str = "all") -> dict:
    filter_param = STAR_FILTER.get(star_filter, "")
    filter_suffix = f"&filterByStar={filter_param}" if filter_param else ""
    url = (
        f"{BASE_URL}/product-reviews/{asin}"
        f"?reviewerType=all_reviews&sortBy=recent{filter_suffix}"
    )

    async with _make_client() as client:
        await asyncio.sleep(random.uniform(0.3, 0.8))
        response = await client.get(url)
        response.raise_for_status()

    if _is_blocked(response.text):
        raise ScraperError(f"Blocked while fetching reviews for {asin}")

    reviews = _parse_reviews(response.text)
    return {
        "asin": asin,
        "star_filter": star_filter,
        "reviews": reviews,
        "count": len(reviews),
    }


# --- SerpAPI fallback ---

async def search_amazon_via_serp(query: str, api_key: str, num_results: int = 15) -> list[dict]:
    url = "https://serpapi.com/search.json"
    params = {
        "engine": "amazon",
        "amazon_domain": "amazon.in",
        "k": query,
        "api_key": api_key,
    }
    async with httpx.AsyncClient(timeout=20.0) as client:
        response = await client.get(url, params=params)
        response.raise_for_status()

    data = response.json()
    products = []
    for item in data.get("organic_results", [])[:num_results]:
        products.append(
            {
                "asin": item.get("asin", ""),
                "name": item.get("title", ""),
                "url": item.get("link", f"{BASE_URL}/dp/{item.get('asin', '')}"),
                "price": item.get("price", {}).get("raw", "Price not available"),
                "rating": str(item.get("rating", "No rating")),
                "review_count": str(item.get("reviews", "0")),
            }
        )
    return products
