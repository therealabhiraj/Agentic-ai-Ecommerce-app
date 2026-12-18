# from langgraph.graph import StateGraph, START, END
# from langgraph.prebuilt.tool_node import ToolNode, tools_condition
# from langgraph.checkpoint.memory import InMemorySaver
# from src.agentic_ai.state import ProductState
# from src.agentic_ai.nodes import decide, ecommerce_agent, retreive, tools

# tool_node = ToolNode(tools=tools)
# graph = StateGraph(ProductState)

# graph.add_node("retreive", retreive)
# graph.add_node("decide", decide)
# graph.add_node("ecommerce_agent", ecommerce_agent)
# graph.add_node("tools", tool_node)

# graph.add_edge(START, "retreive")
# graph.add_edge("retreive", "decide")
# graph.add_conditional_edges(
#     "decide",
#     tools_condition,
#     {"tools": "tools", END: "ecommerce_agent"},
# )
# graph.add_edge("tools", "decide")
# graph.add_edge("ecommerce_agent", END)  

# checkpointer = InMemorySaver()
# config = {"configurable": {"thread_id": "order-test-25"}}

# final_graph = graph.compile(checkpointer=checkpointer)


from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.prebuilt.tool_node import ToolNode, tools_condition

from src.agentic_ai.nodes import ecommerce_agent, make_decide, retreive,route_after_decide
from src.agentic_ai.state import ProductState
from src.agentic_ai.tools import (
    create_add_to_cart_tool,
    get_product,
    order_product_tool,
)
from src.model.user import User

checkpointer = InMemorySaver()


def build_graph(user: User):
    tools = [
        get_product,
        order_product_tool(user),
        create_add_to_cart_tool(user),
    ]

    graph = StateGraph(ProductState)
    graph.add_node("retreive", retreive)
    graph.add_node("decide", make_decide(tools))
    graph.add_node("ecommerce_agent", ecommerce_agent)
    graph.add_node("tools", ToolNode(tools=tools))

    graph.add_edge(START, "retreive")
    graph.add_edge("retreive", "decide")
    graph.add_conditional_edges(
        "decide",
        route_after_decide,
        {"tools": "tools", END: "ecommerce_agent"},
    )
    graph.add_edge("tools", "decide")
    graph.add_edge("ecommerce_agent", END)

    return graph.compile(checkpointer=checkpointer)