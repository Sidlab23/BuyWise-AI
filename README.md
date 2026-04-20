# BuyWise AI

An AI-powered shopping research assistant that analyzes Amazon India reviews and recommends the best product for your needs.

## What it does

BuyWise AI researches, compares, and recommends — it never buys anything automatically. When you ask "find me the best kitchen knife", the agent:

1. Searches Amazon India for 10+ matching products
2. Filters down to the top 5 based on ratings, review count, and quality signals
3. Reads and analyzes 5-star, 3-star, and 1-star reviews for each
4. Picks a best overall pick with a full comparison table

## Tech Stack

- **Runtime**: Python 3.11+
- **Framework**: FastAPI (async)
- **AI**: Anthropic Claude claude-sonnet-4-6 with tool use
- **Scraping**: httpx + BeautifulSoup4
- **Validation**: Pydantic v2

## Project Structure

```
app/
├── main.py               # FastAPI entry point
├── config.py             # Settings from .env
├── agents/
│   └── shopping_agent.py # Claude agent with tool-use loop
├── tools/
│   └── amazon_scraper.py # Amazon India scraper
├── api/
│   └── routes/
│       └── research.py   # REST endpoints
└── models/
    └── schemas.py        # Pydantic request/response models
```

## Setup

```bash
# 1. Clone and enter repo
git clone <repo-url>
cd "BuyWise AI"

# 2. Create and activate venv
python -m venv .venv
source .venv/Scripts/activate   # Windows
# source .venv/bin/activate     # Mac/Linux

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 5. Run
uvicorn app.main:app --reload
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/research` | Research and recommend products |
| `GET`  | `/api/health`   | Health check |

### Example request

```json
POST /api/research
{
  "query": "best kitchen knife"
}
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `MODEL` | No | Claude model ID (default: `claude-sonnet-4-6`) |
| `SERP_API_KEY` | No | SerpAPI key for more reliable Amazon search |
| `MAX_PRODUCTS` | No | Max candidate products to fetch (default: 15) |

## Safety

- The agent never places orders or opens payment pages
- "Buy me X" is always interpreted as "research X for me"
- Only considers household/kitchen products by default
