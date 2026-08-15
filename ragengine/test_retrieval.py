from database import SessionLocal

from services.embedding_service import generate_embedding
from services.retriever import similarity_search


question = """
What are the requirements for faculty
in an institution seeking AICTE approval?
"""


# Generate embedding for the question
query_embedding = generate_embedding(question)


# Connect to database
db = SessionLocal()


try:

    results = similarity_search(
        db,
        query_embedding,
        top_k=5
    )

    print("\n")
    print("=" * 70)
    print("RETRIEVED AICTE DOCUMENTS")
    print("=" * 70)


    for i, result in enumerate(results, start=1):

        print("\n")
        print("-" * 70)

        print(f"RESULT {i}")

        print(
            f"Page: {result['page_number']}"
        )

        print(
            f"Similarity: "
            f"{result['similarity']:.4f}"
        )

        print("\nContent:")

        print(
            result["content"][:1000]
        )


finally:

    db.close()