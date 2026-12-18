from beanie import Document,Link
from src.model.user import User
from datetime import datetime

class Address(Document):
    
    houseNo: int
    streetName: str
    area: str
    state: str
    pin: int
    user: Link[User]
    createdAt:datetime

    class Settings:
        name = 'addresses'