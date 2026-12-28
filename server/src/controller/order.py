import stripe
from fastapi import HTTPException
from beanie import PydanticObjectId
from datetime import datetime,timezone
from src.model.order import Order
from src.model.user import User
from src.dto.order import OrderDTO,OrderEmbedDTO,SingleProductOrderDTO
from src.model.address import Address
from src.model.cart import Cart
from src.model.product import Product
from src.model.product_for_ai import ProductForAI
from src.util.settings import settings

stripe.api_key = settings.STRIPE_SECRET_KEY



async def get_product_from_order(order:Order):
    try:
        items =[]
        for item in order.items:
            product = await Product.find_one(item.product,fetch_links =True)

            if not product:
                continue

            items.append({
                "product":product,
                "quantity":item.quantity,
                "total_price":item.total_price
            })

        return items
    except HTTPException as e:
            raise e



async def get_all_orders(user:User):
    try:
        orders = await Order.find_all(Order.user == user.id).to_list()

        if len(orders) <= 0:
            raise HTTPException(404,detail='No ordesr yet.., Please Order something')
        
        items = await get_product_from_order(orders)

        total_amount = sum(item["total_price"] for item in items)
        return {"success":"true","message":"All orders..","data":{"data":orders, "total_amount":total_amount}}
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error')

async def get_order_by_id(id:PydanticObjectId,user:User):
    try:
        order =  await Order.find(Order.id == id , Order.user == user.id)

        if not order:
            raise HTTPException(404,detail="No order with such order_id: {id}")

        return {"success":"true","message":"Found order..", "data":order}
    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error')    


async def create_order(order_data:OrderDTO,user:User):
    # try:
        address_id = PydanticObjectId(
            order_data.shipping_address_id
        )

        address = await Address.find_one({
            "_id": address_id,
            "user.$id": user.id
        })

        if not address:
            raise HTTPException(404,detail="No address found, please create an address")

        cart = await Cart.find_one({"user.$id": user.id})

        if not cart or not cart.items:
            raise HTTPException(404,detail='Please add some products to cart')

        order_items = [
            OrderEmbedDTO(product = cart_item.product,quantity=cart_item.quantity,total_price=cart_item.total_price)
            for cart_item in cart.items
        ]

        total_amount = sum(item.total_price for item in order_items)

        new_order = Order(
            items=order_items,
            totalAmount=total_amount,
            orderStatus="Pending",
            user = user,
            shippingAddress=address,
            created_at=datetime.now(timezone.utc)
        )

        await new_order.insert()

        line_items = [
            {
            "price_data":{
                "currency":"inr",
                "product_data":{
                    "name": f"Product: {item.product}",
                },
                "unit_amount":round((item.total_price/item.quantity)*100),
            },
            "quantity":item.quantity
        }
        for item in order_items
        ]

        session = await stripe.checkout.Session.create_async(
            allowed_payment_method_types=["card", "upi","amazon_pay"],
            line_items=line_items,
            mode="payment",
            success_url=(
                f"{settings.FRONTEND_URL.rstrip('/')}/checkout/success"
                "?session_id={CHECKOUT_SESSION_ID}"
            ),
            cancel_url=f"{settings.FRONTEND_URL.rstrip('/')}/checkout/cancel",
            metadata={
                "order_id": str(new_order.id),
                "user_id": str(user.id),
            },
        )

        new_order.stripe_session_id = session.id
        await new_order.save()

        
        # return {"success":"true","message":"Your order has been placed...", "data":new_order}

        return {
            "success": True,
            "message": "Checkout session created. Complete payment to place your order.",
            "data": {
                "order_id": str(new_order.id),
                "checkout_url": session.url,
                "payment_status": "pending",
                "order": new_order,
            },
        }

    # except HTTPException as e:
    #     raise e
    # except Exception:
    #     raise HTTPException(500,detail='Invalid Server Error')

# async def create_single_product_order(order_data:SingleProductOrderDTO, user:User):
#     try:
#         if len(order_data.items) != 1:
#             raise HTTPException(
#                 status_code=400,
#                 detail="Order exactly one product at a time",
#             )


#         order_items = []
#         address_id = PydanticObjectId(
#             order_data.shipping_address_id
#         )

#         address = await Address.find_one({"_id": address_id, "user.$id": user.id})

#         if not address:
#             raise HTTPException(404,detail="No address found, please create an address")

#         for item in order_data.items:
#             product = await Product.get(item.product_id, fetch_links=True)

#             if not product:
#                 raise HTTPException(404, detail="Product not found")

#             final_price = product.feature.finalPrice

#             order_items.append(
#                 OrderEmbedDTO(
#                     product=product.id,
#                     quantity=item.quantity,
#                     total_price=final_price * item.quantity,
#                 )
#             )

#         total_amount = sum(item.total_price for item in order_items)

#         new_order =  Order(
#             items=order_items,
#             totalAmount=total_amount,
#             orderStatus="Pending",
#             user = user,
#             shippingAddress=address,
#             created_at=datetime.now(timezone.utc)
#         )

#         await new_order.insert()

#         product_for_card = await ProductForAI.get(order_data.items[0].product_id)

#         # return {"success": "true", "message": "Your order has been placed...", "data": new_order}

#         return {
#             "success": True,
#             "message": "Your order has been placed successfully.",
#             "action": "order_placed",
#             "data": {
#                 "order_id": str(new_order.id),
#                 "status": new_order.orderStatus,
#                 "product": {
#                     "id": str(product.id),
#                     "name": product_for_card.name if product_for_card else "Ordered product",
#                     "main_image": (
#                         product_for_card.main_image if product_for_card else None
#                     ),
#                     "price": float(product.feature.finalPrice),
#                     "quantity": order_data.items[0].quantity,
#                 },
#             },
#         }    
#     except HTTPException as e:
#             raise e
#     except Exception:
#         raise HTTPException(500,detail='Invalid Server Error')



async def create_single_product_order(
    order_data: SingleProductOrderDTO,
    user: User,
):
    new_order = None

    try:
        if len(order_data.items) != 1:
            raise HTTPException(
                status_code=400,
                detail="Order exactly one product at a time",
            )

        address_id = PydanticObjectId(order_data.shipping_address_id)
        address = await Address.find_one(
            {"_id": address_id, "user.$id": user.id}
        )
        if not address:
            raise HTTPException(
                status_code=404,
                detail="No address found, please create an address",
            )

        item = order_data.items[0]
        product = await Product.get(item.product_id, fetch_links=True)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        final_price = product.feature.finalPrice
        order_items = [
            OrderEmbedDTO(
                product=product.id,
                quantity=item.quantity,
                total_price=final_price * item.quantity,
            )
        ]

        new_order = Order(
            items=order_items,
            totalAmount=sum(order.total_price for order in order_items),
            orderStatus="Pending",
            payment_status="pending",
            user=user,
            shippingAddress=address,
            created_at=datetime.now(timezone.utc),
        )
        await new_order.insert()

        product_for_card = await ProductForAI.get(item.product_id)
        product_name = (
            product_for_card.name if product_for_card else "Ordered product"
        )
        product_image = product_for_card.main_image if product_for_card else None

        product_data = {"name": product_name}
        if product_image:
            product_data["images"] = [product_image]

        session = await stripe.checkout.Session.create_async(
            allowed_payment_method_types=["card"],
            line_items=[
                {
                    "price_data": {
                        "currency": "inr",
                        "product_data": product_data,
                        "unit_amount": round(float(final_price) * 100),
                    },
                    "quantity": item.quantity,
                }
            ],
            mode="payment",
            success_url=(
                f"{settings.FRONTEND_URL.rstrip('/')}/checkout/success"
                "?session_id={CHECKOUT_SESSION_ID}"
            ),
            cancel_url=f"{settings.FRONTEND_URL.rstrip('/')}/checkout/cancel",
            metadata={
                "order_id": str(new_order.id),
                "user_id": str(user.id),
            },
        )

        new_order.stripe_session_id = session.id
        await new_order.save()

        return {
            "success": True,
            "message": "Order created. Complete payment using the checkout link.",
            "data": {
                "action": "payment_required",
                "checkout_url": session.url,
                "order_id": str(new_order.id),
                "status": new_order.orderStatus,
                "payment_status": new_order.payment_status,
                "product": {
                    "id": str(product.id),
                    "name": product_name,
                    "main_image": product_image,
                    "price": float(final_price),
                    "quantity": item.quantity,
                },
                "total_price": float(new_order.totalAmount),
            },
        }

    except HTTPException:
        raise
    except stripe.error.StripeError as e:
        if new_order:
            new_order.payment_status = "failed"
            new_order.orderStatus = "Failed"
            await new_order.save()
        raise HTTPException(
            status_code=400,
            detail=f"Stripe error: {e.user_message or str(e)}",
        )
    except Exception:
        raise HTTPException(status_code=500, detail="Internal Server Error")


async def update_order_status(id:PydanticObjectId,status:str, seller:User):
    try:
        
        order = await Order.find_one(Order.id == id,Order.user == seller.id)

        if not order:
            raise HTTPException(404,detail="No order with such order_id: {id}")

        order.orderStatus = status

        await order.save()

        return {"success":"true","message":"Order status updated sucessfully..", "data":order.orderStatus}

    except HTTPException as e:
        raise e
    except Exception:
        raise HTTPException(500,detail='Invalid Server Error')