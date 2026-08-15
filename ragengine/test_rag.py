from services.rag_service import ask_question


question = """
What are the requirements for faculty
in an institution seeking AICTE approval?
"""


result = ask_question(question)


print("\n")
print("=" * 70)

print("ANSWER")

print("=" * 70)

print(result["answer"])


print("\n")
print("=" * 70)

print("SOURCES")

print("=" * 70)


for source in result["sources"]:

    print(
        f"Page {source['page']} "
        f"(similarity: {source['similarity']})"
    )