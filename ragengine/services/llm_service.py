from openai import OpenAI

from config import settings


client = OpenAI(
    api_key=settings.OPENAI_API_KEY
)


def generate_answer(question, retrieved_chunks):

    context_parts = []

    for chunk in retrieved_chunks:

        context_parts.append(
            f"""
SOURCE:
Document: {chunk["document_name"]}
Page: {chunk["page_number"]}

CONTENT:
{chunk["content"]}
"""
        )

    context = "\n".join(context_parts)


    prompt = f"""
You are an AICTE compliance assistant.

Answer the user's question using ONLY the
AICTE information provided in the context below.

Do not invent AICTE rules.

If the provided context does not contain
enough information to answer the question,
clearly say:

"Insufficient information in the provided
AICTE documents."

For every important claim, mention the
relevant page number.

USER QUESTION:
{question}


AICTE CONTEXT:
{context}
"""


    response = client.responses.create(

        model="gpt-5-mini",

        input=prompt
    )


    return response.output_text