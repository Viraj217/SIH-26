from sqlalchemy import text


def insert_chunk(
    db,
    document_name,
    page_number,
    section_title,
    chunk_index,
    content,
    embedding
):

    query = text("""
        INSERT INTO handbook_chunks1 (
            document_name,
            page_number,
            section_title,
            chunk_index,
            content,
            embedding
        )
        VALUES (
            :document_name,
            :page_number,
            :section_title,
            :chunk_index,
            :content,
            CAST(
                :embedding AS extensions.vector
            )
        )
    """)

    db.execute(
        query,
        {
            "document_name": document_name,
            "page_number": page_number,
            "section_title": section_title,
            "chunk_index": chunk_index,
            "content": content,
            "embedding": str(embedding)
        }
    )