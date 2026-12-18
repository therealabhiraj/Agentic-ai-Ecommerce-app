from beanie import Document
from datetime import datetime,timezone

class ProductFeature(Document):
    
    initialPrice:float
    finalPrice:float
    discountPrcentage: float
    color: str
    size:str | list[str]
    brand: str
    mainImage: str | list[str]
    images:list[str]
    categories:list[str]
    description: str
    createdAt: datetime 

    class Settings:
        name  ='productfeatures'
    
