from typing import Any, Annotated
from beanie import Document
from bson import ObjectId
from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    PlainSerializer,
    WithJsonSchema,
)


def validate_object_id(value: Any) -> ObjectId:
    if isinstance(value, ObjectId):
        return value
    if isinstance(value, str) and ObjectId.is_valid(value):
        return ObjectId(value)
    raise ValueError("Invalid MongoDB ObjectId")


PyObjectId = Annotated[
    ObjectId,
    BeforeValidator(validate_object_id),
    PlainSerializer(str, return_type=str),
    WithJsonSchema({"type": "string"}),
]


class Price(BaseModel):
    initial: float
    final_price: float = Field(alias="final")
    discount_percent: int
    currency: str
    price_tier: str

    model_config = ConfigDict(populate_by_name=True)


class Variant(BaseModel):
    sku: str
    color: str|None =None
    size: str
    price: float
    stock: int


class AgentActions(BaseModel):
    requires_variant_selection: bool
    min_order_qty: int
    max_order_qty: int
    variants: list[Variant] = Field(default_factory=list)


class AIEnrichment(BaseModel):
    product_type: str
    search_summary: str
    use_cases: list[str] = Field(default_factory=list)
    search_keywords: list[str] = Field(default_factory=list)
    compatible_with: list[str] = Field(default_factory=list)
    bundle_contents: list[str] = Field(default_factory=list)
    warnings_or_exclusions: list[str] = Field(default_factory=list)


class ProductMetadata(BaseModel):
    dimensions: str | None = None
    material: str | None = None
    room_or_placement: list[str] = Field(default_factory=list)
    storage_or_capacity: Any = None
    features: list[str] = Field(default_factory=list)
    pack_count: int | None = None
    target_gender: str | None = None
    age_group: str | None = None
    is_restricted: bool = False
    primary_color: str | None = None
    in_stock: bool = False
    stock_count: int = 0
    rating: float = 0
    review_count: int = 0
    is_returnable: bool = False
    cod_available: bool = False
    delivery_estimate_days: int | None = None


class ProductForAI(Document):
    id: PyObjectId = Field(default_factory=ObjectId, alias="_id")
    name: str
    createdAt: str | None = None
    updatedAt: str | None = None
    brand: str | None = None
    description: str | None = None
    categories: list[str] = Field(default_factory=list)
    category_path: str | None = None
    price: Price | None = None
    color: str | None = None
    size: list[str] = Field(default_factory=list)
    main_image: str | None = None
    images: list[str] = Field(default_factory=list)
    agent_actions: AgentActions | None = None
    ai_enrichment: AIEnrichment | None = None
    embedding_text: str
    metadata: ProductMetadata = Field(default_factory=ProductMetadata)
    embedding: list[float]

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
    )

    class Settings:
            name = 'products_ai_experiment'