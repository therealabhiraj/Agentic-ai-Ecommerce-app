from beanie import Document,Link
from datetime import datetime,timezone
from src.model.product_feature import ProductFeature
from src.model.user import User

class Product(Document):
    
    name: str
    feature: Link[ProductFeature]
    productOwner:Link[User] 
    createdAt: datetime 

    class Settings:
        name = 'products'

