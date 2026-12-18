import re
import json
from src.model.cart import Cart
from src.model.user import User
from src.dto.cart import CartInputDTO,CartEmbeddDTO,UpdateCartDTO
from src.dto.order import SingleProductOrderDTO,OrderItemsDTO
from fastapi import HTTPException
from datetime import datetime,timezone
from langchain_core.messages import ToolMessage
from langchain_core.tools import InjectedToolCallId, tool
from src.model.product_for_ai import ProductForAI
from src.model.product import Product
from langgraph.types import interrupt,Command
from beanie import PydanticObjectId
from typing import TypedDict,Any,Literal,Annotated
from src.agentic_ai.dto_for_ai import CartSelection
from langgraph.prebuilt.tool_node import ToolNode,tools_condition,InjectedState
from src.controller.cart import create_cart
from src.agentic_ai.utils.helper_functions import selecting_product,selecting_address,get_address
from src.controller.order import create_single_product_order

from src.agentic_ai.rag import model

@tool
async def get_product(
    q: str,
    tool_call_id: Annotated[str, InjectedToolCallId],
    price: int | None = None,
    color: str | None = None,
) -> Command:
    """Search products by text, with optional maximum price and color."""
    try:
        query = {
            "$or":[
                {"name":{"$regex":re.escape(q),"$options":"i"}},
                {"description":{"$regex":re.escape(q), "$options":"i"}},
                {"embedding_text":{"$regex":re.escape(q), "$options":"i"}}
            ]
        }

        filters = [query]

        if price is not None:
            filters.append({"price.final":{"$lte":price}})

        if color :
            color_pattern = {"$regex":re.escape(color), "$options":"i"}
            filters.append(
                {
                    "$or":[
                        {"color":color_pattern},
                        {"metadata.primary_color":color_pattern},
                        {"agent_actions.variants.color":color_pattern}
                    ]
                }
            )

        products = await ProductForAI.find({"$and":filters}).limit(5).to_list()

        result = []

        for product in products:
            item = product.model_dump(by_alias=True, exclude={"embedding"})
            item["_id"] = str(product.id)
            result.append(item)

        
        return {"success":"True","data":result,"message":"get_product"}
    except HTTPException as e :
            raise e
    except Exception:
        raise HTTPException(500, detail='Internal Server Error')



    
def create_add_to_cart_tool(user: User):
    @tool
    async def add_to_cart(
        products: Annotated[list[dict[str, Any]], InjectedState("products")],
        task: str = "add to cart",
    ):
        """Add a product after get_product returns matching results.

        Never call this tool in the same step as get_product. It presents the
        search results and asks the user to choose one before adding it.
        """


        try:
            cart_data = selecting_product(model = model ,products=products,task=task)
            print("CART DATA:", cart_data)
            # res = await create_cart(cart_data=cart_data, user=user)
            await create_cart(cart_data=cart_data, user=user)
            # print("CREATE CART RESULT:", res)
            # return {"success":"True","data":res,"message":"add_to_product"}
            
            selected_item = cart_data.items[0]
            selected_id = str(selected_item.product_id)

            selected_product = next(
                (
                    item
                    for item in products
                    if str(item.get("_id") or item.get("id")) == selected_id
                ),
                None,
            )

            if selected_product is None:
                raise HTTPException(
                    status_code=404,
                    detail="Selected product was not found",
                )

            await create_cart(cart_data=cart_data, user=user)

            price_data = selected_product.get("price")
            price = (
                price_data.get("final")
                if isinstance(price_data, dict)
                else price_data
            )

            return {
                "success": True,
                "message": "Added to cart",
                "action": "added_to_cart",
                "product": {
                    "id": selected_id,
                    "name": selected_product.get("name", ""),
                    "main_image": selected_product.get("main_image"),
                    "price": price,
                    "quantity": selected_item.quantity,
                },
            }

        except HTTPException as e:
            raise e
        # except Exception:
        #     raise HTTPException(500,detail='Internal Server Error')
        
    return add_to_cart


def order_product_tool(user:User):
    @tool
    async def order(products:Annotated[list[dict[str,Any]],InjectedState("products")],task:str = "order"):

        """Use this tool whenever the user explicitly asks to order or purchase.
            It will show the retrieved products, ask the user to select one, then ask
            for a shipping address before placing the order."""
        
        if not products:
            raise HTTPException("No products found")

        selected = selecting_product(model= model,products=products,task=task)

        addresses = await get_address(user)


        shipping_address_id = selecting_address(model=model,addresses=addresses)

        order_data = SingleProductOrderDTO(
            items=[OrderItemsDTO(
                product_id=item.product_id,
                quantity=item.quantity
                )
                for item in selected.items],
            shipping_address_id=shipping_address_id
        )

        return await create_single_product_order(order_data=order_data,user=user)
        

    return order


