import unittest
from types import SimpleNamespace
from unittest.mock import patch

from langchain_core.messages import AIMessage

from src.agentic_ai import nodes


class RecordingModel:
    def __init__(self):
        self.bound_tools = []

    def bind_tools(self, tools):
        self.bound_tools.append([tool.name for tool in tools])
        return self

    def invoke(self, messages):
        return AIMessage(content="ok")


class ProductSearchGateTests(unittest.TestCase):
    def test_cart_tool_is_only_available_after_successful_product_search(self):
        model = RecordingModel()
        tools = [
            SimpleNamespace(name="get_product"),
            SimpleNamespace(name="add_to_cart"),
        ]
        decide = nodes.make_decide(tools)

        with patch.object(nodes, "model", model):
            decide({"messages": [], "products": [{"name": "retriever result"}]})
            self.assertEqual(model.bound_tools[-1], ["get_product"])

            decide(
                {
                    "messages": [],
                    "products": [{"name": "searched product"}],
                    "product_search_completed": True,
                }
            )
            self.assertEqual(model.bound_tools[-1], ["get_product", "add_to_cart"])

            decide({"messages": [], "products": [], "product_search_completed": True})
            self.assertEqual(model.bound_tools[-1], ["get_product"])


if __name__ == "__main__":
    unittest.main()
