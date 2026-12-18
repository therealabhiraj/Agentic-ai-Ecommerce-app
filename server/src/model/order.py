from beanie import Document,Link,Indexed
from src.dto.order import OrderEmbedDTO
from src.model.user import User
from src.model.address import Address
from datetime import datetime
from typing import Annotated, Optional
from pymongo import ASCENDING, IndexModel

class Order(Document):
    items: list[OrderEmbedDTO]
    totalAmount:float
    orderStatus: str
    user: Link[User]
    shippingAddress: Link[Address]
    payment_status: str = "pending"  # pending, paid, failed, canceled
    stripe_session_id: str | None = None
    stripe_payment_intent_id: Optional[str] = None
    created_at:datetime 

    class Settings:
        name = "orders"
        indexes = [
            IndexModel(
                [("stripe_session_id", ASCENDING)],
                unique=True,
                partialFilterExpression={
                    "stripe_session_id": {"$type": "string"}
                },
            ),
        ]
