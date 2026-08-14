"""
photo_analyzer.py — AICTE Infrastructure Photo Analyzer

Improvements implemented:
  QW-1 : YOLOv8x (extra-large) model for maximum accuracy
  QW-2 : Adaptive SAHI slice size based on image resolution
  QW-3 : Projector vs Monitor classifier (position + aspect + context)
  CF-4 : Workstation spatial clustering (monitor + keyboard + chair groups)
  CF-5 : Whiteboard / Smart Display detection (pure OpenCV)
  AI-1 : Row/grid detection for interpolating missed monitors
  AI-2 : Depth-band perspective inference (zoom far rows)
"""

import os
import cv2
import numpy as np
from collections import defaultdict

_yolo_model = None
_sahi_model = None


# ─────────────────────────────────────────────────────────────
# Model loading
# ─────────────────────────────────────────────────────────────

def get_yolo_model():
    """Load raw ultralytics YOLOv8x model for fallback."""
    global _yolo_model
    if _yolo_model is None:
        try:
            from ultralytics import YOLO
            _yolo_model = YOLO("yolov8x.pt")  # QW-1: extra-large model
        except Exception as e:
            print(f"[PhotoAnalyzer] YOLO load error: {e}")
    return _yolo_model


def get_sahi_model():
    """Load SAHI-wrapped YOLOv8x model for sliced inference."""
    global _sahi_model
    if _sahi_model is None:
        try:
            from sahi import AutoDetectionModel
            _sahi_model = AutoDetectionModel.from_pretrained(
                model_type="ultralytics",
                model_path="yolov8x.pt",  # QW-1: extra-large model
                confidence_threshold=0.18,
                device="cpu",
            )
        except Exception as e:
            print(f"[PhotoAnalyzer] SAHI load error: {e}")
    return _sahi_model


# ─────────────────────────────────────────────────────────────
# Constants
# ─────────────────────────────────────────────────────────────

AICTE_PHOTO_NORMS = {
    "Computer Laboratory": {
        "min_pcs_required": 20,
        "aph_reference": "APH 2024-27 Annexure-4 Clause 4.1 Note 10 (Min 20 PCs/Lab)"
    },
    "Smart Classroom": {
        "min_displays_required": 1,
        "aph_reference": "APH 2024-27 Chapter VI Clause 6.54(g) (Min 1 Smart Board/LCD)"
    }
}

# COCO class IDs: 56=chair 62=tv/monitor 63=laptop 64=mouse 66=keyboard
RELEVANT_CLASSES = [56, 62, 63, 64, 66]
RELEVANT_LABELS = {"tv", "laptop", "chair", "keyboard", "mouse", "bench"}

MAX_MONITOR_AREA_FRACTION = 0.10


# ─────────────────────────────────────────────────────────────
# QW-2: Adaptive SAHI slice sizing
# ─────────────────────────────────────────────────────────────

def _compute_slice_params(img_h: int, img_w: int) -> tuple:
    """
    Dynamically select SAHI slice size and overlap based on image resolution.
    Smaller slices = finer detection on high-res images.
    """
    megapixels = (img_h * img_w) / 1e6
    if megapixels <= 1.5:
        return 384, 0.25   # small image: tight slices
    elif megapixels <= 4:
        return 448, 0.20   # medium
    elif megapixels <= 8:
        return 512, 0.20   # standard HD
    else:
        return 640, 0.15   # very high-res / 4K


# ─────────────────────────────────────────────────────────────
# QW-3: Projector vs Monitor classifier
# ─────────────────────────────────────────────────────────────

def _is_projector_not_monitor(xyxy: list, img_h: int, img_w: int, all_dets: list) -> bool:
    """
    Classify whether a detected 'tv' is a projector/whiteboard or a PC monitor.
    
    A detection is classified as projector if:
      1. It covers > 10% of image area (too big for a monitor), OR
      2. It's in the top 25% of the image (wall-mounted) AND has wide aspect ratio (>1.8:1), OR
      3. It's in the top 30% AND no chair is detected within 200px below it.
    """
    bw = xyxy[2] - xyxy[0]
    bh = xyxy[3] - xyxy[1]
    area_frac = (bw * bh) / max(img_h * img_w, 1)
    center_y = (xyxy[1] + xyxy[3]) / 2
    center_x = (xyxy[0] + xyxy[2]) / 2
    aspect = bw / max(bh, 1)

    # Rule 1: Too large to be a monitor
    if area_frac > MAX_MONITOR_AREA_FRACTION:
        return True

    # Rule 2: Wall-mounted + wide aspect ratio
    if center_y < img_h * 0.25 and aspect > 1.8:
        return True

    # Rule 3: In upper portion and no chair nearby below
    if center_y < img_h * 0.30:
        has_chair_below = False
        for det in all_dets:
            if det["label"] in ("chair", "bench"):
                chair_cy = (det["xyxy"][1] + det["xyxy"][3]) / 2
                chair_cx = (det["xyxy"][0] + det["xyxy"][2]) / 2
                # Chair should be below the display and roughly same horizontal position
                if chair_cy > center_y and abs(chair_cx - center_x) < bw * 2:
                    has_chair_below = True
                    break
        if not has_chair_below:
            return True

    return False


# ─────────────────────────────────────────────────────────────
# CF-5: Whiteboard / Smart Display detection (pure CV)
# ─────────────────────────────────────────────────────────────

def _detect_whiteboard(img: np.ndarray) -> dict:
    """
    Detect whiteboards/smartboards using pure OpenCV.
    Looks for large near-white rectangular regions in the upper portion of the image.
    
    Returns dict with detection info, or None if no whiteboard found.
    """
    h, w = img.shape[:2]
    # Only search the upper 50% of the image (whiteboards are wall-mounted)
    upper_half = img[0:int(h * 0.5), :]

    hsv = cv2.cvtColor(upper_half, cv2.COLOR_BGR2HSV)
    # Whiteboard: low saturation, high value (near-white)
    lower_white = np.array([0, 0, 180])
    upper_white = np.array([180, 50, 255])
    mask = cv2.inRange(hsv, lower_white, upper_white)

    # Clean up mask
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 15))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel, iterations=1)

    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return None

    for cnt in sorted(contours, key=cv2.contourArea, reverse=True):
        area = cv2.contourArea(cnt)
        if area < (h * w * 0.03):  # must be at least 3% of image
            continue

        x, y, bw, bh = cv2.boundingRect(cnt)
        aspect = bw / max(bh, 1)

        # Whiteboard should be wider than tall (aspect > 1.3)
        if aspect > 1.3 and bw > 80 and bh > 40:
            return {
                "bbox": (x, y, bw, bh),
                "area_frac": area / (h * w),
                "aspect_ratio": round(aspect, 2),
                "confidence": 0.75
            }

    return None


# ─────────────────────────────────────────────────────────────
# CF-4: Workstation Spatial Clustering
# ─────────────────────────────────────────────────────────────

def _cluster_workstations(detections: list, img_h: int, img_w: int) -> list:
    """
    Group detections into workstation clusters.
    
    Each workstation has:
      - anchor: a monitor (tv) or laptop
      - peripherals: keyboard, mouse within radius
      - seating: nearest chair
      - completeness: complete / partial / monitor_only
    """
    monitors = [d for d in detections if d["label"] in ("tv", "laptop") and not d.get("is_projector")]
    keyboards = [d for d in detections if d["label"] == "keyboard"]
    mice = [d for d in detections if d["label"] == "mouse"]
    chairs = [d for d in detections if d["label"] in ("chair", "bench")]

    # Use relative radius based on image size (roughly 15% of image width)
    radius = img_w * 0.15

    workstations = []
    used_keyboards = set()
    used_mice = set()
    used_chairs = set()

    for m_idx, mon in enumerate(monitors):
        mcx = (mon["xyxy"][0] + mon["xyxy"][2]) / 2
        mcy = (mon["xyxy"][1] + mon["xyxy"][3]) / 2

        ws = {
            "id": m_idx + 1,
            "monitor": mon,
            "has_keyboard": False,
            "has_mouse": False,
            "has_chair": False,
            "completeness": "monitor_only"
        }

        # Find nearest keyboard within radius
        best_kb_dist = radius
        best_kb_idx = -1
        for k_idx, kb in enumerate(keyboards):
            if k_idx in used_keyboards:
                continue
            kcx = (kb["xyxy"][0] + kb["xyxy"][2]) / 2
            kcy = (kb["xyxy"][1] + kb["xyxy"][3]) / 2
            dist = ((mcx - kcx) ** 2 + (mcy - kcy) ** 2) ** 0.5
            if dist < best_kb_dist:
                best_kb_dist = dist
                best_kb_idx = k_idx
        if best_kb_idx >= 0:
            ws["has_keyboard"] = True
            used_keyboards.add(best_kb_idx)

        # Find nearest mouse within radius
        best_ms_dist = radius
        best_ms_idx = -1
        for ms_idx, ms in enumerate(mice):
            if ms_idx in used_mice:
                continue
            msx = (ms["xyxy"][0] + ms["xyxy"][2]) / 2
            msy = (ms["xyxy"][1] + ms["xyxy"][3]) / 2
            dist = ((mcx - msx) ** 2 + (mcy - msy) ** 2) ** 0.5
            if dist < best_ms_dist:
                best_ms_dist = dist
                best_ms_idx = ms_idx
        if best_ms_idx >= 0:
            ws["has_mouse"] = True
            used_mice.add(best_ms_idx)

        # Find nearest chair within radius
        best_ch_dist = radius
        best_ch_idx = -1
        for c_idx, ch in enumerate(chairs):
            if c_idx in used_chairs:
                continue
            ccx = (ch["xyxy"][0] + ch["xyxy"][2]) / 2
            ccy = (ch["xyxy"][1] + ch["xyxy"][3]) / 2
            dist = ((mcx - ccx) ** 2 + (mcy - ccy) ** 2) ** 0.5
            if dist < best_ch_dist:
                best_ch_dist = dist
                best_ch_idx = c_idx
        if best_ch_idx >= 0:
            ws["has_chair"] = True
            used_chairs.add(best_ch_idx)

        # Determine completeness
        peripherals = [ws["has_keyboard"], ws["has_mouse"], ws["has_chair"]]
        if all(peripherals):
            ws["completeness"] = "complete"
        elif any(peripherals):
            ws["completeness"] = "partial"

        workstations.append(ws)

    return workstations


# ─────────────────────────────────────────────────────────────
# AI-1: Row/Grid Detection for Monitor Interpolation
# ─────────────────────────────────────────────────────────────

def _interpolate_missing_monitors(detections: list, img_h: int, img_w: int) -> list:
    """
    Detect regular row/grid patterns in monitor placements and
    interpolate positions where monitors are expected but not detected.
    
    Returns list of interpolated monitor positions (low confidence).
    """
    monitors = [d for d in detections if d["label"] in ("tv", "laptop") and not d.get("is_projector")]
    if len(monitors) < 3:
        return []

    # Get monitor centers
    centers = []
    for m in monitors:
        cx = (m["xyxy"][0] + m["xyxy"][2]) / 2
        cy = (m["xyxy"][1] + m["xyxy"][3]) / 2
        bw = m["xyxy"][2] - m["xyxy"][0]
        bh = m["xyxy"][3] - m["xyxy"][1]
        centers.append((cx, cy, bw, bh))

    # Sort by Y coordinate to find rows
    centers.sort(key=lambda c: c[1])

    # Group into rows (Y values within 15% of average monitor height)
    if not centers:
        return []

    avg_h = np.mean([c[3] for c in centers])
    row_tolerance = avg_h * 1.5

    rows = []
    current_row = [centers[0]]
    for i in range(1, len(centers)):
        if abs(centers[i][1] - current_row[-1][1]) < row_tolerance:
            current_row.append(centers[i])
        else:
            if len(current_row) >= 2:
                rows.append(current_row)
            current_row = [centers[i]]
    if len(current_row) >= 2:
        rows.append(current_row)

    interpolated = []
    for row in rows:
        if len(row) < 2:
            continue
        # Sort row by X coordinate
        row.sort(key=lambda c: c[0])
        # Calculate spacings between consecutive monitors
        spacings = []
        for j in range(1, len(row)):
            spacings.append(row[j][0] - row[j - 1][0])

        if not spacings:
            continue

        median_spacing = float(np.median(spacings))
        avg_y = np.mean([c[1] for c in row])
        avg_w = np.mean([c[2] for c in row])
        avg_bh = np.mean([c[3] for c in row])

        # Check for gaps (spacing > 1.5× median = missing monitor)
        for j in range(1, len(row)):
            gap = row[j][0] - row[j - 1][0]
            if gap > median_spacing * 1.6:
                # How many monitors are missing in this gap?
                num_missing = round(gap / median_spacing) - 1
                for k in range(1, num_missing + 1):
                    interp_x = row[j - 1][0] + k * median_spacing
                    interp_y = avg_y
                    # Create interpolated detection
                    half_w = avg_w / 2
                    half_h = avg_bh / 2
                    interpolated.append({
                        "label": "tv",
                        "conf": 0.30,  # low confidence for interpolated
                        "xyxy": [int(interp_x - half_w), int(interp_y - half_h),
                                 int(interp_x + half_w), int(interp_y + half_h)],
                        "interpolated": True
                    })

        # Check for missing monitors at row edges
        # Extend left if there's room
        leftmost = row[0][0]
        if leftmost - median_spacing > avg_w:
            half_w = avg_w / 2
            half_h = avg_bh / 2
            interpolated.append({
                "label": "tv",
                "conf": 0.25,
                "xyxy": [int(leftmost - median_spacing - half_w), int(avg_y - half_h),
                         int(leftmost - median_spacing + half_w), int(avg_y + half_h)],
                "interpolated": True
            })

        # Extend right
        rightmost = row[-1][0]
        if rightmost + median_spacing < img_w - avg_w:
            half_w = avg_w / 2
            half_h = avg_bh / 2
            interpolated.append({
                "label": "tv",
                "conf": 0.25,
                "xyxy": [int(rightmost + median_spacing - half_w), int(avg_y - half_h),
                         int(rightmost + median_spacing + half_w), int(avg_y + half_h)],
                "interpolated": True
            })

    return interpolated


# ─────────────────────────────────────────────────────────────
# AI-2: Depth-Band Perspective Inference
# ─────────────────────────────────────────────────────────────

def _depth_band_inference(model, img: np.ndarray, img_h: int, img_w: int) -> list:
    """
    Split image into depth bands and apply zoom to far regions.
    
    Band 1 (Near  - bottom 40%): run at 1x
    Band 2 (Mid   - middle 30%): run at 1.5x zoom  
    Band 3 (Far   - top 30%):    run at 2.5x zoom
    
    This compensates for perspective: monitors far away appear tiny.
    Returns all detections in original image coordinates.
    """
    bands = [
        ("near", int(img_h * 0.60), img_h, 1.0),
        ("mid", int(img_h * 0.30), int(img_h * 0.65), 1.5),  # slight overlap with near
        ("far", 0, int(img_h * 0.35), 2.5),                    # slight overlap with mid
    ]

    all_dets = []
    for band_name, y_start, y_end, zoom in bands:
        band_img = img[y_start:y_end, :]
        bh, bw = band_img.shape[:2]
        if bh < 50 or bw < 50:
            continue

        if zoom > 1.0:
            band_img = cv2.resize(band_img, (int(bw * zoom), int(bh * zoom)),
                                  interpolation=cv2.INTER_LINEAR)

        try:
            results = model.predict(
                source=band_img,
                conf=0.18,
                iou=0.40,
                imgsz=640,
                classes=RELEVANT_CLASSES,
                verbose=False
            )
            for box in results[0].boxes:
                cls_id = int(box.cls[0].item() if hasattr(box.cls, "__len__") else box.cls.item())
                label = model.names.get(cls_id, f"obj_{cls_id}")
                conf = float(box.conf[0].item() if hasattr(box.conf, "__len__") else box.conf.item())
                xyxy = box.xyxy[0].cpu().numpy().astype(int)
                # Scale coordinates back to original image space
                x1 = int(xyxy[0] / zoom)
                y1 = int(xyxy[1] / zoom) + y_start
                x2 = int(xyxy[2] / zoom)
                y2 = int(xyxy[3] / zoom) + y_start
                all_dets.append({
                    "label": label, "conf": conf,
                    "xyxy": [x1, y1, x2, y2],
                    "source": f"depth_{band_name}"
                })
        except Exception:
            continue

    return all_dets


# ─────────────────────────────────────────────────────────────
# SAHI inference (primary)
# ─────────────────────────────────────────────────────────────

def _run_sahi_inference(image_path: str, img_h: int, img_w: int) -> list:
    """Run SAHI sliced inference with adaptive slice sizing (QW-2)."""
    from sahi.predict import get_sliced_prediction

    sahi_model = get_sahi_model()
    if sahi_model is None:
        return []

    slice_size, overlap = _compute_slice_params(img_h, img_w)

    result = get_sliced_prediction(
        image=image_path,
        detection_model=sahi_model,
        slice_height=slice_size,
        slice_width=slice_size,
        overlap_height_ratio=overlap,
        overlap_width_ratio=overlap,
        verbose=0,
    )

    detections = []
    for obj in result.object_prediction_list:
        label = obj.category.name
        conf = float(obj.score.value)
        bbox = obj.bbox
        xyxy = [int(bbox.minx), int(bbox.miny), int(bbox.maxx), int(bbox.maxy)]
        detections.append({"label": label, "conf": conf, "xyxy": xyxy})

    return detections


# ─────────────────────────────────────────────────────────────
# Global NMS
# ─────────────────────────────────────────────────────────────

def _global_nms(detections: list, iou_threshold: float = 0.45) -> list:
    """Per-class NMS across all detections."""
    if not detections:
        return []

    by_class = defaultdict(list)
    for d in detections:
        by_class[d["label"]].append(d)

    kept = []
    for label, dets in by_class.items():
        boxes = [[d["xyxy"][0], d["xyxy"][1], d["xyxy"][2] - d["xyxy"][0], d["xyxy"][3] - d["xyxy"][1]]
                 for d in dets]
        scores = [d["conf"] for d in dets]
        idxs = cv2.dnn.NMSBoxes(boxes, scores, score_threshold=0.15, nms_threshold=iou_threshold)
        if len(idxs) == 0:
            continue
        idxs = idxs.flatten().tolist() if isinstance(idxs, np.ndarray) else \
            [i[0] if isinstance(i, (list, tuple)) else i for i in idxs]
        for i in idxs:
            kept.append(dets[i])

    return kept


# ─────────────────────────────────────────────────────────────
# Annotation helpers
# ─────────────────────────────────────────────────────────────

def _draw_badge(img, text: str, x: int, y: int, color: tuple):
    """Draw filled label badge clamped inside image."""
    fs, th = 0.38, 1
    (tw, fh), _ = cv2.getTextSize(text, cv2.FONT_HERSHEY_SIMPLEX, fs, th)
    x = max(2, min(x, img.shape[1] - tw - 6))
    y = max(fh + 6, min(y, img.shape[0] - 6))
    cv2.rectangle(img, (x - 2, y - fh - 4), (x + tw + 4, y + 2), (0, 0, 0), -1)
    cv2.putText(img, text, (x, y - 1), cv2.FONT_HERSHEY_SIMPLEX, fs, color, th, cv2.LINE_AA)


# ─────────────────────────────────────────────────────────────
# Main entry point
# ─────────────────────────────────────────────────────────────

def analyze_photo(image_path: str, uploads_dir: str = "uploads", room_type: str = "Computer Laboratory") -> dict:
    """
    Comprehensive AICTE infrastructure photo analysis.

    Pipeline:
      1. CLAHE contrast enhancement for dark/backlit photos.
      2. SAHI sliced inference (primary) with adaptive slice sizing.
      3. Depth-band perspective inference for far-row monitors.
      4. Global NMS across all detection sources.
      5. Projector vs Monitor classification.
      6. Row/grid-based monitor interpolation.
      7. Whiteboard/smartboard detection (pure CV).
      8. Workstation spatial clustering.
      9. AICTE APH 2024-27 norm evaluation.
     10. Color-coded annotation with summary.
    """
    if not os.path.exists(image_path):
        return {"error": f"File not found: {image_path}"}

    img = cv2.imread(image_path)
    if img is None:
        return {"error": "Failed to decode image"}

    img_h, img_w = img.shape[:2]
    is_low_contrast = False
    strategy_used = "SAHI"

    # ── Step 1: CLAHE for dark photos ──
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    if l.mean() < 100:
        is_low_contrast = True
        cl = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(l)
        enhanced = cv2.cvtColor(cv2.merge((cl, a, b)), cv2.COLOR_LAB2BGR)
        enh_path = image_path.replace(".jpg", "_enh.jpg").replace(".png", "_enh.png")
        cv2.imwrite(enh_path, enhanced)
        inference_path = enh_path
        inference_img = enhanced
    else:
        inference_path = image_path
        inference_img = img

    # ── Step 2: SAHI sliced inference (primary) ──
    sahi_dets = []
    try:
        import sahi  # noqa: check available
        sahi_dets = _run_sahi_inference(inference_path, img_h, img_w)
        sahi_dets = [d for d in sahi_dets if d["label"] in RELEVANT_LABELS]
        strategy_used = "SAHI Sliced Inference"
    except Exception as ex:
        strategy_used = f"Depth-Band (SAHI unavailable: {str(ex)[:40]})"

    # ── Step 3: Depth-band perspective inference (AI-2) ──
    depth_dets = []
    model = get_yolo_model()
    if model is not None:
        try:
            depth_dets = _depth_band_inference(model, inference_img, img_h, img_w)
            if depth_dets and not sahi_dets:
                strategy_used = "Depth-Band Perspective Inference"
        except Exception:
            pass

    # ── Step 4: Merge and deduplicate all detections ──
    all_dets = sahi_dets + depth_dets
    final_dets = _global_nms(all_dets, iou_threshold=0.45)

    # ── Step 5: Classify projectors vs monitors (QW-3) ──
    annotated = img.copy()
    classified_dets = []
    projector_count = 0

    for det in final_dets:
        label = det["label"]
        conf = det["conf"]
        xyxy = det["xyxy"]

        if label in ("tv", "laptop") and _is_projector_not_monitor(xyxy, img_h, img_w, final_dets):
            projector_count += 1
            det["is_projector"] = True
            col = (30, 165, 255)  # amber for projectors
            cv2.rectangle(annotated, (xyxy[0], xyxy[1]), (xyxy[2], xyxy[3]), col, 2)
            _draw_badge(annotated, f"display {conf:.2f}", xyxy[0], xyxy[1], col)
        else:
            det["is_projector"] = False
            classified_dets.append(det)
            is_it = label in ("tv", "laptop", "keyboard", "mouse")
            col = (0, 215, 70) if is_it else (255, 130, 0)
            cv2.rectangle(annotated, (xyxy[0], xyxy[1]), (xyxy[2], xyxy[3]), col, 2)
            _draw_badge(annotated, f"{label} {conf:.2f}", xyxy[0], xyxy[1], col)

    # ── Step 6: Row/grid interpolation (AI-1) ──
    interpolated = _interpolate_missing_monitors(classified_dets, img_h, img_w)
    for interp in interpolated:
        xyxy = interp["xyxy"]
        # Clamp to image bounds
        xyxy[0] = max(0, xyxy[0])
        xyxy[1] = max(0, xyxy[1])
        xyxy[2] = min(img_w, xyxy[2])
        xyxy[3] = min(img_h, xyxy[3])
        if xyxy[2] <= xyxy[0] or xyxy[3] <= xyxy[1]:
            continue
        classified_dets.append(interp)
        # Draw interpolated monitors with dashed appearance (cyan)
        cv2.rectangle(annotated, (xyxy[0], xyxy[1]), (xyxy[2], xyxy[3]), (255, 255, 0), 1)
        _draw_badge(annotated, f"inferred {interp['conf']:.2f}", xyxy[0], xyxy[1], (255, 255, 0))

    # ── Step 7: Whiteboard detection (CF-5) ──
    whiteboard = _detect_whiteboard(img)
    whiteboard_detected = whiteboard is not None
    if whiteboard:
        wx, wy, ww, wh = whiteboard["bbox"]
        cv2.rectangle(annotated, (wx, wy), (wx + ww, wy + wh), (255, 200, 0), 3)
        _draw_badge(annotated, f"whiteboard {whiteboard['confidence']:.2f}", wx, wy, (255, 200, 0))

    # ── Step 8: Count assets ──
    detections_summary = {}
    for det in classified_dets:
        label = det["label"]
        detections_summary[label] = detections_summary.get(label, 0) + 1

    monitors_count = detections_summary.get("tv", 0)
    laptops_count = detections_summary.get("laptop", 0)
    total_pcs = monitors_count + laptops_count
    seating_count = detections_summary.get("chair", 0) + detections_summary.get("bench", 0)
    total_relevant = sum(detections_summary.values())
    interpolated_count = len(interpolated)

    # ── Edge case: empty / irrelevant photo ──
    if total_relevant == 0 and projector_count == 0 and not whiteboard_detected:
        # Clean up
        if is_low_contrast and inference_path != image_path and os.path.exists(inference_path):
            try:
                os.remove(inference_path)
            except Exception:
                pass
        return {
            "room_type": room_type, "status": "INVALID_PHOTO", "is_compliant": False,
            "detected_pcs_count": 0, "detected_projectors": 0,
            "required_pcs_min": 20, "seating_capacity_estimate": 0,
            "all_detections": {}, "annotated_image_url": "",
            "aph_norm_reference": AICTE_PHOTO_NORMS.get(room_type, AICTE_PHOTO_NORMS["Computer Laboratory"])["aph_reference"],
            "evaluation_notes": "WARNING: No infrastructure assets detected. Upload a clear indoor facility photograph."
        }

    # ── Step 9: Workstation clustering (CF-4) ──
    workstations = _cluster_workstations(classified_dets, img_h, img_w)
    complete_ws = sum(1 for ws in workstations if ws["completeness"] == "complete")
    partial_ws = sum(1 for ws in workstations if ws["completeness"] == "partial")
    monitor_only_ws = sum(1 for ws in workstations if ws["completeness"] == "monitor_only")

    # ── Step 10: AICTE norm evaluation ──
    norm_info = AICTE_PHOTO_NORMS.get(room_type, AICTE_PHOTO_NORMS["Computer Laboratory"])
    if room_type == "Computer Laboratory":
        min_required = norm_info["min_pcs_required"]
        is_compliant = total_pcs >= min_required
        actual_val, target_label = total_pcs, "Computing Devices"
    elif room_type == "Smart Classroom":
        min_required = norm_info["min_displays_required"]
        # Smart classroom: need at least 1 display OR whiteboard
        is_compliant = monitors_count >= 1 or whiteboard_detected
        actual_val = monitors_count + (1 if whiteboard_detected else 0)
        target_label = "Smart Displays"
    else:
        min_required = norm_info.get("min_pcs_required", norm_info.get("min_displays_required", 1))
        is_compliant = total_pcs >= min_required
        actual_val, target_label = total_pcs, "Devices"

    status = "COMPLIANT" if is_compliant else f"DEFICIENT ({actual_val}/{min_required} {target_label})"

    # ── Summary bar on annotated image ──
    summary = (f"PCs:{total_pcs}({interpolated_count} inferred)  "
               f"Chairs:{seating_count}  "
               f"Projectors:{projector_count}  "
               f"WS:{complete_ws}complete,{partial_ws}partial  |  {status}")
    cv2.rectangle(annotated, (0, 0), (img_w, 30), (10, 10, 10), -1)
    scol = (0, 215, 70) if is_compliant else (60, 80, 255)
    cv2.putText(annotated, summary, (6, 21), cv2.FONT_HERSHEY_SIMPLEX, 0.42, scol, 1, cv2.LINE_AA)

    # Clean up enhanced temp file
    if is_low_contrast and inference_path != image_path and os.path.exists(inference_path):
        try:
            os.remove(inference_path)
        except Exception:
            pass

    base_name = os.path.splitext(os.path.basename(image_path))[0]
    out_file = f"{base_name}_photo_annotated.jpg"
    cv2.imwrite(os.path.join(uploads_dir, out_file), annotated)

    return {
        "room_type":                room_type,
        "status":                   status,
        "is_compliant":             is_compliant,
        "detected_pcs_count":       total_pcs,
        "detected_projectors":      projector_count,
        "interpolated_pcs":         interpolated_count,
        "required_pcs_min":         min_required,
        "seating_capacity_estimate": seating_count,
        "whiteboard_detected":      whiteboard_detected,
        "all_detections":           detections_summary,
        "workstations": {
            "total":         len(workstations),
            "complete":      complete_ws,
            "partial":       partial_ws,
            "monitor_only":  monitor_only_ws,
        },
        "aph_norm_reference":       norm_info["aph_reference"],
        "annotated_image_url":      f"/uploads/{out_file}",
        "detection_strategy":       strategy_used,
        "evaluation_notes": (
            f"{strategy_used}: detected {total_pcs} PC units "
            f"(Monitors:{monitors_count}, Laptops:{laptops_count}, Inferred:{interpolated_count}), "
            f"{seating_count} seats, {projector_count} projectors. "
            f"Workstations: {complete_ws} complete, {partial_ws} partial, {monitor_only_ws} monitor-only. "
            f"Whiteboard: {'Yes' if whiteboard_detected else 'No'}."
            + (" CLAHE applied." if is_low_contrast else "")
        )
    }
