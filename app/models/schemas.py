from pydantic import BaseModel, Field


class ResearchRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=300, description="What to research on Amazon India")


class ProductCard(BaseModel):
    rank: int
    asin: str
    name: str
    url: str
    price: str
    rating: str
    review_count: str
    image_url: str


class ResearchResponse(BaseModel):
    products: list[ProductCard] = []
    raw_analysis: str = ""
