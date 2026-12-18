from fastapi import status,APIRouter,Query,Depends
from src.controller import product as controller
from beanie import PydanticObjectId
from src.dto.product import ProductDTO,ProductResponseDTO,AllProductResponseDTO,DeletedProductResonseDTO,CreatedProductResponseDTO
from src.dto.page import Page
from src.util.user_authentication import authenticate_user,is_seller
from src.model.user import User


router = APIRouter(prefix="/api")

# @router.get("/product/all_product",response_model=AllProductResponseDTO,status_code=status.HTTP_200_OK)
@router.get("/product/all_product",response_model=AllProductResponseDTO,status_code=status.HTTP_200_OK)
async def get_all_product(page:int =Query(1,ge=1,description='Page Number'),size:int =Query(10,ge=1,description='Items per page') ):
    return await controller.get_all_products(page,size)

@router.get("/product/searchedProduct",status_code=status.HTTP_200_OK)
async def get_searched_products(q:str = Query(...,min_length=1)):
    return await controller.get_searched_products(q)

# @router.get("/product/{id}",response_model=ProductResponseDTO,status_code=status.HTTP_200_OK)
@router.get("/product/{id}",status_code=status.HTTP_200_OK)
async def get_product_by_id(id:PydanticObjectId):
    return await controller.get_product_by_id(id)



@router.post("/product/upload",response_model=CreatedProductResponseDTO,status_code=status.HTTP_201_CREATED)
async def upload_product(product_data:ProductDTO,seller:User =Depends(is_seller) ):
    return await controller.upload_product(product_data,seller)

@router.put("/product/update/{id}",response_model=ProductResponseDTO,status_code=status.HTTP_201_CREATED)
async def update_product(id:PydanticObjectId,product_updated_data:ProductDTO,seller:User =Depends(is_seller)):
    return await controller.update_product(id,product_updated_data)

@router.delete("/product/delete/{id}",status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(id:PydanticObjectId,seller:User =Depends(is_seller)):
    return await controller.delete_product(id)