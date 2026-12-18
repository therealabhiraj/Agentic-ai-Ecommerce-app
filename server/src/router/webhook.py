from fastapi import APIRouter
from src.controller import webhook as controller
from fastapi import APIRouter, Request, Header

router = APIRouter(prefix="/payments", tags=["Payments"])

@router.post("/webhook")
async def stripe_webhook(request: Request,stripe_signature: str = Header(None, alias="stripe-signature")):
    return await controller.stripe_webhook(request,stripe_signature)