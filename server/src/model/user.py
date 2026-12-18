from beanie import Document
from typing import Optional
from pydantic import EmailStr,Field
from datetime import datetime

class User(Document):
    name:str
    email:EmailStr
    password:str
    role:str
    mobile_no: str = Field(alias="mobileNo")
    created_at: datetime = Field(alias="createdAt")
    class Settings:
        name = "users"
