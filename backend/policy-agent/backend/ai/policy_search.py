import chromadb

from chromadb.utils import embedding_functions


def search_policy(query):

    embedding_function = embedding_functions.DefaultEmbeddingFunction()

    client = chromadb.PersistentClient(path="./policy_db")

    collection = client.get_collection(
        name="policy_documents",
        embedding_function=embedding_function
    )

    results = collection.query(
        query_texts=[query],
        n_results=3
    )

    return results["documents"][0]


if __name__ == "__main__":

    question = "What is the leave policy?"

    results = search_policy(question)

    print("\nRelevant policy sections:\n")

    for r in results:
        print(r[:500])
        print("\n---\n")