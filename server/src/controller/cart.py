from fastapi import HTTPException
from src.model.cart import Cart
from src.model.user import User
from src.dto.cart import CartInputDTO,CartEmbeddDTO,UpdateCartDTO
from src.model.product import Product
from datetime import datetime,timezone
from beanie import PydanticObjectId


async def get_cart_items(cart: Cart):
    items = []

    for item in cart.items:
        product = await Product.get(item.product, fetch_links=True)

        if not product:
            continue

        items.append({
            "product": product,
            "quantity": item.quantity,
            "total_price": item.total_price,
        })

    return items

async def get_my_cart(user:User):
    try:
        found_cart = await Cart.find_one({
            "user.$id": user.id
        })

        if not found_cart:
            raise HTTPException(404,detail='No cart found')

        items = await get_cart_items(found_cart)

        total_amount = sum(item["total_price"] for item in items)


        return {
        "success": "true",
        "message": "Cart found",
        "data": {
            "items": items,
            "total_amount": total_amount,
        },
    }
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')


async def create_cart(cart_data:CartInputDTO,user:User):
    try:
        response_items = []
        
        if not cart_data.items:
            raise HTTPException(400,detail="No product in cart")
        
        cart = await Cart.find_one(Cart.user == user,fetch_links=True)

        if not cart:
            cart = Cart(
                items = [],
                user  = user,
                created_at = datetime.now(timezone.utc)
            )

        for item in cart_data.items:
            product = await Product.get(item.product_id,fetch_links=True)

            if not product:
                raise HTTPException(404, detail="Product not found")


            existing_cart_items = next((cart_product for cart_product in cart.items if cart_product.product ==  product.id),None)

            finalPrice =  product.feature.finalPrice

            if existing_cart_items:
                existing_cart_items.quantity += item.quantity
                existing_cart_items.total_price = (
                    finalPrice * existing_cart_items.quantity
                )

                response_quantity = existing_cart_items.quantity
                response_total_price = existing_cart_items.total_price
            else:
                new_item = CartEmbeddDTO(
                    product=product.id,
                    quantity=item.quantity,
                    total_price=finalPrice * item.quantity,
                )

                cart.items.append(new_item)

                response_quantity = item.quantity
                response_total_price = finalPrice * item.quantity

            response_items.append({
                "product": product,
                "quantity": response_quantity,
                "total_price": response_total_price,
            })

            total_cart_amount = sum(
                cart_item.total_price for cart_item in cart.items
            )

        await cart.save()

        return {
            "success": True,
            "message": "Cart created",
            "data": {"items":response_items,"total_cart_amount":total_cart_amount}
            }
        

    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Internal Server Error')

async def update_cart(
    id: PydanticObjectId,
    updation_data: UpdateCartDTO,
    user: User
):
    try:
        cart = await Cart.find_one({'user.$id' : user.id})

        if not cart:
            raise HTTPException(404, detail="No cart found")

        cart_item = next(
            (item for item in cart.items if item.product == id),
            None
        )

        if not cart_item:
            raise HTTPException(
                404,
                detail="Product is not in cart"
            )

        if updation_data.quantity == 0:
            cart.items.remove(cart_item)
        else:
            product = await Product.get(id, fetch_links=True)

            if not product:
                raise HTTPException(
                    404,
                    detail="Product not found"
                )

            cart_item.quantity = updation_data.quantity
            cart_item.total_price = (
                product.feature.finalPrice *
                updation_data.quantity
            )

        await cart.save()

        items = await get_cart_items(cart)
        total_amount = sum(item["total_price"] for item in items)

        return {
            "success": True,
            "message": "Cart updated",
            "data": {
                "items": items,
                "total_amount": total_amount,
            },
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            500,
            detail="Internal Server Error"
        )

async def delete_product_from_cart(
    id: PydanticObjectId,
    user: User
):
    try:
        cart = await Cart.find_one(Cart.user == user)

        if not cart:
            raise HTTPException(404, detail="No cart found")

        cart_item = next(
            (item for item in cart.items if item.product == id),
            None
        )

        if not cart_item:
            raise HTTPException(
                404,
                detail="Product is not in cart"
            )

        cart.items.remove(cart_item)
        await cart.save()

        items = await get_cart_items(cart)
        total_amount = sum(item["total_price"] for item in items)

        return {
            "success": True,
            "message": "Product removed from cart",
            "data": {
                "items": items,
                "total_amount": total_amount,
            },
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            500,
            detail="Internal Server Error"
        )