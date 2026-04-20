from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.agents.shopping_agent import run_shopping_agent, run_shopping_agent_stream
from app.models.schemas import ResearchRequest, ResearchResponse

router = APIRouter(prefix="/api", tags=["research"])


@router.get("/health")
async def health():
    return {"status": "ok", "service": "BuyWise AI"}


@router.get("/research/stream")
async def research_stream(query: str):
    """SSE endpoint — streams progress events then a final result event."""
    return StreamingResponse(
        run_shopping_agent_stream(query),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/research", response_model=ResearchResponse)
async def research_products(request: ResearchRequest):
    try:
        return await run_shopping_agent(request.query)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
