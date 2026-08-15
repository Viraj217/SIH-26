from services.pdf_processor import extract_pdf_pages
from services.chunker import clean_text, chunk_text


PDF_PATH = "data/handbook/AICTE_Approval_Process_Handbook.pdf"


pages = extract_pdf_pages(PDF_PATH)

total_chunks = 0


for page in pages:

    text = clean_text(page["text"])

    chunks = chunk_text(text)

    total_chunks += len(chunks)

    print(
        f"Page {page['page_number']}: "
        f"{len(chunks)} chunks"
    )


print("\nTotal chunks:", total_chunks)