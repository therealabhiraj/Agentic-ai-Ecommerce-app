from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from src.controller.chat import chat
from src.model.user import User
from src.util.user_authentication import authenticate_user
from src.agentic_ai.dto_for_ai import ChatRequest

router = APIRouter(prefix="/api", tags=["chat"])

@router.post("/chat")
async def send_message(request: ChatRequest,user: User = Depends(authenticate_user)):
    return await chat(
        message=request.message,
        session_id=request.session_id,
        user=user,
        resume=request.resume,
    )