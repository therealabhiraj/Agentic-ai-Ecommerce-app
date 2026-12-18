from beanie import Document,Link
from datetime import datetime
from src.model.product import Product
from src.model.user import User
from src.dto.cart import CartEmbeddDTO
from pydantic import Field

class Cart(Document):
    items  : list[CartEmbeddDTO] = Field(default_factory=list)
    user:Link[User]
    created_at:datetime

    class Settings:
        name = "carts"