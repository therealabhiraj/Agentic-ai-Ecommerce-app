from pydantic import BaseModel,Field
from datetime import datetime,timezone
from src.model.product import Product
from src.model.user import User
from beanie import PydanticObjectId

class CartInput(BaseModel):
    product_id:PydanticObjectId
    quantity: int

class CartInputDTO(BaseModel):
    items:list[CartInput]
    created_at:datetime = Field(default_factory=lambda:datetime.now(timezone.utc))

class CartEmbeddDTO(BaseModel):
    product:PydanticObjectId
    quantity:int
    total_price:float


class UpdateCartDTO(BaseModel):
    quantity:int
