from dotenv import load_dotenv
from langchain_nvidia_ai_endpoints import ChatNVIDIA,NVIDIAEmbeddings
from langchain_mongodb import MongoDBAtlasVectorSearch
from pymongo import MongoClient
from src.util.settings import settings
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_google_genai import GoogleGenerativeAIEmbeddings
import os

load_dotenv()
NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY")

client = MongoClient(settings.MONGO_ATLAS_DB_CONNECTION)
db_name = "fastapi_ecommerce"
collection_name = "products_ai_experiment"
atlas_collection = client[db_name][collection_name]
# vector_index_name = "vector_index"
vector_index_name = "gemini_vector_index"


# embedding_model = NVIDIAEmbeddings(model="nvidia/nemotron-3.5-embed-1b")
# model = ChatNVIDIA(
#     model="nvidia/nemotron-3.5-super-vl-120b-a12b",
#     timeout=600,
# )
embedding_model = GoogleGenerativeAIEmbeddings(
    model="gemini-embedding-2",
    output_dimensionality=768,
)
model = ChatNVIDIA(
    model="nvidia/nemotron-3.5-super-vl-120b-a12b",
    timeout=600,
    nvidia_api_key=NVIDIA_API_KEY
    
)
parser = StrOutputParser()


# vector_store = MongoDBAtlasVectorSearch(
#     collection=atlas_collection,
#     embedding=embedding_model,
#     index_name=vector_index_name,
#     text_key="embedding_text",
# )


vector_store = MongoDBAtlasVectorSearch(
    collection=atlas_collection,
    embedding=embedding_model,
    index_name=vector_index_name,
    text_key="embedding_text",
    embedding_key="gemini_embedding",
)

retriever = vector_store.as_retriever(search_type = "similarity", search_kwargs = {"k":5})



def close_rag_client():
    client.close()