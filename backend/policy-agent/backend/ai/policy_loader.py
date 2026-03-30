from langchain_community.document_loaders import PyPDFLoader
import os


def load_policy_documents():

    base_path = os.path.join(os.path.dirname(__file__), "..", "policies")

    files = [
        "employee_policy.pdf",
        "hr_policy.pdf",
        "manager_policy.pdf"
    ]

    documents = []

    for file in files:
        path = os.path.join(base_path, file)

        loader = PyPDFLoader(path)
        docs = loader.load()

        documents.extend(docs)

    return documents


if __name__ == "__main__":

    docs = load_policy_documents()

    print("Total pages loaded:", len(docs))

    print("\nSample content:\n")
    print(docs[0].page_content[:500])