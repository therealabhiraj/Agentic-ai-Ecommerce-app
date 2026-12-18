import json
from fastapi import HTTPException
from typing import Annotated,Any
from langgraph.prebuilt.tool_node import InjectedState
from langgraph.types import Command,interrupt
from src.agentic_ai.dto_for_ai import CartSelection,AddressSelection
from langchain_core.prompts import PromptTemplate
from beanie import PydanticObjectId
from src.dto.cart import CartInputDTO
from src.model.address import Address
from src.model.user import User
from src.controller.address import get_address_by_user


def selecting_product(products:Annotated[list[dict[str,Any]],InjectedState("products")],task:str,model):
    if not products:
        raise HTTPException(400,detail="No prouct found")

    choices = [ {
        "id": str(product.get("id") or product.get("_id")),
        "name":product.get("name"),
        "price": (product.get("price", {}).get("final")
                    if isinstance(product.get("price"), dict)
                    else product.get("price")
                        ),
        "color":product.get("color"),
        "main_image":product.get("main_image")
    } for product in products]

    user_choice = interrupt({
        "message":f"which product do you want to {task}",
        "products":choices
    })

    selection_model = model.with_structured_output(CartSelection)
    
    prompt = PromptTemplate(
        template="""Match the customer's choice to exactly one product in this list.
        The customer may refer to the item by its position number (e.g., "1st", "2nd", "first", "second", "last"), name, color, or features.
        Return the exact `id` string from the matching product object. If no quantity is mentioned, set quantity to 1.

        Products: {product}
        Customer's choice: {user_choice}
        """
    )
    
    selection = selection_model.invoke(prompt.invoke({"product":json.dumps(choices),"user_choice":user_choice}))
    print("SELECTION RESULT:", selection)
    valid_ids = {str(product["id"]) for product in choices}
    selected_id = str(selection.product_id)

    if selected_id not in valid_ids:
        raise ValueError(
            f"Selected ID {selected_id!r} is not in the retrieved products."
        )

    return CartInputDTO(items=[{
        "product_id": PydanticObjectId(selected_id),
        "quantity": selection.quantity,
    }])


async def get_address(user:User):
    addresses = await get_address_by_user(user)
    return addresses['data']

def selecting_address(addresses:list[Address|dict[str,Any]],model):
    if not addresses:
        raise HTTPException(400, "No address found")

    choices = [
    {
        "id": str(address.id) if hasattr(address, "id") else str(address.get("id") or address.get("_id")),
        "houseNo": getattr(address, "houseNo", None) if not isinstance(address, dict) else address.get("houseNo"),
        "streetName": getattr(address, "streetName", None) if not isinstance(address, dict) else address.get("streetName"),
        "area": getattr(address, "area", None) if not isinstance(address, dict) else address.get("area"),
        "state": getattr(address, "state", None) if not isinstance(address, dict) else address.get("state"),
        "pin": getattr(address, "pin", None) if not isinstance(address, dict) else address.get("pin"),
    }
    for address in addresses
]


    user_choice = interrupt({
        "message":"please select an address where you want to recieve your order",
        "addresses":choices
    })

    selection_model = model.with_structured_output(AddressSelection)
        
    prompt = PromptTemplate(template="""
        Match the user's reply to exactly one address in this list.
        The user may refer to its house number, street name, area, or list position.
        Select only an address ID from the list. If the reply is ambiguous or doesn't
        match, return address_id=null.

        Addresses: {addresses}
        User's reply: {user_choice}
        """)

    selection = selection_model.invoke(prompt.invoke({"addresses":json.dumps(choices),"user_choice":user_choice}))

    valid_ids = {address["id"] for address in choices}
    if selection.address_id not in valid_ids:
        raise ValueError("I couldn't identify a unique address. Please specify its street or house number.")


    return PydanticObjectId(selection.address_id)