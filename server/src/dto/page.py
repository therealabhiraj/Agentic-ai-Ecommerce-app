from pydantic import BaseModel
from typing import List,Generic,TypeVar

T  = TypeVar('T')

class Page(BaseModel,Generic[T]):
    success:str
    message:str
    total:int
    page:int
    size:int
    data:List[T]
