from pydantic import BaseModel,Field
from beanie import PydanticObjectId
from typing import Any

class CartSelection(BaseModel):
    product_id:PydanticObjectId
    quantity:int = Field(default=1, ge=1)

class AddressSelection(BaseModel):
    address_id: str | None = None

class ProductResponse(BaseModel):
    id: str
    name: str
    color: str | None = None
    price: float | None = None
    brand: str | None = None
    main_image: str | None = None


class ProductStructuredOutput(BaseModel):
    products: list[ProductResponse] = Field(default_factory=list)


class ChatRequest(BaseModel):
    message: str = ""
    session_id: str
    resume: Any | None = None