# import ast
# import json
# from typing import Any

# from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
# from langgraph.types import Command

# from src.agentic_ai.graph import build_graph
# from src.model.user import User
# from src.agentic_ai.dto_for_ai import ProductResponse

# def _parse_tool_content(content: Any) -> Any:
#     if not isinstance(content, str):
#         return content
#     try:
#         return json.loads(content)
#     except json.JSONDecodeError:
#         try:
#             return ast.literal_eval(content)
#         except (ValueError, SyntaxError):
#             return content


# async def chat(
#     message: str,
#     session_id: str,
#     user: User,
#     resume: Any | None = None,
# ) -> dict:
#     graph = build_graph(user)

#     config = {
#         "configurable": {
#             "thread_id": f"{user.id}:{session_id}",
#         }
#     }

#     if resume is not None:
#         result = await graph.ainvoke(Command(resume=resume), config=config)
#     else:
#         result = await graph.ainvoke(
#             {
#                 "messages": [HumanMessage(content=message)],
#                 "query": message,
#                 "ans": None,
#             },
#             config=config,
#         )

#     interruptions = result.get("__interrupt__", [])
#     if interruptions:
#         interrupt_values = [item.value for item in interruptions]
#         prompt_message = (
#             interrupt_values[0].get("message", "Selection required")
#             if interrupt_values and isinstance(interrupt_values[0], dict)
#             else "Selection required"
#         )
#         return {
#             "success": True,
#             "message": prompt_message,
#             # "data": interrupt_values,
#             "data": interrupt_values[0],
#             "status": "needs_input",
#             "session_id": session_id,
#         }

#     messages = result.get("messages", [])

#     for msg in reversed(messages):
#         if isinstance(msg, HumanMessage):
#             break
#         if isinstance(msg, ToolMessage) and msg.name in (
#             "get_product",
#             "add_to_cart",
#             "order",
#         ):
#             parsed = _parse_tool_content(msg.content)

#             # if isinstance(parsed, dict) and "data" in parsed:
#             #     success = parsed.get("success", True)
#             #     if isinstance(success, str):
#             #         success = success.lower() == "true"

#             #     return {
#             #         "success": success,
#             #         "message": parsed.get("message", "Action completed"),
#             #         "data": parsed["data"],
#             #         "status": "complete",
#             #         "session_id": session_id,
#             #     }

#             if isinstance(parsed, dict) and "data" in parsed:
#                 data = parsed["data"]

#                 if msg.name == "get_product" and isinstance(data, list):
#                     data = [
#                         ProductResponse(
#                             id=str(item.get("_id") or item.get("id", "")),
#                             name=item.get("name", ""),
#                             color=item.get("color"),
#                             price=(
#                                 item.get("price", {}).get("final")
#                                 if isinstance(item.get("price"), dict)
#                                 else item.get("price")
#                             ),
#                             brand=item.get("brand"),
#                             main_image=item.get("main_image"),
#                         ).model_dump()
#                         for item in data
#                     ]

#                 success = parsed.get("success", True)
#                 if isinstance(success, str):
#                     success = success.lower() == "true"

#                 return {
#                     "success": success,
#                     "message": parsed.get("message", "Action completed"),
#                     "data": data,
#                     "status": "complete",
#                     "session_id": session_id,
#                 }

#             return {
#                 "success": True,
#                 "message": "Action completed",
#                 "data": parsed,
#                 "status": "complete",
#                 "session_id": session_id,
#             }

#     answer = result.get("ans")
#     if hasattr(answer, "model_dump"):
#         answer = answer.model_dump()

#     if answer is None:
#         answer = next(
#             (
#                 item.content
#                 for item in reversed(messages)
#                 if isinstance(item, AIMessage) and item.content
#             ),
#             "",
#         )

#     return {
#         "success": True,
#         "message": "Response generated",
#         "data": answer,
#         "status": "complete",
#         "session_id": session_id,
#     }

import ast
import json
from typing import Any

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from langgraph.types import Command

from src.agentic_ai.dto_for_ai import ProductResponse
from src.agentic_ai.graph import build_graph
from src.model.user import User


def _parse_tool_content(content: Any) -> Any:
    if not isinstance(content, str):
        return content

    try:
        return json.loads(content)
    except json.JSONDecodeError:
        try:
            return ast.literal_eval(content)
        except (ValueError, SyntaxError):
            return content


def _as_bool(value: Any) -> bool:
    if isinstance(value, str):
        return value.lower() == "true"
    return bool(value)


def _unwrap_nested_data(value: dict[str, Any]) -> dict[str, Any]:
    """Unwrap nested tool/controller data envelopes."""
    current = value

    for _ in range(5):
        nested = current.get("data")

        # Keep the actual structured action payload intact.
        if current.get("action") or current.get("product"):
            return current

        if not isinstance(nested, dict):
            return current

        current = nested

    return current


async def chat(
    message: str,
    session_id: str,
    user: User,
    resume: Any | None = None,
) -> dict[str, Any]:
    graph = build_graph(user)

    config = {
        "configurable": {
            "thread_id": f"{user.id}:{session_id}",
        }
    }

    if resume is not None:
        result = await graph.ainvoke(
            Command(resume=resume),
            config=config,
        )
    else:
        result = await graph.ainvoke(
            {
                "messages": [HumanMessage(content=message)],
                "query": message,
                "ans": None,
            },
            config=config,
        )

    interruptions = result.get("__interrupt__", [])
    if interruptions:
        interrupt_values = [item.value for item in interruptions]
        first_interrupt = (
            interrupt_values[0] if interrupt_values else {}
        )

        prompt_message = (
            first_interrupt.get("message", "Selection required")
            if isinstance(first_interrupt, dict)
            else "Selection required"
        )

        return {
            "success": True,
            "message": prompt_message,
            "data": first_interrupt,
            "status": "needs_input",
            "session_id": session_id,
        }

    messages = result.get("messages", [])

    # Inspect only tool results belonging to the latest user turn.
    for msg in reversed(messages):
        if isinstance(msg, HumanMessage):
            break

        if not isinstance(msg, ToolMessage) or msg.name not in (
            "get_product",
            "add_to_cart",
            "order",
        ):
            continue

        parsed = _parse_tool_content(msg.content)

        if not isinstance(parsed, dict):
            return {
                "success": True,
                "message": "Action completed",
                "data": parsed,
                "status": "complete",
                "session_id": session_id,
            }

        success = _as_bool(parsed.get("success", True))

        if msg.name == "get_product":
            products = parsed.get("data", [])

            if isinstance(products, list):
                products = [
                    ProductResponse(
                        id=str(item.get("_id") or item.get("id", "")),
                        name=item.get("name", ""),
                        color=item.get("color"),
                        price=(
                            item.get("price", {}).get("final")
                            if isinstance(item.get("price"), dict)
                            else item.get("price")
                        ),
                        brand=item.get("brand"),
                        main_image=item.get("main_image"),
                    ).model_dump()
                    for item in products
                    if isinstance(item, dict)
                ]
            else:
                products = []

            return {
                "success": success,
                "message": parsed.get("message", "Products found"),
                "data": {"products": products},
                "status": "complete",
                "session_id": session_id,
            }

        if msg.name == "order":
            order_result = _unwrap_nested_data(parsed)
            order_payload = order_result.get("data", {})

            if not isinstance(order_payload, dict):
                order_payload = {}

            checkout_url = (
                order_result.get("checkout_url")
                or order_payload.get("checkout_url")
            )

            product = (
                order_result.get("product")
                or order_payload.get("product")
            )

            order_id = (
                order_result.get("order_id")
                or order_payload.get("order_id")
            )
            order_status = (
                order_result.get("status")
                or order_payload.get("status")
            )

            return {
                "success": _as_bool(
                    order_result.get("success", success)
                ),
                "message": order_result.get(
                    "message",
                    parsed.get(
                        "message",
                        "Your order has been placed successfully.",
                    ),
                ),
                "data": {
                    "action": order_result.get("action", "order_placed"),
                    "order_id": order_id,
                    "status": order_status,
                    "checkout_url": checkout_url,
                    "product": product,
                },
                "status": "complete",
                "session_id": session_id,
            }

        # For add_to_cart, preserve structured action/product data if supplied.
        cart_result = _unwrap_nested_data(parsed)
        cart_payload = cart_result.get("data", {})

        if not isinstance(cart_payload, dict):
            cart_payload = {}

        cart_product = cart_result.get("product") or cart_payload.get("product")
        cart_action = cart_result.get("action")

        if cart_product:
            return {
                "success": _as_bool(cart_result.get("success", success)),
                "message": cart_result.get(
                    "message",
                    "Product added to cart successfully.",
                ),
                "data": {
                    "action": cart_action or "added_to_cart",
                    "product": cart_product,
                },
                "status": "complete",
                "session_id": session_id,
            }

        return {
            "success": success,
            "message": parsed.get("message", "Action completed"),
            "data": parsed.get("data", parsed),
            "status": "complete",
            "session_id": session_id,
        }

    answer = result.get("ans")

    if hasattr(answer, "model_dump"):
        answer = answer.model_dump()

    if answer is None:
        answer = next(
            (
                item.content
                for item in reversed(messages)
                if isinstance(item, AIMessage) and item.content
            ),
            "",
        )

    return {
        "success": True,
        "message": "Response generated",
        "data": answer,
        "status": "complete",
        "session_id": session_id,
    }