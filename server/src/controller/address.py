from fastapi import HTTPException
from beanie import PydanticObjectId
from src.model.address import Address
from src.model.user import User
from src.dto.address import AddressDTO
from datetime import datetime

async def get_all_address():
    try:
        all_addresses = await Address.find_all().to_list()

        if len(all_addresses) <= 0:
            raise HTTPException(404,detail ='No address found')

        return {"success":"true", "message":"All found Addresses", "data":all_addresses}
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error')

async def get_address_by_user(user:User):
    try:
        found_addresses = await Address.find({"user.$id": user.id}).to_list()

        if len(found_addresses) <= 0:
            raise HTTPException(404,detail='No address found ,Please create an address')

        return {"success":"true", "message":"All found Addresses", "data":found_addresses}
        
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error')

async def add_address(address_data:AddressDTO,user:User):
    try:
        data = address_data.model_dump()

        new_address = Address(
            houseNo = data['houseNo'],
            streetName = data['streetName'],
            area = data['area'],
            state = data['state'],
            pin = data['pin'],
            user = user.id,
            createdAt = datetime.now()
        )

        await new_address.insert()

        return {"success":"true", "message":"Address added successfully", "data":new_address}
    
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error')

async def update_address(id:PydanticObjectId,address_updation_data:AddressDTO,user:User):
    try:
        address_to_be_updated = await Address.get(id)

        if not address_to_be_updated:
            raise HTTPException(404,detail='No address found with such id: {id}')

        if Address.user != user.id or user.role != 'admin':
            raise HTTPException(401,detail='You are not authorized to update the address')

        updated_data = address_updation_data.model_dump(exclude_unset=True)

        for field,value in updated_data.items():
            setattr(address_to_be_updated,field,value)

        await address_to_be_updated.save()

        return {"success":"true", "message":"Address added successfully", "data":address_to_be_updated}
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error') 

async def delete_address(id:PydanticObjectId,user:User):
    try:
        address_to_be_deleted = await Address.get(id)

        if not address_to_be_deleted:
            raise HTTPException(404,detail='No address found with such id: {id}')

        if Address.user != user.id or user.role != 'admin':
            raise HTTPException(401,detail='You are not authorized to delete the address')

        await address_to_be_deleted.delete()

        return {"success":"true", "message":"Address added successfully", "data":address_to_be_deleted}
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error')    