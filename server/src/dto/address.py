from pydantic import BaseModel,Field
from datetime import datetime,timezone
from src.dto.user import UserDTO

class AddressDTO(BaseModel):
    houseNo: int
    streetName: str
    area: str
    state: str
    pin: int
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    