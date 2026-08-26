const API_BASE_URL = "http://127.0.0.1:8000";

// Helper selector
const $ = (selector) => document.querySelector(selector);

// Example data payload specified in requirements
const EXAMPLE_DATA = {
  institute_name: "ABC Institute of Technology",
  program: "Computer Engineering",
  proposed_intake: 60,
  faculty_count: 10,
  laboratory_space: "Adequate laboratory space is available for the proposed intake, including first-year laboratories and program-specific laboratories.",
  computer_infrastructure: "60 computers with internet connectivity and a dedicated computer centre are available.",
  library_facilities: "The institute has a central library with sufficient books, journals, digital resources, reading space, and seating capacity for students.",
  administrative_amenities_areas: "The institute has administrative offices, faculty rooms, student amenities, common facilities, and other required administrative and supporting areas."
};

// HTML escaping helper
function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Inline formatting for markdown bold/italic
function inlineFormatting(text) {
  let html = escapeHtml(text);
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__(.*?)__/g, "<strong>$1</strong>");
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");
  return html;
}

// Format markdown/string analysis into clean HTML
function renderAnalysis(analysis) {
  if (!analysis) return "<p>No compliance analysis was returned by the backend.</p>";
  
  if (typeof analysis === "object") {
    return `<div class="analysis-object">
      ${Object.entries(analysis).map(([key, value]) => `
        <div class="analysis-row">
          <b>${escapeHtml(key.replace(/_/g, " "))}</b>
          <span>${escapeHtml(typeof value === "object" ? JSON.stringify(value) : value)}</span>
        </div>
      `).join("")}
    </div>`;
  }

  const blocks = String(analysis).split(/\n\s*\n/);
  return blocks.map(block => {
    const text = block.trim();
    if (!text) return "";

    if (text.startsWith("### ")) {
      return `<h4>${inlineFormatting(text.slice(4))}</h4>`;
    }
    if (text.startsWith("## ")) {
      return `<h3>${inlineFormatting(text.slice(3))}</h3>`;
    }
    if (text.startsWith("# ")) {
      return `<h2>${inlineFormatting(text.slice(2))}</h2>`;
    }

    const lines = text.split("\n");
    if (lines.every(line => /^\s*[\*\-\•]\s+/.test(line))) {
      const items = lines.map(l => `<li>${inlineFormatting(l.replace(/^\s*[\*\-\•]\s+/, ""))}</li>`).join("");
      return `<ul>${items}</ul>`;
    }
    if (lines.every(line => /^\s*\d+[\.\)]\s+/.test(line))) {
      const items = lines.map(l => `<li>${inlineFormatting(l.replace(/^\s*\d+[\.\)]\s+/, ""))}</li>`).join("");
      return `<ol>${items}</ol>`;
    }

    return `<p>${inlineFormatting(text).replace(/\n/g, "<br>")}</p>`;
  }).join("");
}

// Toast notification helper
function showToast(message) {
  const toastNode = $("#toast");
  if (!toastNode) return;
  toastNode.textContent = message;
  toastNode.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toastNode.classList.remove("show");
  }, 3500);
}

// Backend status checker
async function checkBackendStatus() {
  const sidebarDot = $("#sidebar-dot");
  const sidebarStatus = $("#sidebar-status");
  const headerDot = $("#header-dot");
  const headerStatusText = $("#header-status-text");

  try {
    const response = await fetch(`${API_BASE_URL}/`, { method: "GET" });
    if (response.ok) {
      if (sidebarDot) sidebarDot.className = "status-dot online";
      if (sidebarStatus) sidebarStatus.textContent = "ONLINE";
      if (headerDot) headerDot.className = "status-dot online";
      if (headerStatusText) headerStatusText.textContent = "API CONNECTED";
    } else {
      throw new Error("API returned non-OK status");
    }
  } catch (error) {
    console.warn("Backend status check failed:", error);
    if (sidebarDot) sidebarDot.className = "status-dot offline";
    if (sidebarStatus) sidebarStatus.textContent = "OFFLINE";
    if (headerDot) headerDot.className = "status-dot offline";
    if (headerStatusText) headerStatusText.textContent = "API OFFLINE";
  }
}

// Sidebar / Tab Switcher
function switchPage(page) {
  const searchPage = $("#search-page");
  const evaluationPage = $("#evaluation-page");
  const navSearch = $("#nav-search");
  const navEvaluation = $("#nav-evaluation");

  if (page === "search") {
    if (searchPage) searchPage.hidden = false;
    if (evaluationPage) evaluationPage.hidden = true;
    if (navSearch) navSearch.classList.add("active");
    if (navEvaluation) navEvaluation.classList.remove("active");
  } else if (page === "evaluation") {
    if (searchPage) searchPage.hidden = true;
    if (evaluationPage) evaluationPage.hidden = false;
    if (navSearch) navSearch.classList.remove("active");
    if (navEvaluation) navEvaluation.classList.add("active");
  }

  // Close mobile sidebar if open
  $("#sidebar")?.classList.remove("open");
}

// Similarity percentage formatter
function formatSimilarity(sim) {
  const num = Number(sim);
  if (!Number.isFinite(num)) return "0.0% MATCH";
  const percentage = num <= 1 ? num * 100 : num;
  return `${percentage.toFixed(1)}% MATCH`;
}

// Render individual evidence card
function renderEvidenceCard(source, index) {
  const sourceNumber = String(index + 1).padStart(2, "0");
  const docName = source.document || "AICTE Approval Process Handbook 2024-2027";
  const pageNum = source.page ?? "N/A";
  const sectionTitle = source.section || "General Norms";
  const matchPercentage = formatSimilarity(source.similarity);
  const content = source.content || "";

  return `
    <div class="evidence-card">
      <div class="evidence-card-header">
        <div>
          <span class="source-tag">SOURCE ${sourceNumber}</span>
          <h4 class="document-title">${escapeHtml(docName)}</h4>
        </div>
        <span class="similarity-badge">${matchPercentage}</span>
      </div>
      <div class="evidence-meta">
        <span class="evidence-meta-item">Page: <strong>${escapeHtml(pageNum)}</strong></span>
        <span class="evidence-meta-item">Section: <strong>${escapeHtml(sectionTitle)}</strong></span>
      </div>
      <div class="evidence-content">${escapeHtml(content)}</div>
    </div>
  `;
}

// Search workflow logic
async function runSearch() {
  const queryInput = $("#query");
  const query = queryInput ? queryInput.value.trim() : "";

  if (!query) {
    showToast("Please enter a search query.");
    return;
  }

  const searchButton = $("#search-button");
  const resultsContainer = $("#search-results-list");
  const resultsHeader = $("#results-header");
  const resultsCountText = $("#results-count-text");

  // Loading state
  if (searchButton) {
    searchButton.disabled = true;
    searchButton.innerHTML = "<span>Searching AICTE Handbook...</span>";
  }

  if (resultsHeader) resultsHeader.hidden = true;
  if (resultsContainer) {
    resultsContainer.innerHTML = `
      <div class="loading-box">
        <div class="loading-spinner"></div>
        <h3>Searching AICTE Handbook...</h3>
        <p>Retrieving relevant regulatory evidence...</p>
      </div>
    `;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ question: query })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.detail || `Server error ${response.status}`);
    }

    const data = await response.json();
    renderSearchResults(data);
  } catch (error) {
    console.error("Search request failed:", error);
    if (resultsContainer) {
      resultsContainer.innerHTML = `
        <div class="error-box">
          <h3>Search Failed</h3>
          <p>Unable to retrieve AICTE handbook evidence. Please check that the RAG backend is running.</p>
        </div>
      `;
    }
  } finally {
    if (searchButton) {
      searchButton.disabled = false;
      searchButton.innerHTML = "<span>Search AICTE Handbook</span>";
    }
  }
}

// Render search results UI
function renderSearchResults(data) {
  const resultsHeader = $("#results-header");
  const resultsCountText = $("#results-count-text");
  const resultsContainer = $("#search-results-list");

  const results = Array.isArray(data.results) ? data.results : [];

  if (resultsHeader) resultsHeader.hidden = false;
  if (resultsCountText) {
    resultsCountText.textContent = `${results.length} RELEVANT CHUNKS`;
  }

  if (resultsContainer) {
    if (results.length === 0) {
      resultsContainer.innerHTML = `
        <div class="card" style="text-align: center; color: var(--text-secondary);">
          <p>No relevant AICTE handbook chunks found for this query.</p>
        </div>
      `;
    } else {
      resultsContainer.innerHTML = results.map(renderEvidenceCard).join("");
    }
  }
}

// Clear Search workflow
function clearSearch() {
  const queryInput = $("#query");
  const resultsHeader = $("#results-header");
  const resultsContainer = $("#search-results-list");

  if (queryInput) queryInput.value = "";
  if (resultsHeader) resultsHeader.hidden = true;
  if (resultsContainer) resultsContainer.innerHTML = "";
  showToast("Search cleared.");
}

// Load Example Data into evaluation form
function loadExampleData() {
  $("#institute-name").value = EXAMPLE_DATA.institute_name;
  $("#program").value = EXAMPLE_DATA.program;
  $("#proposed-intake").value = EXAMPLE_DATA.proposed_intake;
  $("#faculty-count").value = EXAMPLE_DATA.faculty_count;
  $("#laboratory-space").value = EXAMPLE_DATA.laboratory_space;
  $("#computer-infrastructure").value = EXAMPLE_DATA.computer_infrastructure;
  $("#library-facilities").value = EXAMPLE_DATA.library_facilities;
  $("#administrative-amenities").value = EXAMPLE_DATA.administrative_amenities_areas;
  showToast("Example institute data loaded.");
}

// Clear Evaluation workflow
function clearEvaluation() {
  const form = $("#evaluation-form");
  if (form) form.reset();
  const evaluationContainer = $("#evaluation-container");
  if (evaluationContainer) evaluationContainer.innerHTML = "";
  showToast("Evaluation form cleared.");
}

// Institute Evaluation workflow logic
async function runEvaluation(event) {
  if (event) event.preventDefault();

  const instituteName = $("#institute-name").value.trim();
  const program = $("#program").value.trim();
  const proposedIntakeVal = $("#proposed-intake").value.trim();
  const facultyCountVal = $("#faculty-count").value.trim();
  const laboratorySpace = $("#laboratory-space").value.trim();
  const computerInfrastructure = $("#computer-infrastructure").value.trim();
  const libraryFacilities = $("#library-facilities").value.trim();
  const administrativeAmenitiesAreas = $("#administrative-amenities").value.trim();

  // Validation
  if (!program || proposedIntakeVal === "" || facultyCountVal === "") {
    showToast("Please fill in Program, Proposed Intake, and Faculty Count.");
    return;
  }

  const proposedIntake = Number(proposedIntakeVal);
  const facultyCount = Number(facultyCountVal);

  if (isNaN(proposedIntake) || proposedIntake <= 0) {
    showToast("Please enter a valid positive number for Proposed Intake.");
    return;
  }

  if (isNaN(facultyCount) || facultyCount < 0) {
    showToast("Please enter a valid non-negative number for Faculty Count.");
    return;
  }

  const payload = {
    institute_name: instituteName || "ABC Institute of Technology",
    program: program,
    proposed_intake: proposedIntake,
    faculty_count: facultyCount,
    laboratory_space: laboratorySpace,
    computer_infrastructure: computerInfrastructure,
    library_facilities: libraryFacilities,
    administrative_amenities_areas: administrativeAmenitiesAreas
  };

  const evaluateButton = $("#evaluate-button");
  const evaluationContainer = $("#evaluation-container");

  // Loading state
  if (evaluateButton) {
    evaluateButton.disabled = true;
    evaluateButton.innerHTML = "<span>Running Compliance Evaluation...</span>";
  }

  if (evaluationContainer) {
    evaluationContainer.innerHTML = `
      <div class="loading-box">
        <div class="loading-spinner"></div>
        <h3>Running Compliance Evaluation...</h3>
        <p>Retrieving AICTE regulatory evidence<br>Generating compliance assessment</p>
      </div>
    `;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/evaluate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.detail || `Server error ${response.status}`);
    }

    const data = await response.json();
    renderEvaluationResults(data, payload);
  } catch (error) {
    console.error("Evaluation request failed:", error);
    if (evaluationContainer) {
      evaluationContainer.innerHTML = `
        <div class="error-box">
          <h3>Evaluation Failed</h3>
          <p>Unable to complete the AICTE compliance evaluation. Please verify the submitted data and confirm that the RAG backend is running.</p>
        </div>
      `;
    }
  } finally {
    if (evaluateButton) {
      evaluateButton.disabled = false;
      evaluateButton.innerHTML = "<span>Evaluate Compliance</span>";
    }
  }
}

// Render Evaluation Results UI
function renderEvaluationResults(data, submittedPayload) {
  const evaluationContainer = $("#evaluation-container");
  if (!evaluationContainer) return;

  const institute = data.institute || submittedPayload;
  const analysis = data.analysis;
  const sources = Array.isArray(data.sources) ? data.sources : [];

  const summaryHtml = `
    <div class="summary-card">
      <div class="summary-card-eyebrow">INSTITUTE</div>
      <div class="summary-card-title">${escapeHtml(institute.institute_name || "ABC Institute of Technology")}</div>
      
      <div class="summary-grid">
        <div>
          <div class="summary-item-label">Program</div>
          <div class="summary-item-value">${escapeHtml(institute.program || "Computer Engineering")}</div>
        </div>
        <div>
          <div class="summary-item-label">Proposed Intake</div>
          <div class="summary-item-value">${escapeHtml(institute.proposed_intake ?? "60")}</div>
        </div>
        <div>
          <div class="summary-item-label">Faculty Count</div>
          <div class="summary-item-value">${escapeHtml(institute.faculty_count ?? "10")}</div>
        </div>
      </div>
    </div>
  `;

  const assessmentHtml = `
    <div class="assessment-card">
      <div class="assessment-card-title">AI COMPLIANCE ASSESSMENT</div>
      <div class="assessment-body">
        ${renderAnalysis(analysis)}
      </div>
    </div>
  `;

  const evidenceHtml = `
    <div class="supporting-evidence-section">
      <h3 class="supporting-evidence-title">SUPPORTING AICTE EVIDENCE</h3>
      <div class="evidence-list">
        ${sources.length > 0 
          ? sources.map((src, idx) => renderEvidenceCard(src, idx)).join("")
          : `<div class="card" style="text-align: center; color: var(--text-secondary);"><p>No supporting evidence sources returned.</p></div>`
        }
      </div>
    </div>
  `;

  evaluationContainer.innerHTML = summaryHtml + assessmentHtml + evidenceHtml;
}

// Event Listeners Initialization
document.addEventListener("DOMContentLoaded", () => {
  // Navigation tabs
  $("#nav-search")?.addEventListener("click", () => switchPage("search"));
  $("#nav-evaluation")?.addEventListener("click", () => switchPage("evaluation"));

  // Mobile menu button
  $("#menu-button")?.addEventListener("click", () => {
    $("#sidebar")?.classList.toggle("open");
  });

  // Search actions
  $("#search-button")?.addEventListener("click", runSearch);
  $("#clear-search")?.addEventListener("click", clearSearch);

  // Evaluation actions
  $("#evaluation-form")?.addEventListener("submit", runEvaluation);
  $("#load-example")?.addEventListener("click", loadExampleData);
  $("#clear-evaluation")?.addEventListener("click", clearEvaluation);

  // Backend status check on load and periodically (every 30 seconds)
  checkBackendStatus();
  setInterval(checkBackendStatus, 30000);
});
