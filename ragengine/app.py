from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from services.embedding_service import generate_embedding
from services.retriever import similarity_search
from services.rag_service import evaluate_institute

from database import SessionLocal


app = FastAPI(
    title="AICTE Compliance RAG"
)


app.add_middleware(
    CORSMiddleware,

    allow_origins=["*"],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# ============================================================
# HOME
# ============================================================

@app.get("/")
def home():

    return {
        "message": "AICTE RAG API is running"
    }


# ============================================================
# RAW RAG SEARCH
# ============================================================

@app.post("/search")
def search(data: dict):

    question = data.get(
        "question",
        ""
    ).strip()


    if not question:

        return {
            "error": "Question is required"
        }


    # --------------------------------
    # Generate question embedding
    # --------------------------------

    query_embedding = generate_embedding(
        question
    )


    # --------------------------------
    # Search vector database
    # --------------------------------

    db = SessionLocal()


    try:

        results = similarity_search(
            db,
            query_embedding,
            top_k=5
        )

    finally:

        db.close()


    # --------------------------------
    # Prepare response
    # --------------------------------

    sources = []


    for result in results:

        sources.append({

            "id":
                result["id"],

            "document":
                result["document_name"],

            "page":
                result["page_number"],

            "section":
                result["section_title"],

            "similarity":
                round(
                    float(
                        result["similarity"]
                    ),
                    4
                ),

            "content":
                result["content"]

        })


    return {

        "question":
            question,

        "results":
            sources

    }


# ============================================================
# AICTE INSTITUTE COMPLIANCE EVALUATION
# ============================================================

@app.post("/evaluate")
def evaluate(data: dict):

    # --------------------------------
    # Required fields
    # --------------------------------

    required_fields = [
        "program",
        "proposed_intake",
        "faculty_count"
    ]


    # --------------------------------
    # Validate required fields
    # --------------------------------

    for field in required_fields:

        if field not in data:

            return {
                "error":
                    f"{field} is required"
            }


    # --------------------------------
    # Run complete RAG + LLM pipeline
    # --------------------------------

    result = evaluate_institute(
        data
    )


    # --------------------------------
    # Return compliance result
    # --------------------------------

    return result