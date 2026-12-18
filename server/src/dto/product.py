from pydantic import BaseModel,Field,ConfigDict,field_validator
from datetime import datetime,timezone
from src.dto.product_feature import ProductFeatureDTO,ProductFeatureResponseDTO
from src.dto.user import UserDTO,UserResponseDTO
from beanie import PydanticObjectId,Link
from typing import Optional,List,Any



class ProductDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True) 
    name: str
    feature: ProductFeatureDTO
    productOwner:UserDTO |None = None
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductResponseDTOStructureForCreation(BaseModel):
    name:str

class ProductResponseDTOStructure(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True
    )
    id: PydanticObjectId = Field(..., alias="_id")
    name: str
    feature: Optional[ProductFeatureResponseDTO] = None

class AllProductResponseDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    success: str
    message: str
    total: int  # Pagination metadata included inline
    page: int
    size: int
    data: List[ProductResponseDTOStructure]

class AllSearchedProductResponseDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    success: str
    message: str
    data: List[ProductResponseDTOStructure]


class ProductResponseDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    success: str
    message: str
    data: ProductResponseDTOStructure


class CreatedProductResponseDTO(BaseModel):
    success:str
    message:str
    data:ProductResponseDTOStructureForCreation

class AllProductResponseDTO(BaseModel):
    success:str
    message:str
    data:list[ProductResponseDTOStructure]


class DeletedProductResonseDTO(BaseModel):
    success:str
    message:str
    data:None


