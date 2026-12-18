from fastapi import APIRouter,status,Depends
from src.controller import order as controller
from src.model.user import User
from beanie import PydanticObjectId
from src.util.user_authentication import authenticate_user,is_seller
from src.dto.order import OrderDTO

router = APIRouter(prefix='/api')


@router.get("/order/all_orders",status_code=status.HTTP_200_OK)
async def get_all_orders(user:User = Depends(authenticate_user)):
    return await controller.get_all_orders(user)

@router.get("/order/{id}",status_code=status.HTTP_200_OK)
async def get_order_by_id(id:PydanticObjectId,user:User =Depends(authenticate_user)):
    return await controller.get_order_by_id(id,user)

@router.post("/order/create",status_code=status.HTTP_201_CREATED)
async def create_order(order_data:OrderDTO,user:User = Depends(authenticate_user)):
    return await controller.create_order(order_data,user)

@router.get("/order/update",status_code=status.HTTP_200_OK)
async def update_order_status(id:PydanticObjectId,status:str,seller:User = Depends(is_seller)):
    return await controller.update_order_status(id,status,seller)