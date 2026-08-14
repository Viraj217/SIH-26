const API_BASE = "http://localhost:8000";

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  loadStats();
  initBlueprintScanner();
  initOcrScanner();
  initPhotoAnalyzer();
  initVideoInspector();
  initEvaluatorMatcher();
});

// ─────────────────────────────────────────────────────────────
// TAB SWITCHING LOGIC
// ─────────────────────────────────────────────────────────────
function initTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      tabContents.forEach((c) => c.classList.remove("active"));

      btn.classList.add("active");
      const targetId = btn.getAttribute("data-tab");
      const targetEl = document.getElementById(targetId);
      if (targetEl) targetEl.classList.add("active");
    });
  });
}

// ─────────────────────────────────────────────────────────────
// DASHBOARD STATS
// ─────────────────────────────────────────────────────────────
async function loadStats() {
  try {
    const res = await fetch(`${API_BASE}/api/stats`);
    if (res.ok) {
      const data = await res.json();
      document.getElementById("stat-total").innerText = Number(data.total_applications_received).toLocaleString();
      document.getElementById("stat-verified").innerText = data.manual_review_reduction_pct;
      document.getElementById("stat-deficiencies").innerText = data.deficiencies_detected;
      document.getElementById("stat-time").innerText = `${data.average_processing_time_hours} hrs`;
    }
  } catch (err) {
    console.log("Using default metrics.");
  }
}

// Helper for file drag and drop setup
function setupDropZone(dropZoneId, inputId) {
  const dropZone = document.getElementById(dropZoneId);
  const fileInput = document.getElementById(inputId);

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });

  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (e.dataTransfer.files.length) {
      fileInput.files = e.dataTransfer.files;
      updateFileLabel(dropZone, fileInput.files[0].name);
    }
  });

  fileInput.addEventListener("change", () => {
    if (fileInput.files.length) {
      updateFileLabel(dropZone, fileInput.files[0].name);
    }
  });
}

function updateFileLabel(dropZone, fileName) {
  let existing = dropZone.querySelector(".file-selected-text");
  if (!existing) {
    existing = document.createElement("p");
    existing.className = "file-selected-text";
    dropZone.appendChild(existing);
  }
  existing.innerText = `Selected: ${fileName}`;
}

// ─────────────────────────────────────────────────────────────
// 1. BLUEPRINT SCANNER (TAB 1)
// ─────────────────────────────────────────────────────────────
function initBlueprintScanner() {
  setupDropZone("blueprint-drop", "blueprint-file");
  const btn = document.getElementById("btn-scan-blueprint");
  const fileInput = document.getElementById("blueprint-file");
  const resultPanel = document.getElementById("blueprint-result");

  btn.addEventListener("click", async () => {
    if (!fileInput.files.length) {
      alert("Please select a blueprint / floor plan image first.");
      return;
    }

    btn.disabled = true;
    btn.innerText = "⏳ Running Contour Segmentation & In-Room OCR...";
    resultPanel.innerHTML = `<div class="empty-state"><span>🔄</span><p>Segmenting room compartments, reading text labels & calculating carpet area (m²)...</p></div>`;

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    try {
      const res = await fetch(`${API_BASE}/api/blueprint`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      btn.disabled = false;
      btn.innerText = "🔍 Run Spatial Area Inspection";

      if (data.error) {
        resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>${data.error}</p></div>`;
        return;
      }

      renderBlueprintResult(data, fileInput.files[0]);
    } catch (err) {
      btn.disabled = false;
      btn.innerText = "🔍 Run Spatial Area Inspection";
      resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>Failed to connect to CV backend.</p></div>`;
    }
  });
}

function renderBlueprintResult(data, file) {
  const resultPanel = document.getElementById("blueprint-result");
  const isPassed = data.overall_status === "PASSED";
  const badgeClass = isPassed ? "badge-success" : "badge-danger";
  const badgeText = isPassed ? "✅ ALL ROOMS COMPLIANT" : "⚠️ DEFICIENCIES DETECTED";

  const originalUrl = URL.createObjectURL(file);
  const annotatedUrl = `${API_BASE}${data.annotated_image_url}`;

  let roomsRows = data.rooms.map((r) => {
    const isComp = r.is_compliant;
    const tagClass = isComp ? "badge-success" : "badge-danger";
    const statusText = isComp ? "COMPLIANT" : `DEFICIENT (-${r.shortfall_m2}m²)`;

    const displayName = r.display_name || r.room_type;
    const hasOcrLabel = r.ocr_label_detected && r.ocr_label_detected !== "(No text label detected)";
    const ocrLine = hasOcrLabel
      ? `<br><small style="color:var(--accent-cyan);font-size:0.72rem;">OCR: "${r.ocr_label_detected}"</small>`
      : "";
    const classLine = hasOcrLabel
      ? `<br><small style="color:var(--text-muted);font-size:0.72rem;">AICTE Category: ${r.room_type}</small>`
      : "";
    const dimLine = r.dimension_text && r.dimension_text !== "Estimated from pixel scale"
      ? `<br><small style="color:#ffd700;font-size:0.72rem;">📐 ${r.dimension_text}</small>`
      : "";

    return `
      <tr>
        <td><strong>${r.room_id}</strong></td>
        <td><strong>${displayName}</strong>${ocrLine}${classLine}${dimLine}</td>
        <td><strong>${r.measured_area_m2} m²</strong></td>
        <td>${r.required_area_m2} m²</td>
        <td><span class="badge-tag ${tagClass}">${statusText}</span></td>
      </tr>
    `;
  }).join("");

  const scaleInfo = data.scale_calibration
    ? `<br><small style="color:var(--accent-cyan)">Scale: ${data.scale_calibration}</small>`
    : "";

  resultPanel.innerHTML = `
    <div class="result-header">
      <div>
        <h4>Spatial Area Inspection Result</h4>
        <small style="color:var(--text-muted)">Total Built Carpet Area: <strong>${data.total_carpet_area_m2} m²</strong> (${data.total_rooms_detected} rooms detected)${scaleInfo}</small>
      </div>
      <span class="result-badge ${badgeClass}">${badgeText}</span>
    </div>

    <div class="preview-grid">
      <div class="preview-box">
        <h4>Uploaded Floor Plan</h4>
        <img class="preview-img" src="${originalUrl}" alt="Original Floorplan" />
      </div>
      <div class="preview-box">
        <h4>OpenCV Area Segmentation</h4>
        <img class="preview-img" src="${annotatedUrl}" alt="Annotated Floorplan" />
      </div>
    </div>

    <table class="custom-table">
      <thead>
        <tr>
          <th>Room ID</th>
          <th>Room Category</th>
          <th>Measured Area</th>
          <th>AICTE Norm</th>
          <th>Compliance Status</th>
        </tr>
      </thead>
      <tbody>
        ${roomsRows}
      </tbody>
    </table>
  `;
}

// ─────────────────────────────────────────────────────────────
// 2. DOCUMENT OCR (TAB 2)
// ─────────────────────────────────────────────────────────────
function initOcrScanner() {
  setupDropZone("ocr-drop", "ocr-file");
  const btn = document.getElementById("btn-scan-ocr");
  const fileInput = document.getElementById("ocr-file");
  const resultPanel = document.getElementById("ocr-result");

  btn.addEventListener("click", async () => {
    if (!fileInput.files.length) {
      alert("Please select a document image first.");
      return;
    }

    btn.disabled = true;
    btn.innerText = "⏳ Deskewing, Denoising & Running OCR...";
    resultPanel.innerHTML = `<div class="empty-state"><span>🔄</span><p>Enhancing contrast & extracting regulatory text...</p></div>`;

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    try {
      const res = await fetch(`${API_BASE}/api/ocr`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      btn.disabled = false;
      btn.innerText = "⚡ Preprocess & Run OCR Verification";

      if (data.error) {
        resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>${data.error}</p></div>`;
        return;
      }

      renderOcrResult(data);
    } catch (err) {
      btn.disabled = false;
      btn.innerText = "⚡ Preprocess & Run OCR Verification";
      resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>Failed to connect to OCR service.</p></div>`;
    }
  });
}

function renderOcrResult(data) {
  const resultPanel = document.getElementById("ocr-result");
  const isVerified = data.is_verified;
  const badgeClass = isVerified ? "badge-success" : "badge-warning";
  const badgeText = isVerified ? "✅ VERIFIED COMPLIANT" : "⚠️ MANUAL REVIEW FLAGGED";

  const keywordsHtml = (data.keywords_found && data.keywords_found.length)
    ? data.keywords_found.map(k => `<span class="badge-tag badge-success" style="margin-right:6px;margin-bottom:6px;">✓ ${k}</span>`).join("")
    : `<span style="color:var(--text-muted)">No mandatory AICTE keywords detected</span>`;

  resultPanel.innerHTML = `
    <div class="result-header">
      <div>
        <h4>Document OCR & Integrity Audit</h4>
        <small style="color:var(--text-muted)">OCR Confidence: <strong>${data.ocr_confidence}%</strong> &bull; Blur Score: <strong>${data.blur_score}</strong> (${data.image_quality})</small>
      </div>
      <span class="result-badge ${badgeClass}">${badgeText}</span>
    </div>

    <div class="preview-box" style="margin-bottom: 16px;">
      <h4>OpenCV Text Region Bounding Box Overlay</h4>
      <img class="preview-img" src="${API_BASE}${data.annotated_image_url}" alt="Annotated Document" />
    </div>

    <div style="margin-bottom: 14px;">
      <h4 style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Mandatory AICTE Regulatory Terms Found</h4>
      <div style="display:flex; flex-wrap:wrap;">${keywordsHtml}</div>
    </div>

    <div style="background:var(--bg-surface-elevated); padding:14px; border-radius:var(--radius-sm); border:1px solid var(--border-color);">
      <h4 style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Extracted Text Transcript Preview</h4>
      <p style="font-size:0.82rem; color:var(--text-main); font-family:monospace; line-height:1.5;">${data.extracted_text_preview || "No text readable"}</p>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────
// 3. PHOTO ASSET DETECTOR (TAB 3)
// ─────────────────────────────────────────────────────────────
function initPhotoAnalyzer() {
  setupDropZone("photo-drop", "photo-file");
  const btn = document.getElementById("btn-scan-photo");
  const fileInput = document.getElementById("photo-file");
  const roomTypeSelect = document.getElementById("photo-room-type");
  const resultPanel = document.getElementById("photo-result");

  btn.addEventListener("click", async () => {
    if (!fileInput.files.length) {
      alert("Please select a lab/room photo first.");
      return;
    }

    btn.disabled = true;
    btn.innerText = "⏳ Running YOLOv8 Neural Inference...";
    resultPanel.innerHTML = `<div class="empty-state"><span>🔄</span><p>Detecting monitors, laptops, smart boards, and seating units...</p></div>`;

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);
    formData.append("room_type", roomTypeSelect.value);

    try {
      const res = await fetch(`${API_BASE}/api/photo`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      btn.disabled = false;
      btn.innerText = "🎯 Run Hardware & Asset Detection";

      if (data.error) {
        resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>${data.error}</p></div>`;
        return;
      }

      renderPhotoResult(data);
    } catch (err) {
      btn.disabled = false;
      btn.innerText = "🎯 Run Hardware & Asset Detection";
      resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>Failed to connect to YOLOv8 service.</p></div>`;
    }
  });
}

function renderPhotoResult(data) {
  const resultPanel = document.getElementById("photo-result");
  const isCompliant = data.is_compliant;
  const isInvalid = data.status === "INVALID_PHOTO";
  
  let badgeClass = "badge-danger";
  let badgeText = "⚠️ DEFICIENT HARDWARE";
  if (isCompliant) {
    badgeClass = "badge-success";
    badgeText = "✅ HARDWARE COMPLIANT";
  } else if (isInvalid) {
    badgeClass = "badge-warning";
    badgeText = "⚠️ INVALID PHOTO";
  }

  const imageBox = data.annotated_image_url 
    ? `<div class="preview-box" style="margin-bottom: 16px;">
         <h4>YOLOv8 Detection Overlay</h4>
         <img class="preview-img" src="${API_BASE}${data.annotated_image_url}" alt="Annotated Room" />
       </div>`
    : "";

  resultPanel.innerHTML = `
    <div class="result-header">
      <div>
        <h4>${data.room_type} — Hardware & Asset Audit</h4>
        <small style="color:var(--text-muted)">${data.aph_norm_reference}</small>
      </div>
      <span class="result-badge ${badgeClass}">${badgeText}</span>
    </div>

    ${imageBox}

    <div class="stats-bar" style="margin-bottom: 16px;">
      <div class="stat-card">
        <span class="stat-num ${isCompliant ? 'accent-green' : 'accent-amber'}">${data.detected_pcs_count}</span>
        <span class="stat-label">PCs Detected${data.interpolated_pcs ? ` (${data.interpolated_pcs} inferred)` : ''}</span>
      </div>
      <div class="stat-card">
        <span class="stat-num">${data.required_pcs_min}</span>
        <span class="stat-label">Min Required (AICTE)</span>
      </div>
      <div class="stat-card">
        <span class="stat-num accent-blue">${data.seating_capacity_estimate}</span>
        <span class="stat-label">Seating Detected</span>
      </div>
      <div class="stat-card">
        <span class="stat-num" style="color:var(--accent-cyan)">${data.detected_projectors ?? 0}</span>
        <span class="stat-label">Projectors</span>
      </div>
      <div class="stat-card">
        <span class="stat-num" style="color:${data.whiteboard_detected ? 'var(--accent-green)' : 'var(--text-muted)'}">${data.whiteboard_detected ? 'Yes' : 'No'}</span>
        <span class="stat-label">Whiteboard</span>
      </div>
      <div class="stat-card">
        <span class="stat-num ${isCompliant ? 'accent-green' : 'accent-amber'}">${isCompliant ? 'Passed' : 'Deficient'}</span>
        <span class="stat-label">Compliance</span>
      </div>
    </div>

    ${data.workstations ? `
    <div style="margin-bottom: 16px;">
      <h4 style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Workstation Clustering Analysis</h4>
      <div class="stats-bar">
        <div class="stat-card">
          <span class="stat-num accent-green">${data.workstations.complete ?? 0}</span>
          <span class="stat-label">Complete (Monitor+KB+Chair)</span>
        </div>
        <div class="stat-card">
          <span class="stat-num accent-amber">${data.workstations.partial ?? 0}</span>
          <span class="stat-label">Partial (Missing Peripherals)</span>
        </div>
        <div class="stat-card">
          <span class="stat-num" style="color:var(--text-muted)">${data.workstations.monitor_only ?? 0}</span>
          <span class="stat-label">Monitor Only</span>
        </div>
        <div class="stat-card">
          <span class="stat-num accent-blue">${data.workstations.total ?? 0}</span>
          <span class="stat-label">Total Workstations</span>
        </div>
      </div>
    </div>` : ''}

    <div style="background:var(--bg-surface-elevated); padding:12px 16px; border-radius:var(--radius-sm); border:1px solid var(--border-color); font-size:0.85rem;">
      <strong>Detection Strategy:</strong> ${data.detection_strategy ?? 'YOLO'}<br>
      <strong>Summary:</strong> ${data.evaluation_notes}
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────
// 4. VIDEO INSPECTOR (TAB 4)
// ─────────────────────────────────────────────────────────────
function initVideoInspector() {
  setupDropZone("video-drop", "video-file");
  const btn = document.getElementById("btn-scan-video");
  const fileInput = document.getElementById("video-file");
  const resultPanel = document.getElementById("video-result");

  btn.addEventListener("click", async () => {
    if (!fileInput.files.length) {
      alert("Please select a video file (.mp4, .mov) first.");
      return;
    }

    btn.disabled = true;
    btn.innerText = "⏳ Performing 2D FFT Frequency & Moire Analysis...";
    resultPanel.innerHTML = `<div class="empty-state"><span>🔄</span><p>Sampling video frames and analyzing high-frequency spectrum for monitor recording fraud...</p></div>`;

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    try {
      const res = await fetch(`${API_BASE}/api/video`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      btn.disabled = false;
      btn.innerText = "🛡️ Run FFT Anti-Spoof Inspection";

      if (data.error) {
        resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>${data.error}</p></div>`;
        return;
      }

      renderVideoResult(data);
    } catch (err) {
      btn.disabled = false;
      btn.innerText = "🛡️ Run FFT Anti-Spoof Inspection";
      resultPanel.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>Failed to connect to video inspector service.</p></div>`;
    }
  });
}

function renderVideoResult(data) {
  const resultPanel = document.getElementById("video-result");
  const isFraud = data.fraud_suspected;
  const badgeClass = isFraud ? "badge-danger" : (data.is_duration_valid ? "badge-success" : "badge-warning");

  const keyframesHtml = (data.keyframe_previews && data.keyframe_previews.length)
    ? data.keyframe_previews.map(url => `
        <div class="preview-box" style="padding:6px;">
          <img class="kf-thumb" src="${API_BASE}${url}" alt="Keyframe" />
        </div>
      `).join("")
    : "";

  resultPanel.innerHTML = `
    <div class="result-header">
      <div>
        <h4>EVC Walkthrough Forensic Audit</h4>
        <small style="color:var(--text-muted)">${data.aph_clause}</small>
      </div>
      <span class="result-badge ${badgeClass}">${data.verdict}</span>
    </div>

    <div class="stats-bar" style="margin-bottom: 16px;">
      <div class="stat-card">
        <span class="stat-num">${data.duration_minutes} min</span>
        <span class="stat-label">Clip Duration</span>
      </div>
      <div class="stat-card">
        <span class="stat-num ${isFraud ? 'accent-amber' : 'accent-green'}">${data.moire_fraud_percentage}%</span>
        <span class="stat-label">FFT Moire Pattern Score</span>
      </div>
      <div class="stat-card">
        <span class="stat-num">${data.total_frames_analyzed}</span>
        <span class="stat-label">Sampled Frames</span>
      </div>
      <div class="stat-card">
        <span class="stat-num ${isFraud ? 'accent-amber' : 'accent-green'}">${isFraud ? 'HIGH' : 'LOW'}</span>
        <span class="stat-label">Spoofing Risk</span>
      </div>
    </div>

    <div style="background:var(--bg-surface-elevated); padding:12px 16px; border-radius:var(--radius-sm); border:1px solid var(--border-color); font-size:0.85rem; margin-bottom:16px;">
      <strong>Action Recommendation:</strong> ${data.recommendation}
    </div>

    <div>
      <h4 style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">Sampled EVC Keyframes</h4>
      <div class="keyframes-row">
        ${keyframesHtml}
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────
// 5. EVALUATOR MATCHMAKER (TAB 5)
// ─────────────────────────────────────────────────────────────
function initEvaluatorMatcher() {
  const btn = document.getElementById("btn-match-evaluators");
  const disciplineSelect = document.getElementById("eval-discipline");
  const citySelect = document.getElementById("eval-city");

  btn.addEventListener("click", () => {
    runEvaluatorMatch(disciplineSelect.value, citySelect.value);
  });

  // Run initial match on page load
  runEvaluatorMatch(disciplineSelect.value, citySelect.value);
}

async function runEvaluatorMatch(discipline, city) {
  const container = document.getElementById("evaluators-list");
  container.innerHTML = `<div class="empty-state"><span>🔄</span><p>Calculating optimal evaluator ranking based on domain expertise and workload balance...</p></div>`;

  const formData = new FormData();
  formData.append("discipline", discipline);
  formData.append("applicant_city", city);

  try {
    const res = await fetch(`${API_BASE}/api/match-evaluators`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    renderEvaluatorCards(data.matched_evaluators);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><span style="color:var(--accent-red)">⚠️</span><p>Failed to load evaluators.</p></div>`;
  }
}

function renderEvaluatorCards(evaluators) {
  const container = document.getElementById("evaluators-list");
  if (!evaluators || !evaluators.length) {
    container.innerHTML = `<div class="empty-state"><p>No evaluators found.</p></div>`;
    return;
  }

  container.innerHTML = evaluators.map((ev, index) => {
    const isTop = index === 0;
    const isHeavy = (ev.active_cases / ev.max_capacity) >= 0.7;
    const progressPct = Math.round((ev.active_cases / ev.max_capacity) * 100);

    const domainsHtml = ev.domains.map(d => `<span class="domain-pill">${d}</span>`).join("");

    return `
      <div class="evaluator-card" style="${isTop ? 'border-color: var(--accent-blue); box-shadow: 0 0 16px rgba(59,130,246,0.2);' : ''}">
        <div class="eval-top">
          <div>
            <div class="eval-name">${ev.name} ${isTop ? '<span class="badge-tag badge-success" style="font-size:0.68rem; vertical-align:middle; margin-left:4px;">★ Best Match</span>' : ''}</div>
            <div class="eval-inst">${ev.designation} &bull; <strong>${ev.institution}</strong></div>
            <small style="color:var(--text-muted); font-size:0.75rem;">📍 ${ev.city}, ${ev.state} &bull; ${ev.experience_years} yrs exp</small>
          </div>
          <div class="score-badge">${ev.overall_match_score}%</div>
        </div>

        <div class="eval-domains">
          ${domainsHtml}
        </div>

        <div class="workload-bar-wrapper">
          <div class="workload-label">
            <span>Workload Capacity</span>
            <span><strong>${ev.active_cases}</strong> / ${ev.max_capacity} active audits</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${isHeavy ? 'heavy' : ''}" style="width: ${progressPct}%"></div>
          </div>
        </div>

        <button class="btn btn-primary" style="margin-top: 4px; padding: 8px 12px; font-size: 0.8rem;" onclick="alert('Assigned ${ev.name} to this application with Case ID #AICTE-2025-${Math.floor(1000 + Math.random() * 9000)}')">
          Assign Scrutiny / EVC Committee
        </button>
      </div>
    `;
  }).join("");
}
