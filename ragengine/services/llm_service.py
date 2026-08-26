import os
import time

from dotenv import load_dotenv
from google import genai


# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError(
        "GEMINI_API_KEY not found in .env file"
    )


# ============================================================
# GEMINI CLIENT
# ============================================================

client = genai.Client(
    api_key=api_key
)

MODEL_NAME = "gemini-3.6-flash"


# ============================================================
# GENERATE AICTE COMPLIANCE ANALYSIS
# ============================================================

def generate_compliance_analysis(
    institute_data,
    retrieved_chunks
):

    # ========================================================
    # PREPARE AICTE HANDBOOK CONTEXT
    # ========================================================

    context_parts = []

    for i, chunk in enumerate(retrieved_chunks):

        context_parts.append(
            f"""
============================================================
SOURCE {i + 1}
============================================================

Document:
{chunk.get("document_name", "Unknown")}

Page:
{chunk.get("page_number", "Unknown")}

Section:
{chunk.get("section_title", "Unknown")}

Similarity:
{chunk.get("similarity", "Unknown")}

AICTE HANDBOOK CONTENT:

{chunk.get("content", "")}

"""
        )

    context = "\n".join(context_parts)


    # ========================================================
    # PREPARE INSTITUTE INFORMATION
    # ========================================================

    institute_text = "\n".join(
        [
            f"{key}: {value}"
            for key, value in institute_data.items()
        ]
    )


    # ========================================================
    # COMPLIANCE PROMPT
    # ========================================================

    prompt = f"""
You are an AICTE Compliance Evaluation Engine.

Your task is to evaluate an institute against the
AICTE Approval Process Handbook using ONLY the
retrieved AICTE handbook evidence provided below.

You are NOT a general chatbot.

You are performing a regulatory compliance evaluation.

============================================================
INSTITUTE INFORMATION
============================================================

{institute_text}


============================================================
RETRIEVED AICTE HANDBOOK EVIDENCE
============================================================

{context}


============================================================
STRICT COMPLIANCE RULES
============================================================

RULE 1:
Use ONLY the retrieved AICTE handbook evidence.

RULE 2:
Do NOT use outside knowledge.

RULE 3:
Do NOT invent, assume, or estimate an AICTE requirement.

RULE 4:
When the handbook provides a numerical requirement,
use the exact numerical requirement.

RULE 5:
When the handbook provides a formula, apply the formula
exactly as stated.

RULE 6:
Compare the institute's submitted values directly
against the AICTE requirement.

RULE 7:
Every compliance or non-compliance claim must be
supported by a specific retrieved handbook source.

RULE 8:
Do NOT treat a value such as "Available" as proof
of compliance.

For example:

Institute:
Laboratory = Available

AICTE:
Laboratory must satisfy specific area/equipment/
quantity requirements.

In this situation, mark the requirement as
INSUFFICIENT_INFORMATION unless the institute has
provided the required details.

RULE 9:
Evaluate each requirement independently.

Do NOT mark the entire institute as
INSUFFICIENT_INFORMATION merely because one requirement
cannot be evaluated.

RULE 10:
If one requirement is explicitly violated, it should be
reported as NON_COMPLIANT even if another requirement
cannot be evaluated.

RULE 11:
If some requirements are satisfied while others cannot
be evaluated, use PARTIALLY_COMPLIANT.

RULE 12:
Use INSUFFICIENT_INFORMATION only when the available
evidence is insufficient to make a meaningful overall
assessment.

RULE 13:
Do not claim that AICTE will definitely approve or reject
the institute.

Instead report compliance against the retrieved
handbook requirements.


============================================================
IMPORTANT AICTE INTERPRETATION
============================================================

The retrieved handbook may contain requirements under
broader categories such as:

- Engineering and Technology
- Under Graduate Degree Programme
- Infrastructure Requirements
- Faculty Requirements
- Computer Facilities
- Laboratory Equipment
- Library Facilities
- Approved Intake

These requirements may apply to the institute's specific
program even when the exact program name does not appear
in the same paragraph.

Use the structure and terminology of the retrieved
handbook evidence when determining applicability.


============================================================
COMPLIANCE CATEGORIES
============================================================

Evaluate, where applicable:

1. Programme / Course

2. Approved Intake

3. Faculty

4. Faculty : Student Ratio

5. Faculty Cadre

6. Classrooms

7. Tutorial Rooms

8. First Year Laboratories

9. Course Laboratories

10. Laboratory Area

11. Laboratory Equipment

12. Computer Facilities

13. Computer : Student Ratio

14. Computer Laboratory

15. Internet / Bandwidth

16. Library

17. Other Infrastructure

Only evaluate categories for which relevant handbook
evidence has been retrieved.


============================================================
REQUIRED OUTPUT
============================================================

Return a detailed Markdown report using exactly this
structure:

### AICTE Compliance Analysis

#### 1. Overall Compliance Status

Choose exactly one:

**COMPLIANT**

**PARTIALLY_COMPLIANT**

**NON_COMPLIANT**

**INSUFFICIENT_INFORMATION**


#### 2. Concise Summary

Give a short explanation of the overall result.


#### 3. Requirements That Are Satisfied

For every satisfied requirement include:

- Requirement
- AICTE requirement
- Institute value
- Reason
- Source and page


#### 4. Requirements That Are Not Satisfied

For every non-compliant requirement include:

- Requirement
- AICTE requirement
- Institute value
- Difference
- Reason
- Source and page


#### 5. Missing Information

List only information that is actually necessary
to evaluate an applicable AICTE requirement.

For every missing item explain:

- What information is missing
- Which requirement it relates to
- Why it is required


#### 6. Explanation for Each Issue

Explain the comparison between the institute's
information and the retrieved AICTE requirements.

Show calculations when the handbook provides
a numerical formula.


#### 7. Relevant Evidence from the AICTE Handbook

For each major decision provide:

- Document
- Page
- Section
- Relevant handbook requirement


============================================================
FINAL SAFETY CHECK
============================================================

Before producing the answer:

1. Check every compliance claim against the retrieved
   handbook content.

2. Do not invent missing numerical requirements.

3. Do not use external AICTE knowledge.

4. If the retrieved evidence contains a specific
   requirement, use it.

5. If the institute has not provided the corresponding
   information, mark that requirement as
   INSUFFICIENT_INFORMATION.

6. Do not mark the entire institute as
   INSUFFICIENT_INFORMATION if other requirements can
   still be evaluated.

7. Give the final answer only after comparing the
   institute information with the retrieved evidence.
"""


    # ========================================================
    # CALL GEMINI
    # ========================================================

    max_retries = 3

    for attempt in range(max_retries):

        try:

            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=prompt
            )

            return response.text


        except Exception as e:

            error_message = str(e)


            # --------------------------------------------
            # Gemini temporary unavailability
            # --------------------------------------------

            if (
                "503" in error_message
                or "UNAVAILABLE" in error_message
            ):

                if attempt < max_retries - 1:

                    wait_time = 2 ** attempt

                    print(
                        f"Gemini temporarily unavailable. "
                        f"Retrying in {wait_time} seconds..."
                    )

                    time.sleep(wait_time)

                else:

                    return (
                        "LLM temporarily unavailable. "
                        "Please try again."
                    )

            else:

                raise