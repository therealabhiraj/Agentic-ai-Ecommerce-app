from beanie import PydanticObjectId
from fastapi import APIRouter,Depends,status
from src.controller import address as controller
from src.model.user import User
from src.util.user_authentication import authenticate_user
from src.dto.address import AddressDTO

router = APIRouter(prefix='/api')

@router.get("/address/all_address",status_code = status.HTTP_200_OK)
async def get_all_address():
    return await controller.get_all_address()

@router.get("/address/my_address",status_code = status.HTTP_200_OK)
async def get_address_by_user(user:User = Depends(authenticate_user)):
    return await controller.get_address_by_user(user)

@router.post("/address/create",status_code = status.HTTP_201_CREATED)
async def add_address(address_data:AddressDTO, user:User = Depends(authenticate_user)):
    return await controller.add_address(address_data,user)

@router.put("/address/update/{id}",status_code = status.HTTP_200_OK)
async def update_address(id:PydanticObjectId,address_updation_data:AddressDTO,user:User=Depends(authenticate_user)):
    return await controller.update_address(id,address_updation_data,user)

@router.delete("/address/delete/{id}",status_code = status.HTTP_204_NO_CONTENT)
async def delete_address(id:PydanticObjectId,user:User = Depends(authenticate_user)):
    return await controller.delete_address(id,user)