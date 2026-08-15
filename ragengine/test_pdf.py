from services.pdf_processor import extract_pdf_pages


PDF_PATH = "data/handbook/AICTE_Approval_Process_Handbook.pdf"


pages = extract_pdf_pages(PDF_PATH)


print("Total pages:", len(pages))

for page in pages[:3]:

    print("\n" + "=" * 60)

    print("PAGE:", page["page_number"])

    print("=" * 60)

    print(page["text"][:1000])