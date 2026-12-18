from fastapi import APIRouter,status,Response,Depends
from src.controller import user as controller
from src.dto.user import UserDTO, UserLoginDTO,SignupResponseDTO,LoginResponseDTO,LogoutResponseDTO,UserResponseDTO,CurrentUserResponseDTO
from src.model.user import User
from src.util.user_authentication import authenticate_user


router = APIRouter(prefix='/api')

@router.post("/user/signup",response_model=SignupResponseDTO,status_code=status.HTTP_201_CREATED)
async def user_signup(user_data:UserDTO):
    return await controller.user_signup(user_data)

@router.post("/user/login",response_model=LoginResponseDTO,status_code=status.HTTP_200_OK)
async def user_login(response:Response,user_data:UserLoginDTO):
    return await controller.user_login(response,user_data)

@router.post("/user/logout",response_model=LogoutResponseDTO,status_code=status.HTTP_200_OK)
async def user_logout(response:Response):
    return await controller.logout_user(response)


@router.get("/user/my_profile",response_model=CurrentUserResponseDTO,status_code=status.HTTP_200_OK)
async def get_current_user(user: User = Depends(authenticate_user)):
    return await controller.get_current_user(user)