from fastapi import FastAPI
from contextlib import asynccontextmanager
from src.util.db import init
from src.router.user import router as user_router
from src.router.product import router as product_router
from src.router.address import router as address_router
from src.router.cart import router as cart_router
from src.router.order import router as order_router
from src.router.product import router as p
from fastapi.middleware.cors import CORSMiddleware
from src.router.chat import router as chat_router
from src.agentic_ai.rag import close_rag_client
from src.util.db import close
from fastapi.security import OAuth2PasswordBearer
from src.router.webhook import router as webhook_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await init()
        yield
    finally:
        await close()
        close_rag_client()



app = FastAPI(lifespan=lifespan)



origins = [
    "http://localhost:3000",
    "https://vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "connected"}

app.include_router(user_router)
app.include_router(product_router)

for r in p.routes:
    if r.path.endswith("all_product"):
        print("res for error",r.response_model, r.response_model.__module__)
        print(r.response_model.model_fields["data"].annotation)
app.include_router(address_router)
app.include_router(cart_router)
app.include_router(order_router)
app.include_router(chat_router)
app.include_router(webhook_router)