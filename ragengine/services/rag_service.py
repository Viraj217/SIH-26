from database import SessionLocal

from services.embedding_service import (
    generate_embedding
)

from services.retriever import (
    similarity_search
)

from services.llm_service import (
    generate_answer
)


def ask_question(question):

    # --------------------------------
    # 1. Convert question to embedding
    # --------------------------------

    query_embedding = generate_embedding(
        question
    )


    # --------------------------------
    # 2. Retrieve relevant chunks
    # --------------------------------

    db = SessionLocal()

    try:

        chunks = similarity_search(
            db,
            query_embedding,
            top_k=5
        )

    finally:

        db.close()


    # --------------------------------
    # 3. Generate answer
    # --------------------------------

    answer = generate_answer(
        question,
        chunks
    )


    # --------------------------------
    # 4. Return answer + sources
    # --------------------------------

    sources = []

    for chunk in chunks:

        sources.append({
            "document": chunk["document_name"],
            "page": chunk["page_number"],
            "similarity": round(
                float(chunk["similarity"]),
                4
            )
        })


    return {
        "answer": answer,
        "sources": sources
    }