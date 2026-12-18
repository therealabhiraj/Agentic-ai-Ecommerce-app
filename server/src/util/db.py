from beanie import init_beanie
from pymongo import AsyncMongoClient
from src.util.settings import settings
from src.model.user import User
from src.model.product import Product
from src.model.product_feature import ProductFeature
from src.model.address import Address
from src.model.cart import Cart
from src.model.order import Order
from src.model.product_for_ai import ProductForAI

client = None

async def init():
    global client
    client = AsyncMongoClient(settings.MONGO_ATLAS_DB_CONNECTION)
    await init_beanie(
        database=client.fastapi_ecommerce,
        document_models=[User, Product, ProductFeature, Address, Cart, Order, ProductForAI],
    )

async def close():
    global client
    if client is not None:
        await client.close()
        client = None