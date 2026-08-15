from sqlalchemy import text


def similarity_search(
    db,
    query_embedding,
    top_k=5
):

    query = text("""
        SELECT
            id,
            document_name,
            page_number,
            section_title,
            chunk_index,
            content,

            1 - (
                embedding <=> CAST(
                    :embedding AS extensions.vector
                )
            ) AS similarity

        FROM handbook_chunks1

        ORDER BY
            embedding <=> CAST(
                :embedding AS extensions.vector
            )

        LIMIT :top_k
    """)


    result = db.execute(
        query,
        {
            "embedding": str(
                query_embedding
            ),
            "top_k": top_k
        }
    )


    rows = result.mappings().all()


    return [
        dict(row)
        for row in rows
    ]