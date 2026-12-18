from pydantic import BaseModel,Field,ConfigDict
from datetime import datetime, timezone
from beanie import PydanticObjectId

class ProductFeatureDTO(BaseModel):
    # CRUCIAL: Allows Pydantic to read directly from the ProductFeature document
    model_config = ConfigDict(from_attributes=True) 

    initialPrice:float
    finalPrice:float
    discountPrcentage: float = Field(gt=0, lt=100)
    color: str
    size:str | list[str]
    brand: str
    mainImage: str | list[str] | None = None
    images:list[str] | None = None
    categories:list[str] 
    description: str
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    


class ProductFeatureResponseDTO(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True
    )
    id: PydanticObjectId = Field(..., alias="_id")
    initialPrice: float
    finalPrice: float
    discountPrcentage: float
    color: str
    size: str | list[str]
    brand: str
    mainImage: str | list[str] | None = None
    images: list[str] | None = None
    categories: list[str]
    description: str
    
