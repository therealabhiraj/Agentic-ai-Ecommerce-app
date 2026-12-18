from fastapi import HTTPException
from src.dto.product import ProductDTO,ProductFeatureDTO
from src.model.product import Product,ProductFeature
from beanie import PydanticObjectId
from datetime import datetime,timezone
from src.dto.product import ProductResponseDTOStructure,AllProductResponseDTO
import asyncio
from src.model.user import User
from rapidfuzz import fuzz,process
from rapidfuzz.utils import default_process


async def get_all_products(page:int,size:int):
    try:
        skip_count = (page-1)*size
        total_count = await Product.find_all().count()
        all_products = await Product.find_all(fetch_links = True).skip(skip_count).limit(size).to_list()
        await asyncio.gather(*(p.fetch_link(Product.feature) for p in all_products))

        if len(all_products) <= 0:
            raise HTTPException(404,detail='No Product found ')

        
        
        return {
            "success": "true",
            "message": "Found Products..", 
            "total": total_count,
            "page": page,
            "size": size,
            "data": all_products
        }
    except HTTPException as e:
        raise e
    # except Exception:
    #     raise HTTPException(500,detail='Invalid Server Error')


async def get_product_by_id(id:PydanticObjectId):
    try:
        found_product = await Product.get(id,fetch_links=True)

        if not found_product:
            raise HTTPException(404, detail='No product found with such id: {id}')

        return {'success':'true','message':"Product found..", "data":found_product}
    except HTTPException as e:
        raise e 
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')


async def get_searched_products(q:str):
    try:
        all_products = await Product.find_all(fetch_links =True).to_list()

        if len(all_products) <= 0:
            raise HTTPException(404,detail='No Product found ')

        choices = [p.name for p in all_products]

        matches = process.extract(
            q,choices,scorer = fuzz.WRatio,limit = 8,score_cutoff = 50.0,processor=default_process
        )

        # matches will return match_title, score, index

        results = []
        for match_title,score,index in matches:
            product = all_products[index]

            results.append({
                "_id": str(product.id),
                "name": product.name,
                "image":product.feature.mainImage,
                "finalPrice":product.feature.finalPrice,
                "search_score": round(score, 2),

            })
            

        return {
                    "success": "true",
                    "message": "Found Products..", 
                    "data": results
                }

    except HTTPException as e:
        raise e 
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')


async def upload_product(product_data:ProductDTO,seller:User):
    try:
        data = product_data.model_dump()

        feature_data = data['feature']

        product_feature = ProductFeature(
            initialPrice = feature_data['initialPrice'],
            finalPrice = feature_data['finalPrice'],
            discountPrcentage = feature_data['discountPrcentage'],
            color = feature_data['color'],
            size = feature_data['size'],
            brand = feature_data['brand'],
            mainImage = feature_data['mainImage'],
            images = feature_data['images'],
            categories = feature_data['categories'],
            description = feature_data['description'],
            createdAt = feature_data['createdAt']
            )

        await product_feature.insert()

        new_product = Product(name=data['name'],feature=product_feature,productOwner=seller,createdAt=datetime.now(timezone.utc))

        await new_product.insert()

        return {"success":"true","message":"Product uploaded successfully", 'data':new_product}
    except HTTPException as e :
        raise e
    except Exception:
        raise HTTPException(500, detail='Internal Server Error')

async def update_product(
    id: PydanticObjectId,
    product_updated_data: ProductDTO,
    seller:User
):
    try:
        product = await Product.find_One(Product.id == id,Product.productOwner == seller.id ,fetch_links=True)

        if not product:
            raise HTTPException(404,detail=f"No product found with id: {id}")

        updated_data = product_updated_data.model_dump(
            exclude_unset=True
        )

        if "name" in updated_data:
            product.name = updated_data["name"]

        if "createdAt" in updated_data:
            product.createdAt = updated_data["createdAt"]

        if "feature" in updated_data:
            feature_data = updated_data["feature"]
            feature = product.feature

            for field, value in feature_data.items():
                setattr(feature, field, value)

            await feature.save()

        await product.save()

        return {"success": "true","message": "Product updated successfully","data": product}

    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail="Internal Server Error")
    
async def delete_product(id:PydanticObjectId,seller:User):
    try:
        product_to_be_deleted = await Product.find_one(Product.id == id,Product.productOwner == seller.id,fetch_links=True)
    
        if not product_to_be_deleted:
            raise HTTPException(404, detail='No product found with such id: {id}')


        await product_to_be_deleted.delete()

        return {"success":"true","message":"Product deleted successfully", 'data':None}
    except HTTPException as e :
        raise e
    except Exception:
        raise HTTPException(500, detail='Internal Server Error')
