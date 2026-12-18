from fastapi import APIRouter,status,Depends
from src.model.user import User
from src.controller import cart as controller
from src.util.user_authentication import authenticate_user
from src.dto.cart import CartInputDTO,UpdateCartDTO
from beanie import PydanticObjectId

router = APIRouter(prefix='/api')
@router.get("/cart/my_cart",status_code=status.HTTP_200_OK)
async def get_my_cart(user:User =Depends(authenticate_user)):
    return await controller.get_my_cart(user)

@router.post("/cart/create_cart",status_code=status.HTTP_201_CREATED)
async def create_cart(cart_data:CartInputDTO,user:User=Depends(authenticate_user)):
    return await controller.create_cart(cart_data,user)

@router.put("/cart/update/{id}",status_code=status.HTTP_200_OK)
async def update_cart(id:PydanticObjectId,updation_data:UpdateCartDTO,user:User = Depends(authenticate_user)):
    return await controller.update_cart(id,updation_data,user)

@router.delete("/cart/delete/{id}",status_code=status.HTTP_200_OK)
async def delete_product_from_cart(id:PydanticObjectId,user:User = Depends(authenticate_user)):
    return await controller.delete_product_from_cart(id,user)