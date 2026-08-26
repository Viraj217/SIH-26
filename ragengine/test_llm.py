from services.llm_service import generate_compliance_analysis


institute_data = """
Institute Type: Engineering College
Program: B.Tech Computer Engineering
Proposed Intake: 180 students
Faculty: 12
Location: Mumbai
"""


retrieved_chunks = [
    """
AICTE requires institutions to satisfy the prescribed faculty
requirements for the approved intake of a program.
""",

    """
Institutions must provide the required infrastructure and
laboratory facilities according to the approved program and intake.
"""
]


result = generate_compliance_analysis(
    institute_data,
    retrieved_chunks
)

print("\n" + "=" * 60)
print("AICTE COMPLIANCE ANALYSIS")
print("=" * 60)
print(result)
print("=" * 60)