import os
import sys


# Get the main ragengine directory
PROJECT_ROOT = os.path.abspath(
    os.path.join(
        os.path.dirname(__file__),
        ".."
    )
)

# Allow Python to find our services
sys.path.insert(0, PROJECT_ROOT)


from database import SessionLocal

from services.pdf_processor import (
    extract_pdf_pages
)

from services.chunker import (
    clean_text,
    chunk_text
)

from services.embedding_service import (
    generate_embeddings
)

from services.vector_store import (
    insert_chunk
)


# AICTE PDF location
PDF_PATH = os.path.join(
    PROJECT_ROOT,
    "data",
    "handbook",
    "AICTE_Approval_Process_Handbook.pdf"
)


DOCUMENT_NAME = "AICTE Approval Process Handbook"


def ingest_handbook():

    print("\nStarting ingestion...\n")


    # --------------------------------
    # 1. Extract PDF
    # --------------------------------

    pages = extract_pdf_pages(
        PDF_PATH
    )

    print(
        "Pages extracted:",
        len(pages)
    )


    # --------------------------------
    # 2. Connect to database
    # --------------------------------

    db = SessionLocal()


    total_chunks = 0


    try:

        # --------------------------------
        # 3. Process each page
        # --------------------------------

        for page in pages:

            page_number = page[
                "page_number"
            ]

            # Clean extracted text
            text = clean_text(
                page["text"]
            )


            # --------------------------------
            # 4. Create chunks
            # --------------------------------

            chunks = chunk_text(
                text
            )


            if not chunks:
                continue


            # --------------------------------
            # 5. Generate embeddings
            # --------------------------------

            embeddings = generate_embeddings(
                chunks
            )


            # --------------------------------
            # 6. Store chunks + embeddings
            # --------------------------------

            for index, (
                chunk,
                embedding
            ) in enumerate(
                zip(
                    chunks,
                    embeddings
                )
            ):

                insert_chunk(
                    db=db,
                    document_name=DOCUMENT_NAME,
                    page_number=page_number,
                    section_title=None,
                    chunk_index=index,
                    content=chunk,
                    embedding=embedding
                )

                total_chunks += 1


            # Commit after each page
            db.commit()


            print(
                f"Page {page_number}: "
                f"{len(chunks)} chunks inserted"
            )


        print("\n" + "=" * 60)

        print(
            "INGESTION COMPLETE"
        )

        print("=" * 60)

        print(
            "Total chunks:",
            total_chunks
        )


    except Exception as error:

        # Undo incomplete transaction
        db.rollback()


        print("\n" + "=" * 60)

        print(
            "INGESTION FAILED"
        )

        print("=" * 60)

        print(error)


        raise


    finally:

        db.close()


if __name__ == "__main__":

    ingest_handbook()