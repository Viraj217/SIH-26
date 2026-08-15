const API_URL =
    "http://127.0.0.1:8000";


function showAssessment() {

    document
        .getElementById("assessmentPage")
        .classList.remove("hidden");


    document
        .getElementById("searchPage")
        .classList.add("hidden");


    updateNavigation(0);

}


function showSearch() {

    document
        .getElementById("assessmentPage")
        .classList.add("hidden");


    document
        .getElementById("searchPage")
        .classList.remove("hidden");


    updateNavigation(1);

}


function updateNavigation(activeIndex) {

    const buttons =
        document.querySelectorAll(
            ".nav-item"
        );


    buttons.forEach(
        (button, index) => {

            button.classList.toggle(
                "active",
                index === activeIndex
            );

        }
    );

}


/* ==========================================
   INSTITUTE ASSESSMENT
   ========================================== */


async function assessInstitute() {

    const button =
        document.getElementById(
            "assessButton"
        );


    const instituteName =
        document.getElementById(
            "instituteName"
        ).value.trim();


    const program =
        document.getElementById(
            "program"
        ).value.trim();


    const intake =
        document.getElementById(
            "intake"
        ).value;


    const faculty =
        document.getElementById(
            "faculty"
        ).value;


    const qualifiedFaculty =
        document.getElementById(
            "qualifiedFaculty"
        ).value;


    const labs =
        document.getElementById(
            "labs"
        ).value;


    const libraryBooks =
        document.getElementById(
            "libraryBooks"
        ).value;


    const builtUpArea =
        document.getElementById(
            "builtUpArea"
        ).value;


    const additionalInfo =
        document.getElementById(
            "additionalInfo"
        ).value.trim();


    if (!instituteName || !program) {

        alert(
            "Please enter the institute name and program."
        );

        return;

    }


    const profile = {

        institute_name:
            instituteName,

        program:
            program,

        intake:
            Number(intake) || null,

        faculty:
            Number(faculty) || null,

        qualified_faculty:
            Number(qualifiedFaculty) || null,

        laboratories:
            Number(labs) || null,

        library_books:
            Number(libraryBooks) || null,

        built_up_area:
            Number(builtUpArea) || null,

        additional_information:
            additionalInfo

    };


    const resultsContainer =
        document.getElementById(
            "assessmentResults"
        );


    button.disabled = true;

    button.innerHTML =
        "Searching AICTE Handbook...";


    resultsContainer.innerHTML = `
        <div class="loading">
            Searching relevant AICTE requirements...
        </div>
    `;


    try {

        /*
         * For now we convert the institute
         * information into a semantic search query.
         */

        const query = `

            AICTE approval requirements for

            Institute:
            ${profile.institute_name}

            Program:
            ${profile.program}

            Proposed intake:
            ${profile.intake}

            Total faculty:
            ${profile.faculty}

            Qualified faculty:
            ${profile.qualified_faculty}

            Laboratories:
            ${profile.laboratories}

            Library books:
            ${profile.library_books}

            Built-up area:
            ${profile.built_up_area}

            Additional information:
            ${profile.additional_information}

        `;


        const response =
            await fetch(
                `${API_URL}/search`,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        question:
                            query

                    })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Backend request failed."
            );

        }


        displayAssessmentResults(
            profile,
            data.results || []
        );


    } catch (error) {

        console.error(error);


        resultsContainer.innerHTML = `

            <div class="result-card">

                <strong>
                    Unable to perform assessment
                </strong>

                <p class="content">

                    ${error.message}

                </p>

                <p class="content">

                    Make sure your FastAPI
                    server is running on
                    port 8000.

                </p>

            </div>

        `;

    } finally {

        button.disabled = false;

        button.innerHTML =
            "Assess Compliance <span>→</span>";

    }

}


/* ==========================================
   DISPLAY ASSESSMENT
   ========================================== */


function displayAssessmentResults(
    profile,
    results
) {

    const container =
        document.getElementById(
            "assessmentResults"
        );


    if (results.length === 0) {

        container.innerHTML = `

            <div class="result-card">

                <h3>
                    No relevant AICTE requirements found
                </h3>

                <p class="content">

                    Try providing more specific
                    institute information.

                </p>

            </div>

        `;

        return;

    }


    let html = `

        <div class="compliance-note">

            <strong>
                AI-Assisted Assessment
            </strong>

            <br><br>

            The results below show AICTE handbook
            provisions relevant to the information
            provided by your institute.

            <br><br>

            This is a preliminary compliance
            assessment and is <strong>not</strong>
            an official AICTE approval decision.

        </div>


        <div class="result-summary">

            <div class="summary-card">

                <div class="number">
                    ${results.length}
                </div>

                <div class="label">
                    Relevant Requirements
                </div>

            </div>


            <div class="summary-card">

                <div class="number">
                    ${profile.intake || "—"}
                </div>

                <div class="label">
                    Proposed Intake
                </div>

            </div>


            <div class="summary-card">

                <div class="number">
                    ${profile.faculty || "—"}
                </div>

                <div class="label">
                    Total Faculty
                </div>

            </div>

        </div>


        <h2>
            Relevant AICTE Requirements
        </h2>

    `;


    results.forEach(
        (result, index) => {

            html += `

                <div class="result-card">

                    <div class="result-header">

                        <div class="result-title">

                            Requirement ${index + 1}

                        </div>


                        <div class="similarity">

                            Similarity:
                            ${result.similarity}

                        </div>

                    </div>


                    <div class="source">

                        📄
                        ${escapeHtml(
                            result.document
                        )}

                        &nbsp; | &nbsp;

                        Page
                        ${result.page}

                    </div>


                    <div class="content">

                        ${escapeHtml(
                            result.content
                        )}

                    </div>

                </div>

            `;

        }
    );


    container.innerHTML = html;

}


/* ==========================================
   HANDBOOK SEARCH
   ========================================== */


async function searchHandbook() {

    const question =
        document.getElementById(
            "searchQuestion"
        ).value.trim();


    const container =
        document.getElementById(
            "searchResults"
        );


    if (!question) {

        alert(
            "Please enter a question."
        );

        return;

    }


    container.innerHTML = `

        <div class="loading">

            Searching AICTE handbook...

        </div>

    `;


    try {

        const response =
            await fetch(
                `${API_URL}/search`,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        question:
                            question

                    })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Search failed."
            );

        }


        if (
            !data.results ||
            data.results.length === 0
        ) {

            container.innerHTML = `

                <div class="result-card">

                    No relevant information found.

                </div>

            `;

            return;

        }


        let html = "";


        data.results.forEach(
            (result, index) => {

                html += `

                    <div class="result-card">

                        <div class="result-header">

                            <div class="result-title">

                                Result ${index + 1}

                            </div>


                            <div class="similarity">

                                Similarity:
                                ${result.similarity}

                            </div>

                        </div>


                        <div class="source">

                            📄
                            ${escapeHtml(
                                result.document
                            )}

                            &nbsp; | &nbsp;

                            Page
                            ${result.page}

                        </div>


                        <div class="content">

                            ${escapeHtml(
                                result.content
                            )}

                        </div>

                    </div>

                `;

            }
        );


        container.innerHTML = html;


    } catch (error) {

        container.innerHTML = `

            <div class="result-card">

                <strong>
                    Search failed
                </strong>

                <p class="content">
                    ${error.message}
                </p>

            </div>

        `;

    }

}


/* ==========================================
   SECURITY
   ========================================== */


function escapeHtml(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text || "";


    return div.innerHTML;

}