import stripe
from fastapi import Request, Header, HTTPException
from beanie import PydanticObjectId
from src.model.order import Order
from src.model.cart import Cart
from src.util.settings import settings
import logging

logger = logging.getLogger(__name__)

stripe.api_key = settings.STRIPE_SECRET_KEY
WEBHOOK_SECRET = settings.STRIPE_WEBHOOK_SECRET


def _parse_object_id(value: str | None) -> PydanticObjectId | None:
    if not value:
        return None
    try:
        return PydanticObjectId(value)
    except Exception:
        return None


async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None, alias="stripe-signature"),
):
    try:
        # 1. Read the raw request body
        payload = await request.body()

        if not stripe_signature:
            raise HTTPException(status_code=400, detail="Missing Stripe signature header")

        # 2. Verify Stripe signature
        try:
            event = stripe.Webhook.construct_event(
                payload=payload,
                sig_header=stripe_signature,
                secret=WEBHOOK_SECRET,
            ).to_dict()
            event_type = event["type"]
            event_id = event.get("id", "unknown")
            logger.info("Stripe webhook received: id=%s type=%s", event_id, event_type)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid payload")
        except stripe.error.SignatureVerificationError:
            raise HTTPException(status_code=400, detail="Invalid signature")

        event_type = event["type"]
        session = event["data"]["object"]
        metadata = session.get("metadata") or {}
        order_object_id = _parse_object_id(metadata.get("order_id"))
        user_object_id = _parse_object_id(metadata.get("user_id"))

        # 3. Payment succeeded -> Confirm order and clear user's cart
        if event_type in {
            "checkout.session.completed",
            "checkout.session.async_payment_succeeded",
        }:
            if order_object_id and session.get("payment_status") == "paid":
                order = await Order.get(order_object_id)
                if (
                    order
                    and session.get("id") == order.stripe_session_id
                    and order.payment_status != "paid"
                ):
                    order.payment_status = "paid"
                    order.orderStatus = "Confirmed"
                    order.stripe_payment_intent_id = session.get("payment_intent")
                    await order.save()

                    if user_object_id:
                        cart = await Cart.find_one({"user.$id": user_object_id})
                        if cart:
                            cart.items = []
                            await cart.save()

        # 4. Checkout session expired -> Mark canceled
        elif event_type == "checkout.session.expired":
            if order_object_id:
                order = await Order.get(order_object_id)
                if (
                    order
                    and session.get("id") == order.stripe_session_id
                    and order.payment_status == "pending"
                ):
                    order.payment_status = "canceled"
                    order.orderStatus = "Canceled"
                    await order.save()

        # 5. Async payment failed -> Mark failed
        elif event_type == "checkout.session.async_payment_failed":
            if order_object_id:
                order = await Order.get(order_object_id)
                if (
                    order
                    and session.get("id") == order.stripe_session_id
                    and order.payment_status != "paid"
                ):
                    order.payment_status = "failed"
                    order.orderStatus = "Failed"
                    await order.save()

        return {"status": "success"}
    except Exception:
        logger.exception(
            "Stripe webhook failed: id=%s type=%s",
            event_id,
            event_type,
        )
    raise
