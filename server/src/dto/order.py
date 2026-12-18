from pydantic import BaseModel,Field
from beanie import PydanticObjectId
from src.dto.user import UserDTO
from src.dto.address import AddressDTO
from datetime import datetime,timezone


class OrderItemsDTO(BaseModel):
    product_id:PydanticObjectId
    quantity: int

class OrderDTO(BaseModel):
    shipping_address_id: PydanticObjectId
    # items : list[OrderItemsDTO]
    # totalAmount:float
    # orderStatus: str
    # user: UserDTO
    # shipping_address_id: PydanticObjectId
    # created_at:datetime = Field(default_factory= lambda:datetime.now(timezone.utc))


class OrderEmbedDTO(BaseModel):
    product:PydanticObjectId
    quantity:int
    total_price:float


class SingleProductOrderDTO(BaseModel):
    items: list[OrderItemsDTO]
    shipping_address_id: PydanticObjectId