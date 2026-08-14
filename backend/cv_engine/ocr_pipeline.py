import os
import cv2
import numpy as np

try:
    import easyocr
except ImportError:
    easyocr = None 

# Lazy-loaded singleton EasyOCR reader
_reader = None

def get_ocr_reader():
    global _reader
    if _reader is None:
        if easyocr is None:
            raise ImportError(
                "EasyOCR is not installed in the active Python interpreter. "
                "Please select the virtual environment interpreter: backend/venv/Scripts/python.exe"
            )
        _reader = easyocr.Reader(['en'], gpu=False)
    return _reader

AICTE_KEYWORDS = [
    "land area", "carpet area", "built-up area", "built up area",
    "occupancy certificate", "completion certificate", "building plan",
    "fire safety", "fire noc", "affidavit", "trust deed", "society",
    "salary", "faculty", "principal", "director", "approved intake",
    "aicte", "all india council", "board of governors", "resolution",
    "degree", "diploma", "institution", "engineering", "technology"
]

def preprocess_and_deskew(gray: np.ndarray) -> np.ndarray:
    """
    Detects document orientation angle using minAreaRect on foreground text coordinates
    and rotates the image to make text horizontal.
    """
    try:
        # Threshold to isolate dark text on light paper
        _, text_mask = cv2.threshold(gray, 200, 255, cv2.THRESH_BINARY_INV)
        coords = np.column_stack(np.where(text_mask > 0))
        
        if len(coords) > 150:
            # OpenCV minAreaRect expects points as (x, y) = (col, row)
            pts = coords[:, [1, 0]].astype(np.float32)
            rect = cv2.minAreaRect(pts)
            angle = rect[-1]

            # Normalize rotation angle
            if angle < -45.0:
                angle = -(90.0 + angle)
            elif angle > 45.0:
                angle = 90.0 - angle

            if 0.5 < abs(angle) < 35.0:
                h, w = gray.shape[:2]
                center = (w // 2, h // 2)
                M = cv2.getRotationMatrix2D(center, angle, 1.0)
                rotated = cv2.warpAffine(
                    gray, M, (w, h),
                    flags=cv2.INTER_CUBIC,
                    borderMode=cv2.BORDER_REPLICATE
                )
                return rotated
    except Exception as e:
        print(f"[OCR Deskew Warning] {e}")
    return gray

def run_ocr(image_path: str, uploads_dir: str = "uploads") -> dict:
    """
    Genuine OpenCV document pre-processing + EasyOCR text extraction pipeline.
    Calculates actual Laplacian blur variance and matches detected text against AICTE regulatory norms.
    """
    if not os.path.exists(image_path):
        return {"error": f"File not found: {image_path}"}

    img = cv2.imread(image_path)
    if img is None:
        return {"error": "Failed to decode image"}

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # 1. Genuine Sharpness/Blur Calculation via Laplacian Variance
    blur_variance = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    is_blurry = blur_variance < 80.0
    quality = "POOR (Blurry / Unclear Scan)" if is_blurry else "GOOD (Sharp Scan)"

    # 2. Document Deskew
    deskewed_gray = preprocess_and_deskew(gray)

    # 3. Denoise and Enhance Document Contrast
    denoised = cv2.fastNlMeansDenoising(deskewed_gray, h=8)
    binary = cv2.adaptiveThreshold(
        denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 25, 11
    )

    # 4. Genuine EasyOCR Execution
    reader = get_ocr_reader()
    ocr_results = reader.readtext(binary)

    extracted_lines = []
    confidences = []
    annotated = img.copy()

    for item in ocr_results:
        box, text, conf = item[0], str(item[1]).strip(), float(item[2])
        if not text:
            continue
        extracted_lines.append(text)
        confidences.append(conf)

        # Draw green bounding box around detected text lines
        pts = np.array(box, np.int32).reshape((-1, 1, 2))
        cv2.polylines(annotated, [pts], isClosed=True, color=(0, 200, 50), thickness=2)

    full_text = " ".join(extracted_lines)
    avg_confidence = round((sum(confidences) / max(len(confidences), 1)) * 100, 1)

    # 5. Dynamic Keyword Search against AICTE regulations
    lower_text = full_text.lower()
    found_keywords = [k for k in AICTE_KEYWORDS if k in lower_text]

    is_verified = (avg_confidence >= 65.0) and (not is_blurry) and (len(found_keywords) > 0)
    status = "VERIFIED" if is_verified else "FLAGGED_FOR_MANUAL_REVIEW"

    # Save Annotated Visualization
    base_name = os.path.splitext(os.path.basename(image_path))[0]
    annotated_filename = f"{base_name}_ocr_annotated.jpg"
    annotated_path = os.path.join(uploads_dir, annotated_filename)
    cv2.imwrite(annotated_path, annotated)

    return {
        "status": status,
        "is_verified": is_verified,
        "ocr_confidence": avg_confidence,
        "blur_score": round(blur_variance, 1),
        "image_quality": quality,
        "is_blurry": is_blurry,
        "total_words_extracted": len(full_text.split()),
        "keywords_found": found_keywords,
        "extracted_text_preview": full_text[:400] + ("..." if len(full_text) > 400 else "") if full_text else "No legible text found.",
        "annotated_image_url": f"/uploads/{annotated_filename}",
        "action_required": "None" if is_verified else "Document requires human evaluator review due to low confidence, blur, or missing regulatory terms."
    }
