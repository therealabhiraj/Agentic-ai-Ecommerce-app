from fastapi import HTTPException,Response
from src.model.user import User
from src.dto.user import UserDTO,UserLoginDTO
from datetime import datetime,timezone,timedelta
import jwt
from pwdlib import PasswordHash
from src.util.settings import settings

password_hash = PasswordHash.recommended()

def get_password_hash(plain_password):
    return password_hash.hash(plain_password)

def get_verified_password(plain_password,hashed_password):
    return password_hash.verify(plain_password,hashed_password)


async def user_signup(user_data:UserDTO):
    try:
        data = user_data.model_dump()

        if not data['name'] or data['name'].strip() == "":
            raise HTTPException(400,detail='Bad Request Name is required...')

        
        if not data['email'] or data['email'].strip() == "":
            raise HTTPException(400,detail='Bad Request Name is required...')

        
        if not data['password'] or data['password'].strip() == "":
            raise HTTPException(400,detail='Bad Request Name is required...')

        
        if not data['role'] or data['role'].strip() == "":
            raise HTTPException(400,detail='Bad Request Name is required...')

        hashed_password = get_password_hash(data['password'])

        new_user = User(name = data['name'],email = data['email'],password=hashed_password,role = data['role'],mobile_no = data['mobile_no'],created_at = datetime.now(timezone.utc))

        await new_user.insert()

        return {'success':"true",'message':'User created successfully', 'data':new_user}

    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')


async def user_login(response:Response,user_data:UserLoginDTO):
    try:
        data = user_data.model_dump()

        if not data['email'] or data['email'].strip() == "":
                    raise HTTPException(400,detail='Bad Request Name is required...')
        
                
        if not data['password'] or data['password'].strip() == "":
            raise HTTPException(400,detail='Bad Request Name is required...')

        user = await User.find_one(User.email == data['email'])

        if not user:
            raise HTTPException(401, detail='Invalid Credentials')

        verified_password = get_verified_password(data['password'],user.password)

        if not verified_password:
            raise HTTPException(401,detail='Invalid Credentials...')

        exp_time = datetime.now(timezone.utc) + timedelta(minutes=settings.EXP_TIME)

        payload = {
            '_id' : str(user.id),
            'name' : user.name,
            'email' : user.email,
            'role' : user.role,
            'mobile_no' : user.mobile_no,
            'exp' : exp_time
        }

        token = jwt.encode(payload, settings.SECRET_KEY,settings.ALGORITHM)

        response.set_cookie(
            key='token',
            value=token,
            httponly=True,
            max_age= 86400,
            samesite='lax'
        )

        return {'success':'true','message':'Logged in sucessfully', 'data':token}


    except HTTPException as e:
        raise e
    # except Exception:
    #     raise HTTPException(500, detail='Internal Server Error')
        

async def logout_user(response:Response):
    try:
        response.delete_cookie(
            key='token',
            httponly=True,
            samesite='lax'
        )

        return {"success":"true","message":"User logged out successfully.."}
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500, detail='Internal Server Error')

async def get_current_user(user:User):
    try:
        user = await User.find_one(User.id == user.id)

        if not user:
            raise HTTPException(401, detail="Unauthorized user, please log in again ")

        return {"success":"true","message":"logged in user","data":user}
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500, detail='Internal Server Error')