from services.embedding_service import generate_embedding


text = """
AICTE approval requirements for
technical education institutions.
"""


embedding = generate_embedding(text)


print("Embedding dimensions:", len(embedding))

print("First 5 values:")
print(embedding[:5])