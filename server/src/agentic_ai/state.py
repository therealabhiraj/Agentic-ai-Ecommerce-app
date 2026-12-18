from langgraph.graph import MessagesState,StateGraph,START,END
from typing import Any
from src.agentic_ai.dto_for_ai import ProductStructuredOutput

class ProductState(MessagesState, total=False):
    query: str
    products: list[dict[str, Any]]
    product_search_completed: bool
    ans: ProductStructuredOutput