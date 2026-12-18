from fastapi import Request,HTTPException
from src.model.user import User
import jwt
from jwt import ExpiredSignatureError,InvalidTokenError
from src.util.settings import settings
from beanie import PydanticObjectId

def get_payload(req:Request):
    token = req.cookies.get("token")

    if not token:
        raise HTTPException(status_code=401, detail="Authentication token missing")
        
    payload = jwt.decode(token,settings.SECRET_KEY,settings.ALGORITHM)

    return payload


async def authenticate_user(req:Request):
    try:
        payload = get_payload(req)

        user_id = payload.get("_id")

        if not user_id or user_id is None:
            raise HTTPException(401,detail="Uauthorized User...")

        user = await User.get(PydanticObjectId(user_id))

        if not user or user is None:
            raise HTTPException(401,detail='Invalid Credentials')

        return user
    except ExpiredSignatureError:
        raise HTTPException(401,detail='Sessions expired, Please log in again...')
    except InvalidTokenError:
        raise HTTPException(401,detail='Unauthorized User')
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')

async def is_admin(req:Request):
    try:
        payload = get_payload(req)
        user_id = payload.get("_id")

        if not user_id or user_id is None:
            raise HTTPException(401, detail="Unauthorized user..")

        user = await User.get(PydanticObjectId(user_id))

        if not user or user is None:
            raise HTTPException(401,detail='Unauthorized user')

        if user.role != 'admin':
            raise HTTPException(401, detail='You are not authorized to access this endpoint..')

        return user

    except ExpiredSignatureError:
        raise HTTPException(401,detail='Sessions expired, Please log in again...')
    except InvalidTokenError:
        raise HTTPException(401,detail='Unauthorized User')
    except HTTPException as e:
            raise e
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')


async def is_seller(req:Request):
    try:
        payload = get_payload(req)

        user_id = payload.get("_id")

        if user_id is None or not user_id:
            raise HTTPException(401,detail='Invalid credentials')

        user = await User.get(PydanticObjectId(user_id))

        if not user or user is None:
            raise HTTPException(401,detail='Unauthorized user')

        if user.role != 'seller':
            raise HTTPException(401, detail='You are not authorized to access this endpoint..')

        return user
    except ExpiredSignatureError:
        raise HTTPException(401,detail='Sessions expired, Please log in again...')
    except InvalidTokenError:
        raise HTTPException(401,detail='Unauthorized User')
    except HTTPException as e:
            raise e
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')