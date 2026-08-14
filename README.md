# AICTE AI-Supported Smart Approval Portal
> **SIH Problem Statement DJS_26_SW_06**  
> An automated, high-precision computer vision and deep learning inspection engine designed to audit and verify educational institution infrastructure compliance under the **AICTE Approval Process Handbook (APH 2024-27)**.

---

## 🌟 Key Features & Core Engines

The system is built as a modular computer vision suite containing five specialized inspection engines, unified by a real-time analytics dashboard.

### 1. Blueprint & Area Scanner (`blueprint_parser.py`)
Automatically parses 2D floor plans and checks carpet area norms against **APH 2024-27 Annexure-3**:
*   **HSV-Based Wall Segmentation:** Separates rooms on both black-and-white drawings and colored CAD layouts.
*   **Sauvola Local Binarization:** Preprocesses photographed plans to eliminate shadows, glare, and uneven illumination.
*   **Multi-Anchor Scale Calibration:** Automatically computes the scale (meters per pixel) by matching OCR dimensions, scanning for bottom scale legends (e.g. `Scale 1:100`), or detecting standard doorway opening gaps (`0.9m`).
*   **OCR Bounding Bins:** Crops rooms individually and uses **EasyOCR** with built-in character repair algorithms to map exact room names and dimensions (e.g. `27'-0" x 30'-0"` -> `75.2m²`).

### 2. Photo Asset & Lab Counter (`photo_analyzer.py`)
Counts hardware infrastructure inside facility images to satisfy **APH 2024-27 Annexure-4** requirements:
*   **SAHI Sliced Inference:** Cuts high-resolution images into dynamic overlapping slices to detect small items (like mice or monitors in back rows).
*   **Inference Model:** Uses **YOLOv8x (Extra Large)** for state-of-the-art recall in dense environments.
*   **Depth-Band Perspective Zoom:** Segments the photo into Near, Mid, and Far zones, applying a 2.5× zoom to the back rows to combat vanishing point scale reduction.
*   **Grid Coordinate Interpolation:** Detects patterns in monitor layout grids to infer and add counts for monitors that are partially occluded.
*   **Workstation Clustering:** Automatically clusters screens, keyboards, mice, and chairs into workstations, reporting complete vs. partial setups.
*   **Smartboard Detection:** Scans the upper half of classrooms using color range HSV masking to detect projection screens or smartboards.

### 3. Document OCR & Integrity Audit (`ocr_pipeline.py`)
Scans land deeds, NOCs, and affidavits to confirm institutional details:
*   **Deskewing:** Fits bounding boxes around detected text blocks using OpenCV minimum area rectangles and rotates the page to align text horizontally.
*   **Laplacian Variance Sharpness:** Rejects blurry photos (Laplacian score `< 80.0`) to avoid poor quality scans.
*   **Regulatory Validation:** Matches extracted text against standard legal keywords required by AICTE rules.

### 4. EVC Video Walkthrough & Forensic Check (`video_inspector.py`)
Audits the 30-minute walkthrough video recorded by inspectors:
*   **2D FFT Spectral Analysis:** Computes Fast Fourier Transforms on sample frames. Re-recordings of digital screen playback show distinct high-frequency grid interference (Moire patterns). The engine flags suspect frames.
*   **Keyframe Extraction:** Extracts keyframes showing time stamp watermark overlays for inspector review.

### 5. Unified Lab Compliance (New Endpoint)
Combines spatial area data (from blueprints) and hardware asset verification (from photos) into a single unified report, calculating an **Overall Lab Readiness Score** with automated recommendations.

---

## 🛠️ System Architecture

```
                       ┌────────────────────────┐
                       │   HTML5 / CSS3 / JS    │  (Web Dashboard)
                       └───────────┬────────────┘
                                   │  HTTP Requests
                                   ▼
                       ┌────────────────────────┐
                       │    FastAPI Backend     │  (main.py)
                       └───────────┬────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│Blueprint Parser │       │  Photo Analyzer │       │ Video Inspector │
│(OpenCV+EasyOCR) │       │   (YOLOv8x+NMS) │       │ (FFT Anti-Spoof)│
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

---

## 🚀 Setup & Installation Guide

This setup guide is written for a **Windows** environment, matching the workspace configuration.

### Prerequisites
*   Python 3.10 or higher installed.
*   Git (optional).
*   Visual Studio C++ Build Tools (required for PyTorch and certain image utilities).

---

### Step 1: Create Virtual Environment
Open PowerShell inside the project directory:
```powershell
# Navigate to the backend folder
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1
```

### Step 2: Install Backend Dependencies
With the virtual environment activated, install the required packages:
```powershell
pip install --upgrade pip
pip install fastapi uvicorn python-multipart ultralytics sahi easyocr numpy opencv-python-headless
```
> **Note:** The `ultralytics` package will automatically download the PyTorch libraries. This installation might take a few minutes.

### Step 3: Run the Server
Start the FastAPI server:
```powershell
uvicorn main:app --reload --port 8000
```
Upon launching:
*   FastAPI will initialize and serve the app at `http://localhost:8000`.
*   The backend will automatically mount and serve the frontend files at `http://localhost:8000/portal/index.html`.

---

## 💻 Running the Portal Dashboard

1.  Open your browser and navigate to:
    ```
    http://localhost:8000/portal/index.html
    ```
2.  Select the desired tab from the navigation bar:
    *   **Blueprint & Area Scanner:** Upload a floor plan (grayscale or color) to run boundary audits.
    *   **Document OCR:** Upload land deeds or NOC certificates to check readability and keyword matches.
    *   **Photo Asset & Lab Counter:** Upload facility pictures to run high-resolution YOLOv8 counts. *(Note: The YOLOv8x weights file (~130MB) will auto-download on your very first upload request and cache locally).*
    *   **Unified Lab Compliance:** Upload a blueprint and lab photo together to check spatial-equipment readiness.
    *   **EVC Video Check:** Upload a walkthrough video to inspect Moire pattern recording fraud.

---

## 📂 Project Directory Structure

```
SIH/
│
├── frontend/                     # Web Portal Interface
│   ├── index.html                # Main Dashboard UI
│   ├── app.js                    # Web request logic & rendering
│   ├── style.css                 # Dark-mode UI styling
│   └── uploads/                  # Symbolic placeholder
│
├── backend/                      # FastAPI Python Backend
│   ├── main.py                   # API router & middleware
│   │
│   ├── cv_engine/                # Computer Vision modules
│   │   ├── ocr_pipeline.py       # Document deskew & EasyOCR scanner
│   │   ├── blueprint_parser.py   # Area contour parsing & scaling
│   │   ├── photo_analyzer.py     # YOLOv8x SAHI object detector
│   │   └── video_inspector.py    # Moire FFT anti-spoof checks
│   │
│   └── uploads/                  # Destination for uploaded & annotated files
│
└── README.md                     # Setup guide and info
```
# SIH-26
