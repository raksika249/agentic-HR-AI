from fastapi import FastAPI
from pydantic import BaseModel
from policy_agent import ask_policy_agent
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Query(BaseModel):
    question: str

@app.post("/ask-policy")
async def ask_policy(req: Query):

    print("QUESTION RECEIVED:", req.question)

    answer = ask_policy_agent(req.question)

    return {"answer": answer}