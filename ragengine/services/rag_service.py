from database import SessionLocal

from services.embedding_service import (
    generate_embedding
)

from services.retriever import (
    similarity_search
)

from services.llm_service import (
    generate_compliance_analysis
)


def evaluate_institute(institute_data):

    # ============================================================
    # 1. Create targeted compliance queries
    # ============================================================

    program = institute_data.get(
        "program",
        ""
    )

    intake = institute_data.get(
        "proposed_intake",
        ""
    )

    faculty = institute_data.get(
        "faculty_count",
        ""
    )


    queries = [

        # ========================================================
        # FACULTY REQUIREMENTS
        # ========================================================

        f"""
        AICTE Approval Process Handbook 2024-2027
        Annexure 5
        Engineering and Technology
        Under Graduate Degree Programme
        Faculty Student Ratio based on Approved Intake
        Faculty Cadre Ratio
        1:20
        Professor Associate Professor Assistant Professor
        approved intake
        proposed intake {intake}
        program {program}
        """,


        # ========================================================
        # FACULTY CADRE
        # ========================================================

        f"""
        AICTE Approval Process Handbook
        Engineering and Technology
        Undergraduate Degree
        Faculty requirement
        Faculty Student Ratio
        Faculty Cadre Ratio
        Professor
        Associate Professor
        Assistant Professor
        Approved Intake
        required faculty
        program {program}
        """,


        # ========================================================
        # INFRASTRUCTURE
        # ========================================================

        f"""
        AICTE Approval Process Handbook 2024-2027
        Annexure 3
        Instructional Area
        Engineering Technology
        undergraduate
        classrooms
        tutorial rooms
        first year laboratories
        laboratories other than first year
        workshop
        CAD drawing hall
        computer centre
        seminar hall
        library
        approved intake {intake}
        """,


        # ========================================================
        # COMPUTER REQUIREMENTS
        # ========================================================

        f"""
        AICTE Approval Process Handbook
        Engineering Technology
        Undergraduate Degree Programme
        computer requirements
        computer centre
        computer laboratory
        computers
        student ratio
        PC
        internet bandwidth
        approved intake
        """,


        # ========================================================
        # LABORATORY REQUIREMENTS
        # ========================================================

        f"""
        AICTE Approval Process Handbook
        Engineering Technology
        Undergraduate Degree Programme
        laboratory requirements
        first year laboratories
        laboratories other than first year
        laboratory area
        66 square meter
        equipment
        experiments
        approved intake up to 180
        """,


        # ========================================================
        # INTAKE / APPROVAL
        # ========================================================

        f"""
        AICTE Approval Process Handbook
        Engineering Technology
        increase in intake
        approved intake
        equivalent infrastructure
        facilities
        faculty
        faculty student ratio
        infrastructure according to APH norms
        program {program}
        proposed intake {intake}
        """
    ]


    # ============================================================
    # 2. Retrieve chunks for every query
    # ============================================================

    all_chunks = []


    db = SessionLocal()

    try:

        for query in queries:

            print("\nRetrieval query:")
            print(query)


            # --------------------------------
            # Generate embedding
            # --------------------------------

            query_embedding = generate_embedding(
                query
            )


            # --------------------------------
            # Retrieve relevant chunks
            # --------------------------------

            results = similarity_search(
                db,
                query_embedding,
                top_k=10
            )


            all_chunks.extend(
                results
            )

    finally:

        db.close()


    # ============================================================
    # 3. Remove duplicate chunks
    # ============================================================

    unique_chunks = {}

    for chunk in all_chunks:

        chunk_id = chunk["id"]

        if chunk_id not in unique_chunks:

            unique_chunks[chunk_id] = chunk


    chunks = list(
        unique_chunks.values()
    )


    # ============================================================
    # 4. Sort by similarity
    # ============================================================

    chunks.sort(
        key=lambda x: float(
            x["similarity"]
        ),
        reverse=True
    )


    # ============================================================
    # 5. Keep best evidence
    # ============================================================

    chunks = chunks[:15]


    print("\n========================================")
    print("RETRIEVED AICTE CHUNKS")
    print("========================================")

    for i, chunk in enumerate(chunks):

        print(
            f"\nSOURCE {i + 1}"
        )

        print(
            "Page:",
            chunk["page_number"]
        )

        print(
            "Section:",
            chunk["section_title"]
        )

        print(
            "Similarity:",
            chunk["similarity"]
        )

        print(
            "Content:",
            chunk["content"][:500]
        )


    # ============================================================
    # 6. Send evidence to Gemini
    # ============================================================

    analysis = generate_compliance_analysis(
        institute_data,
        chunks
    )


    # ============================================================
    # 7. Prepare sources
    # ============================================================

    sources = []

    for chunk in chunks:

        sources.append({

            "id":
                chunk["id"],

            "document":
                chunk["document_name"],

            "page":
                chunk["page_number"],

            "section":
                chunk["section_title"],

            "similarity":
                round(
                    float(
                        chunk["similarity"]
                    ),
                    4
                ),

            "content":
                chunk["content"]

        })


    # ============================================================
    # 8. Return result
    # ============================================================

    return {

        "institute":
            institute_data,

        "analysis":
            analysis,

        "sources":
            sources

    }