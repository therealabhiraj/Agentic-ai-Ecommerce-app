from pydantic import BaseModel,EmailStr,Field,ConfigDict
from datetime import datetime,timezone
from typing import Optional

class UserDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True) 
    name:str
    email:EmailStr
    password:str
    role:str
    mobile_no:Optional[str] = None
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserResponseDTO(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    email: EmailStr
    role: str
    mobile_no: Optional[str] = None
    
    

class UserLoginDTO(BaseModel):
    email:EmailStr
    password:str


class SignupResponseDTOStructure(BaseModel):
    email:EmailStr
    name:str

class SignupResponseDTO(BaseModel):
    success:str
    message:str
    data:SignupResponseDTOStructure


class LoginResponseDTO(BaseModel):
    success:str
    message:str
    data:str


class LogoutResponseDTO(BaseModel):
    success:str
    message:str

class CurrentUserResponseDTO(BaseModel):
    success: str
    message: str
    data: UserResponseDTO