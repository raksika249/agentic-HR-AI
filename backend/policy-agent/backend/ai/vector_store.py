from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
import chromadb
from chromadb.utils import embedding_functions
import os
import shutil


def build_vector_database():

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

    print("Loaded pages:", len(documents))

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )

    chunks = text_splitter.split_documents(documents)

    print("Total chunks created:", len(chunks))

    embedding_function = embedding_functions.DefaultEmbeddingFunction()

    # Auto-delete existing vector database
    db_path = "./policy_db"

    if os.path.exists(db_path):
        shutil.rmtree(db_path)

    client = chromadb.PersistentClient(path=db_path)

    collection = client.create_collection(
        name="policy_documents",
        embedding_function=embedding_function
    )

    # Add PDF chunks
    for i, chunk in enumerate(chunks):
        collection.add(
            ids=[str(i)],
            documents=[chunk.page_content]
        )

    # Add manual HR policies

    collection.add(
        ids=["leave_policy"],
        documents=[
            """
Leave Policy

Employees are entitled to the following annual leaves:

Casual Leave: 12 days per year
Sick Leave: 10 days per year
Earned Leave: 15 days per year
Maternity Leave: 180 days
Paternity Leave: 10 days
"""
        ]
    )

    collection.add(
        ids=["work_from_home_policy"],
        documents=[
            """
Work From Home Policy

Employees may work from home with manager approval depending on role requirements.
Employees can work from home up to 5 days per month unless extended approval is granted.
Employees must remain available during working hours.
"""
        ]
    )

    collection.add(
        ids=["travel_reimbursement_policy"],
        documents=[
            """
Travel Reimbursement Policy

Employees traveling for official business are eligible for reimbursement of
transportation, hotel accommodation, meals, and local travel expenses.

All reimbursements must include valid receipts.
"""
        ]
    )

    collection.add(
        ids=["dress_code_policy"],
        documents=[
            """
Dress Code Policy

Employees must maintain professional attire at the workplace.
Business casual is recommended for regular office days.
Formal attire is required for client meetings.
"""
        ]
    )

    collection.add(
        ids=["probation_policy"],
        documents=[
            """
Probation Period Policy

All new employees undergo a probation period of 6 months.
The probation period may be extended up to 3 months based on performance.
"""
        ]
    )

    collection.add(
        ids=["notice_period_policy"],
        documents=[
            """
Notice Period Policy

Employees must serve a notice period before resigning.

60 days notice period for confirmed employees.
30 days notice period for employees under probation.
"""
        ]
    )

    print("Vector database created successfully!")


if __name__ == "__main__":
    build_vector_database()