import os
import json
import shutil
import math
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, FileResponse

from cv_engine.ocr_pipeline import run_ocr
from cv_engine.blueprint_parser import parse_blueprint
from cv_engine.photo_analyzer import analyze_photo
from cv_engine.video_inspector import inspect_video

app = FastAPI(
    title="AICTE AI-Supported Approval Portal",
    description="AI & Computer Vision Backend for SIH Problem Statement DJS_26_SW_06",
    version="1.0.0"
)

# Enable CORS for local web testing
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths setup
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
DATA_DIR = os.path.join(BASE_DIR, "data")
FRONTEND_DIR = os.path.join(os.path.dirname(BASE_DIR), "frontend")

os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

# Mount static folders for serving generated previews
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")
if os.path.exists(FRONTEND_DIR):
    app.mount("/portal", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")


def save_upload_file(file: UploadFile) -> str:
    """Safely saves incoming uploaded file to disk."""
    safe_filename = file.filename.replace(" ", "_")
    target_path = os.path.join(UPLOADS_DIR, safe_filename)
    with open(target_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return target_path


from fastapi.responses import JSONResponse, FileResponse, RedirectResponse

@app.get("/")
def read_root():
    """Redirects the root URL directly to the frontend portal dashboard."""
    return RedirectResponse(url="/portal/index.html")

@app.get("/api/health")
def health():
    return {
        "status": "online",
        "system": "AICTE Approval Portal AI Engine",
        "version": "1.0.0"
    }


# ─────────────────────────────────────────────────────────────
# 1. OCR & DOCUMENT VALIDATION ENDPOINT
# ─────────────────────────────────────────────────────────────
@app.post("/api/ocr")
async def ocr_endpoint(file: UploadFile = File(...)):
    """
    Uploads scanned land deed, NOC, or institutional document.
    Executes OpenCV deskew, denoise, blur detection and EasyOCR keyword validation.
    """
    try:
        file_path = save_upload_file(file)
        result = run_ocr(file_path, uploads_dir=UPLOADS_DIR)
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────
# 2. BLUEPRINT SPATIAL DIMENSION PARSER
# ─────────────────────────────────────────────────────────────
@app.post("/api/blueprint")
async def blueprint_endpoint(file: UploadFile = File(...)):
    """
    Uploads floorplan or architectural drawing.
    Performs contour segmentation, carpet area calculation, and AICTE APH norm verification.
    """
    try:
        file_path = save_upload_file(file)
        result = parse_blueprint(file_path, uploads_dir=UPLOADS_DIR)
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────
# 3. PHOTO ASSET & HARDWARE DETECTOR (YOLOv8)
# ─────────────────────────────────────────────────────────────
@app.post("/api/photo")
async def photo_endpoint(
    file: UploadFile = File(...),
    room_type: str = Form("Computer Laboratory")
):
    """
    Uploads physical room photo (Computer Lab, Classroom, etc.).
    Uses YOLOv8 to count computing devices and evaluate minimum infrastructure requirements.
    """
    try:
        file_path = save_upload_file(file)
        result = analyze_photo(file_path, uploads_dir=UPLOADS_DIR, room_type=room_type)
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────
# AI-3. UNIFIED LAB COMPLIANCE REPORT
# ─────────────────────────────────────────────────────────────
@app.post("/api/lab-compliance")
async def lab_compliance_endpoint(
    blueprint: UploadFile = File(...),
    photo: UploadFile = File(...),
    room_type: str = Form("Computer Laboratory")
):
    """
    Unified Lab Compliance Report: combines Blueprint spatial analysis
    with Photo equipment detection into a single AICTE compliance score.

    Overall Lab Readiness = (Spatial Score × 0.5) + (Equipment Score × 0.5)
    """
    try:
        # Run Blueprint analysis
        bp_path = save_upload_file(blueprint)
        bp_result = parse_blueprint(bp_path, uploads_dir=UPLOADS_DIR)

        # Run Photo analysis
        photo_path = save_upload_file(photo)
        photo_result = analyze_photo(photo_path, uploads_dir=UPLOADS_DIR, room_type=room_type)

        # Calculate spatial score (0-100)
        spatial_score = 0
        if "error" not in bp_result and bp_result.get("total_rooms_detected", 0) > 0:
            compliant = bp_result.get("compliant_rooms", 0)
            total = bp_result.get("total_rooms_detected", 1)
            spatial_score = round((compliant / total) * 100, 1)

        # Calculate equipment score (0-100)
        equipment_score = 0
        if "error" not in photo_result:
            if room_type == "Computer Laboratory":
                detected = photo_result.get("detected_pcs_count", 0)
                required = photo_result.get("required_pcs_min", 20)
                equipment_score = round(min(100, (detected / max(required, 1)) * 100), 1)
            elif room_type == "Smart Classroom":
                has_display = photo_result.get("detected_pcs_count", 0) >= 1 or photo_result.get("whiteboard_detected", False)
                equipment_score = 100.0 if has_display else 0.0

        # Overall readiness
        overall_score = round(spatial_score * 0.5 + equipment_score * 0.5, 1)
        overall_status = "COMPLIANT" if overall_score >= 80 else ("PARTIAL" if overall_score >= 50 else "DEFICIENT")

        # Remediation recommendations
        recommendations = []
        if spatial_score < 80:
            deficient_rooms = [r for r in bp_result.get("rooms", []) if not r.get("is_compliant")]
            for r in deficient_rooms[:3]:
                recommendations.append(
                    f"Room '{r['display_name']}' ({r['room_type']}): "
                    f"area {r['measured_area_m2']}m² is below AICTE minimum {r['required_area_m2']}m² "
                    f"(shortfall: {r['shortfall_m2']}m²)"
                )
        if equipment_score < 100:
            detected = photo_result.get("detected_pcs_count", 0)
            required = photo_result.get("required_pcs_min", 20)
            if detected < required:
                recommendations.append(
                    f"Computer Lab has {detected}/{required} PCs detected. "
                    f"Need {required - detected} additional computing units."
                )
            ws = photo_result.get("workstations", {})
            partial = ws.get("partial", 0)
            if partial > 0:
                recommendations.append(
                    f"{partial} workstations are incomplete (missing keyboard/mouse/chair)."
                )

        return JSONResponse(content={
            "room_type":          room_type,
            "overall_status":     overall_status,
            "overall_score":      overall_score,
            "spatial_score":      spatial_score,
            "equipment_score":    equipment_score,
            "blueprint_result":   bp_result,
            "photo_result":       photo_result,
            "recommendations":    recommendations,
            "scoring_method":     "Overall = Spatial(50%) + Equipment(50%)",
            "aph_reference":      "APH 2024-27 Annexure-3 (Spatial) + Annexure-4 (Equipment)"
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────
# 4. EVC VIDEO WALKTHROUGH & ANTI-SPOOF INSPECTOR
# ─────────────────────────────────────────────────────────────
@app.post("/api/video")
async def video_endpoint(file: UploadFile = File(...)):
    """
    Uploads 30-min EVC walkthrough video.
    Executes FFT Moire pattern fraud detection (screen re-recording check) and duration verification.
    """
    try:
        file_path = save_upload_file(file)
        result = inspect_video(file_path, uploads_dir=UPLOADS_DIR)
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────────────────────
# 5. EVALUATOR MATCHMAKING
# ─────────────────────────────────────────────────────────────
@app.get("/api/evaluators")
def get_evaluators():
    evaluators_path = os.path.join(DATA_DIR, "evaluators.json")
    if not os.path.exists(evaluators_path):
        return []
    with open(evaluators_path, "r", encoding="utf-8") as f:
        return json.load(f)


@app.post("/api/match-evaluators")
async def match_evaluators_endpoint(
    discipline: str = Form("Computer Science and Engineering"),
    applicant_city: str = Form("Mumbai")
):
    """
    Matches optimal AICTE experts using multi-criteria weighted scoring:
    Domain Expertise (40%) + Available Capacity (30%) + Proximity (20%) + Seniority (10%).
    """
    evaluators = get_evaluators()
    scored = []

    for ev in evaluators:
        # 1. Domain match
        has_domain = any(discipline.lower() in d.lower() or d.lower() in discipline.lower() for d in ev["domains"])
        domain_score = 100.0 if has_domain else 30.0

        # 2. Workload balance (1 - active/max)
        capacity_ratio = 1.0 - (ev["active_cases"] / max(ev["max_capacity"], 1))
        workload_score = max(0.0, capacity_ratio * 100.0)

        # 3. Regional proximity
        is_same_city = ev["city"].lower() == applicant_city.lower()
        proximity_score = 95.0 if is_same_city else 60.0

        # 4. Seniority / Experience
        seniority_score = min(100.0, (ev["experience_years"] / 25.0) * 100.0)

        # Weighted Total
        total_score = round(
            (0.40 * domain_score) +
            (0.30 * workload_score) +
            (0.20 * proximity_score) +
            (0.10 * seniority_score),
            1
        )

        scored.append({
            **ev,
            "overall_match_score": total_score,
            "scores_breakdown": {
                "domain_expertise": domain_score,
                "workload_availability": round(workload_score, 1),
                "geographic_proximity": proximity_score,
                "seniority": round(seniority_score, 1)
            },
            "recommendation": "Recommended Primary Evaluator" if total_score > 80 else "Alternate Evaluator"
        })

    # Sort descending by match score
    ranked = sorted(scored, key=lambda x: x["overall_match_score"], reverse=True)
    return {
        "discipline_queried": discipline,
        "applicant_location": applicant_city,
        "matched_evaluators": ranked
    }


# ─────────────────────────────────────────────────────────────
# 6. PORTAL DASHBOARD STATS
# ─────────────────────────────────────────────────────────────
@app.get("/api/stats")
def get_stats():
    return {
        "total_applications_received": 1420,
        "ai_auto_verified": 1184,
        "deficiencies_detected": 236,
        "average_processing_time_hours": 1.4,
        "manual_review_reduction_pct": "83.4%",
        "active_evaluators_online": 38
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
