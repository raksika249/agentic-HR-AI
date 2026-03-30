import chromadb
import requests
from chromadb.utils import embedding_functions

# ⭐ LOAD VECTOR DB ONLY ONCE (VERY IMPORTANT)
embedding_function = embedding_functions.DefaultEmbeddingFunction()

client = chromadb.PersistentClient(path="./policy_db")

collection = client.get_collection(
    name="policy_documents",
    embedding_function=embedding_function
)

def search_policy(query):

    results = collection.query(
        query_texts=[query],
        n_results=3
    )

    return "\n".join(results["documents"][0])


def ask_policy_agent(question):

    context = search_policy(question)

    prompt = f"""
You are an HR policy assistant.

Answer the user's question using ONLY the policy information below.

Policy context:
{context}

Question:
{question}

Answer clearly and professionally.
"""

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            # ⭐ CHANGE MODEL AFTER DOWNLOAD
            "model": "llama3:latest",
            "prompt": prompt,
            "stream": False
        }
    )

    data = response.json()

    print("DEBUG:", data)

    if "response" in data:
        return data["response"]

    if "error" in data:
        return f"Ollama Error: {data['error']}"

    return "No response returned from Ollama."