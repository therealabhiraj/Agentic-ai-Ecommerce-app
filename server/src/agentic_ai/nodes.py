import json
from langgraph.graph import END
from langchain_core.prompts import PromptTemplate
from src.agentic_ai.state import ProductState
from src.agentic_ai.rag import retriever, model
from src.agentic_ai.dto_for_ai import ProductStructuredOutput
from src.agentic_ai.tools import get_product, order_product_tool, create_add_to_cart_tool
from src.model.user import User
from langchain_core.messages import ToolMessage

add_to_cart = create_add_to_cart_tool(user=User)
order = order_product_tool(user=User)

tools = [get_product, order, add_to_cart]
model_with_tools = model.bind_tools(tools)


async def retreive(state: ProductState):
    docs = await retriever.ainvoke(state["query"])
    products = []

    for doc in docs:
        product = dict(doc.metadata)
        product["embedding_text"] = doc.page_content

        if "_id" in product:
            product["id"] = str(product["_id"])

        products.append(product)  

    return {"products": products, "product_search_completed": False}



def make_decide(tools):
    model_with_tools = model.bind_tools(tools)

    def decide(state: ProductState):
        # retrieved = [
        #     {"id": p.get("id"), "name": p.get("name"), "price": p.get("price")}
        #     for p in state.get("products", [])
        # ]

        prompt = PromptTemplate.from_template(
            """You are an ecommerce assistant. Choose from the available tools based on the user's
            request and each tool's description. Use a tool when it is needed to answer or
            complete the request; you may use more than one if necessary. Do not call tools
            unnecessarily, invent tool arguments, or claim an action succeeded unless the
            tool result confirms it. For actions that change the user's cart or account,
            require an explicit user request.
            
           

            Tool-use guidance:
            - get_product : Use this to search for or retrieve products when the request
                requires finding products.
            - add_to_cart: Use this only when the user explicitly asks to add a product
                to their cart and get_product has returned matching products. Call
                get_product first and wait for its results; never call both tools in
                the same step.
            -order: Use this only when the user explicitly asks to place an order.
            - You may call multiple tools in sequence when needed to complete the
                request. Do not stop after a lookup if the user requested a follow-up
                action.
            - Do not claim an action succeeded unless the tool result confirms it.
            
            """

            
        )

        response = model_with_tools.invoke(
        [
            ("system", prompt.format()),
            *state.get("messages", []),
        ]
    )

        print("DECIDE TOOL CALLS:", response.tool_calls)
        return {"messages": [response]}
    

    return decide

def ecommerce_agent(state: ProductState):
    model_with_structured_output = model.with_structured_output(ProductStructuredOutput)
    prompt = PromptTemplate.from_template(
        "Select relevant products using the query and all provided product data. "
        "Return only the fields defined by the output schema. Copy values from the "
        "product data; do not invent them. Return an empty products list if none match.\n"
        "Query: {query}\nProduct data (JSON): {context}"
    )

    formatted_prompt = prompt.invoke({
        "query": state["query"],
        "context": state["products"],
    })

    result = model_with_structured_output.invoke(formatted_prompt)

    by_id = {str(p.get("id") or p.get("_id")): p for p in state["products"]}
    for item in result.products:
        source = by_id.get(item.id, {})
        price = source.get("price")
        item.price = price.get("final") if isinstance(price, dict) else price
        item.color = (
            item.color
            or source.get("color")
            or (source.get("metadata") or {}).get("primary_color")
        )

    return {"ans": result}



# def route_after_decide(state: ProductState):
#     last_message = state["messages"][-1]
#     if getattr(last_message, "tool_calls", None):
#         return "tools"

#     for msg in reversed(state["messages"]):
#         if isinstance(msg, ToolMessage):
#             if msg.name in ("add_to_cart", "order"):
#                 return END
#             break

#     return "ecommerce_agent"

def route_after_decide(state: ProductState):
    last_message = state["messages"][-1]

    if getattr(last_message, "tool_calls", None):
        return "tools"

    for msg in reversed(state["messages"]):
        if isinstance(msg, ToolMessage):
            if msg.name in ("add_to_cart", "order"):
                return END
            break

    return END