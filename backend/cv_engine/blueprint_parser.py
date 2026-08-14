"""
blueprint_parser.py — AICTE Blueprint & Area Scanner

Improvements implemented:
  QW-4 : OCR error correction before dimension regex matching
  CF-1 : HSV-based wall detection for colored blueprints (Strategy 1b)
  CF-2 : Sauvola-style adaptive binarization for photo-of-plan (Strategy 3)
  CF-3 : Multi-anchor scale calibration (doors, room heuristics, weighted voting)
  Extra : Abbreviation-aware room classification
"""

import os
import re
import cv2
import numpy as np
from .ocr_pipeline import get_ocr_reader

# ──────────────────────────────────────────────────────────────────────
# AICTE APH 2024-27 Annexure-3 Minimum Carpet Area Norms (in m²)
# ──────────────────────────────────────────────────────────────────────

APH_NORMS = {
    "Classroom":                    66.0,
    "Tutorial Room":                33.0,
    "Laboratory":                   66.0,
    "Computer Center":             150.0,
    "Seminar Hall":                132.0,
    "Library":                     150.0,
    "Workshop":                    200.0,
    "Administrative Office":        50.0,
    "Director / Principal Cabin":   30.0,
    "Storage Room":                 20.0,
    "Corridor / Passage":           40.0,
    "Assembly Hall":               200.0,
    "General Instructional Area":   66.0,
}


# ──────────────────────────────────────────────────────────────────────
# QW-4: OCR ERROR CORRECTION
# ──────────────────────────────────────────────────────────────────────

def _fix_ocr_errors(text: str) -> str:
    """
    Fix common OCR misreadings in dimension text before regex matching.
    EasyOCR frequently confuses these characters on blueprint dimension labels.
    """
    if not text:
        return text
    # Smart quotes → standard quotes
    text = text.replace('\u201c', '"').replace('\u201d', '"')
    text = text.replace('\u2018', "'").replace('\u2019', "'")
    text = text.replace("''", '"')  # two single quotes → double quote
    # Common digit substitutions (only in numeric-looking regions)
    # We handle this more carefully to avoid breaking room names
    return text


def _fix_dimension_digits(text: str) -> str:
    """
    Aggressively fix OCR digit errors specifically in dimension substrings.
    Called only on text segments that look like they contain dimensions.
    """
    text = text.replace('O', '0').replace('o', '0')
    text = text.replace('l', '1').replace('I', '1')
    text = text.replace('S', '5').replace('s', '5')
    text = text.replace('B', '8')
    text = text.replace('Z', '2').replace('z', '2')
    return text


# ──────────────────────────────────────────────────────────────────────
# DIMENSION TEXT PARSER — Converts feet-inches strings to meters
# ──────────────────────────────────────────────────────────────────────

def _feet_inches_to_meters(feet: float, inches: float) -> float:
    """Convert feet + inches to meters. 1 foot = 0.3048m."""
    return (feet + inches / 12.0) * 0.3048


def parse_dimension_pair(text: str):
    """
    Extract a Width × Height dimension pair from OCR text.

    Handles common architectural dimension formats:
      - 27'-0" X 30'-0"     (feet-inches with X separator)
      - 27'-0" x 30'-0"     (lowercase x)
      - 27'-0"×30'-0"       (unicode ×)
      - 63'6" X 30'0"       (no dash variant)
      - 8'-0" x 14'-3"
      - 27.0 X 30.0         (decimal feet, no inches)
      - 8.23m x 9.14m       (metric, already in meters)
      - 27' X 30'            (feet only, no inches)

    Returns: (width_m, height_m) in meters, or None if no match.
    """
    if not text:
        return None

    # Clean up OCR artifacts
    cleaned = text.replace('\n', ' ').replace('|', '').strip()
    cleaned = _fix_ocr_errors(cleaned)

    # Also try with aggressive digit correction
    cleaned_aggressive = _fix_dimension_digits(cleaned)

    for candidate in [cleaned, cleaned_aggressive]:
        # Pattern 1: feet'-inches" (most common on Indian architectural plans)
        ft_in_pattern = r"""(\d+)\s*['\u2018\u2019`]\s*-?\s*(\d+(?:\.\d+)?)\s*["\u201c\u201d]?"""
        pair_pattern = ft_in_pattern + r"""\s*[Xx×\*]\s*""" + ft_in_pattern
        match = re.search(pair_pattern, candidate)
        if match:
            w = _feet_inches_to_meters(float(match.group(1)), float(match.group(2)))
            h = _feet_inches_to_meters(float(match.group(3)), float(match.group(4)))
            if 1.0 < w < 100.0 and 1.0 < h < 100.0:
                return (w, h)

        # Pattern 1b: feet only (e.g., "27' X 30'")
        ft_only_pattern = r"""(\d+)\s*['\u2018\u2019`]\s*[Xx×\*]\s*(\d+)\s*['\u2018\u2019`]"""
        match1b = re.search(ft_only_pattern, candidate)
        if match1b:
            w = float(match1b.group(1)) * 0.3048
            h = float(match1b.group(2)) * 0.3048
            if 1.0 < w < 100.0 and 1.0 < h < 100.0:
                return (w, h)

        # Pattern 2: decimal meters (e.g., "8.23m x 9.14m")
        metric_pattern = r"""(\d+\.?\d*)\s*m\s*[Xx×\*]\s*(\d+\.?\d*)\s*m"""
        match2 = re.search(metric_pattern, candidate)
        if match2:
            w = float(match2.group(1))
            h = float(match2.group(2))
            if 1.0 < w < 100.0 and 1.0 < h < 100.0:
                return (w, h)

        # Pattern 3: plain decimal feet (e.g., "27.0 X 30.0")
        dec_pattern = r"""(\d+\.?\d*)\s*[Xx×\*]\s*(\d+\.?\d*)"""
        match3 = re.search(dec_pattern, candidate)
        if match3:
            w_ft = float(match3.group(1))
            h_ft = float(match3.group(2))
            if 3.0 < w_ft < 80.0 and 3.0 < h_ft < 80.0:
                w = w_ft * 0.3048
                h = h_ft * 0.3048
                return (w, h)

    return None


# ──────────────────────────────────────────────────────────────────────
# CF-3: MULTI-ANCHOR SCALE CALIBRATION
# ──────────────────────────────────────────────────────────────────────

def _detect_door_widths_px(gray: np.ndarray, room_regions: list) -> list:
    """
    Detect door openings as narrow gaps in wall contours.
    Standard door width = 0.9m (single) or 1.2m (double).
    Returns list of (gap_width_px, real_width_m) tuples.
    """
    h, w = gray.shape[:2]
    door_samples = []

    # Detect wall pixels using adaptive threshold
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    wall_mask = cv2.adaptiveThreshold(
        blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV, 25, 8
    )

    # Find horizontal and vertical gaps in wall mask
    # These correspond to door openings
    kernel_h = cv2.getStructuringElement(cv2.MORPH_RECT, (1, 15))
    kernel_v = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 1))
    vertical_walls = cv2.morphologyEx(wall_mask, cv2.MORPH_OPEN, kernel_h)
    horizontal_walls = cv2.morphologyEx(wall_mask, cv2.MORPH_OPEN, kernel_v)

    # For each room boundary, look for gaps
    for region in room_regions[:8]:
        rx, ry, rw, rh = region["bbox"]
        # Check top and bottom edges for horizontal gaps
        for edge_y in [ry, ry + rh]:
            if edge_y < 2 or edge_y >= h - 2:
                continue
            row = horizontal_walls[max(0, edge_y - 2):min(h, edge_y + 3), rx:rx + rw]
            if row.size == 0:
                continue
            col_sums = np.sum(row, axis=0)
            # Find consecutive low-sum (gap) segments
            is_gap = col_sums < 128
            gap_starts = []
            gap_lengths = []
            in_gap = False
            gstart = 0
            for ci in range(len(is_gap)):
                if is_gap[ci] and not in_gap:
                    in_gap = True
                    gstart = ci
                elif not is_gap[ci] and in_gap:
                    in_gap = False
                    glen = ci - gstart
                    if 8 < glen < rw * 0.3:  # door = small fraction of room width
                        gap_starts.append(gstart)
                        gap_lengths.append(glen)
            for glen in gap_lengths:
                # Standard single door = 0.9m, double = 1.2m
                # Use 0.9m as default anchor
                door_samples.append((glen, 0.9))

    return door_samples


def _scale_from_room_type_heuristic(room_type: str, area_px: float, bbox_wh: tuple) -> float:
    """
    Estimate scale from known typical room dimensions.
    Returns estimated px_to_meters or 0 if no match.
    """
    rw_px, rh_px = bbox_wh
    typical_widths = {
        "Classroom": 7.0,       # ~7m wide typical
        "Laboratory": 8.0,      # ~8m wide
        "Seminar Hall": 12.0,   # ~12m wide
        "Library": 12.0,
        "Workshop": 14.0,
        "Administrative Office": 5.0,
        "Tutorial Room": 5.5,
        "Corridor / Passage": 2.5,  # corridor width
    }
    if room_type in typical_widths:
        typical_w = typical_widths[room_type]
        # Use the shorter bbox dimension as width estimate
        shorter_px = min(rw_px, rh_px)
        if shorter_px > 20:
            return typical_w / float(shorter_px)
    return 0.0


def auto_calibrate_scale(room_regions: list, img: np.ndarray, reader) -> tuple:
    """
    Multi-anchor auto-calibration of pixel-to-meter scale.

    Priority chain:
      1. Dimension text OCR (most accurate): reads "27'-0\" X 30'-0\""
      2. Scale bar detection: reads "Scale 1:100" or "1cm = 5m"
      3. Door width detection: standard door = 0.9m
      4. Room-type heuristic: typical classroom = 7m wide
      5. Default fallback: image width ≈ 40m

    Returns: (px_to_meters, scale_source_string, confidence)
    """
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY) if len(img.shape) == 3 else img

    # ── Anchor 1: Dimension text OCR (highest priority) ──
    dim_scale_samples = []
    for region in room_regions[:12]:
        rx, ry, rw, rh = region["bbox"]
        area_px = region["area_px"]
        room_crop = img[max(0, ry):min(h, ry + rh), max(0, rx):min(w, rx + rw)]
        if room_crop.size == 0 or rw < 30 or rh < 30:
            continue
        try:
            texts = reader.readtext(room_crop, detail=0)
            full_text = " ".join(texts)
        except Exception:
            continue

        dims = parse_dimension_pair(full_text)
        if dims is None:
            continue

        real_w_m, real_h_m = dims
        real_area_m2 = real_w_m * real_h_m
        if real_area_m2 < 2.0 or real_area_m2 > 500.0:
            continue
        if area_px < 100:
            continue

        scale_sq = real_area_m2 / float(area_px)
        scale = scale_sq ** 0.5
        if 0.001 < scale < 1.0:
            dim_scale_samples.append(scale)

    if dim_scale_samples:
        scales = sorted(dim_scale_samples)
        median_scale = scales[len(scales) // 2]
        return (median_scale, "auto-calibrated from dimension annotations", 0.95)

    # ── Anchor 2: Scale bar / legend detection ──
    # Scan bottom 15% of image for scale text like "Scale 1:100"
    bottom_strip = img[int(h * 0.85):h, :]
    try:
        scale_texts = reader.readtext(bottom_strip, detail=0)
        scale_text = " ".join(scale_texts).lower()
        # Look for "1:100", "1:200", "scale 1:50" etc.
        scale_ratio_match = re.search(r'1\s*:\s*(\d+)', scale_text)
        if scale_ratio_match:
            ratio = int(scale_ratio_match.group(1))
            if 10 <= ratio <= 1000:
                # At 96 DPI, 1 pixel = 0.0264 cm on paper
                # Scale 1:100 means 1cm on paper = 1m in reality
                # So 1 pixel = 0.0264cm * ratio / 100 meters
                dpi = 96  # default screen DPI
                cm_per_px = 2.54 / dpi
                m_per_px = cm_per_px * ratio / 100.0
                return (m_per_px, f"scale bar detected (1:{ratio})", 0.85)
    except Exception:
        pass

    # ── Anchor 3: Door width detection ──
    door_samples = _detect_door_widths_px(gray, room_regions)
    if len(door_samples) >= 2:
        door_scales = [real_m / float(gap_px) for gap_px, real_m in door_samples
                       if gap_px > 5]
        if door_scales:
            door_scales.sort()
            median_door = door_scales[len(door_scales) // 2]
            if 0.001 < median_door < 1.0:
                return (median_door, f"estimated from door widths ({len(door_samples)} doors detected)", 0.65)

    # ── Anchor 4: Room-type heuristic ──
    # Classify largest room and use typical dimensions
    heuristic_scales = []
    for region in room_regions[:5]:
        rx, ry, rw, rh = region["bbox"]
        area_px = region["area_px"]
        room_crop = img[max(0, ry):min(h, ry + rh), max(0, rx):min(w, rx + rw)]
        try:
            if room_crop.size > 0 and rw > 25 and rh > 25:
                texts = reader.readtext(room_crop, detail=0)
                room_text = " ".join(texts).strip()
                est_area = float(area_px) * (40.0 / float(w)) ** 2  # rough estimate
                room_type, _ = classify_room_from_text(room_text, est_area)
                sc = _scale_from_room_type_heuristic(room_type, area_px, (rw, rh))
                if sc > 0:
                    heuristic_scales.append(sc)
        except Exception:
            continue

    if heuristic_scales:
        heuristic_scales.sort()
        median_heuristic = heuristic_scales[len(heuristic_scales) // 2]
        if 0.001 < median_heuristic < 1.0:
            return (median_heuristic, "estimated from room-type heuristics", 0.40)

    # ── Anchor 5: Default fallback ──
    return (40.0 / float(w), "heuristic estimate (no scale data found — accuracy may vary)", 0.15)


# ──────────────────────────────────────────────────────────────────────
# ROOM CLASSIFICATION (with abbreviation support)
# ──────────────────────────────────────────────────────────────────────

# Abbreviation map for common Indian blueprint labels
_ABBREVIATIONS = {
    "cl": "Classroom", "cr": "Classroom", "c.r": "Classroom", "c.r.": "Classroom",
    "tut": "Tutorial Room", "t.r": "Tutorial Room", "t.r.": "Tutorial Room",
    "lab": "Laboratory", "lab.": "Laboratory",
    "comp lab": "Laboratory", "cse lab": "Laboratory", "it lab": "Laboratory",
    "cc": "Computer Center", "c.c": "Computer Center", "c.c.": "Computer Center",
    "sem": "Seminar Hall", "s.h": "Seminar Hall", "s.h.": "Seminar Hall",
    "lib": "Library", "lib.": "Library",
    "ws": "Workshop", "w.s": "Workshop", "w.s.": "Workshop",
    "off": "Administrative Office", "ofc": "Administrative Office",
    "hod": "Administrative Office", "h.o.d": "Administrative Office",
    "prin": "Director / Principal Cabin", "dir": "Director / Principal Cabin",
    "str": "Storage Room", "st.r": "Storage Room",
    "corr": "Corridor / Passage", "pass": "Corridor / Passage",
    "aud": "Assembly Hall", "a.h": "Assembly Hall",
}


def classify_room_from_text(text: str, area_m2: float) -> tuple:
    """
    Classifies room type from OCR text with abbreviation support.
    Falls back to size-based heuristic.
    """
    lower = text.lower().strip()
    if not lower:
        if area_m2 >= 180.0:
            return "Assembly Hall / Workshop", APH_NORMS["Assembly Hall"]
        elif area_m2 >= 120.0:
            return "Seminar Hall / Library", APH_NORMS["Seminar Hall"]
        elif area_m2 >= 50.0:
            return "Classroom / Laboratory", APH_NORMS["Classroom"]
        elif area_m2 >= 25.0:
            return "Tutorial Room", APH_NORMS["Tutorial Room"]
        else:
            return "Administrative Office", APH_NORMS["Administrative Office"]

    # Check abbreviation map first
    for abbr, room_type in _ABBREVIATIONS.items():
        if abbr in lower or lower.startswith(abbr):
            return room_type, APH_NORMS.get(room_type, 50.0)

    # Full keyword matching
    if any(w in lower for w in ["class room", "classroom", "class", "lecture"]):
        return "Classroom", APH_NORMS["Classroom"]
    elif "tutorial" in lower or "tut " in lower:
        return "Tutorial Room", APH_NORMS["Tutorial Room"]
    elif any(w in lower for w in ["computer lab", "cse lab", "it lab", "lab"]):
        return "Laboratory", APH_NORMS["Laboratory"]
    elif any(w in lower for w in ["computer center", "computer centre", "center", "centre"]):
        return "Computer Center", APH_NORMS["Computer Center"]
    elif any(w in lower for w in ["seminar", "auditorium", "assembly"]):
        return "Assembly Hall", APH_NORMS["Assembly Hall"]
    elif any(w in lower for w in ["library", "reading", "book"]):
        return "Library", APH_NORMS["Library"]
    elif any(w in lower for w in ["workshop", "mech"]):
        return "Workshop", APH_NORMS["Workshop"]
    elif any(w in lower for w in ["office", "admin", "management", "principal", "director",
                                   "hod", "cabin", "reception"]):
        return "Administrative Office", APH_NORMS["Administrative Office"]
    elif any(w in lower for w in ["store", "stor", "storage", "switch", "pantry",
                                   "preparation", "prep"]):
        return "Storage Room", APH_NORMS["Storage Room"]
    elif any(w in lower for w in ["corridor", "passage", "lobby", "verandah", "veranda"]):
        return "Corridor / Passage", APH_NORMS["Corridor / Passage"]
    elif any(w in lower for w in ["toilet", "washroom", "wc", "restroom"]):
        return "Toilet / Washroom", 15.0
    elif any(w in lower for w in ["stair", "staircase", "lift", "elevator"]):
        return "Staircase / Lift", 10.0
    elif any(w in lower for w in ["sport", "gym", "ground", "koku"]):
        return "Sports / Gym Area", APH_NORMS["Assembly Hall"]
    elif any(w in lower for w in ["entrance", "foyer", "porch"]):
        return "Entrance / Lobby", APH_NORMS["Corridor / Passage"]
    elif any(w in lower for w in ["security"]):
        return "Security Office", APH_NORMS["Administrative Office"]

    if area_m2 >= 100.0:
        return "Large Room", APH_NORMS["Seminar Hall"]
    elif area_m2 >= 50.0:
        return "Medium Room", APH_NORMS["Classroom"]
    else:
        return "Small Room", APH_NORMS["Tutorial Room"]


# ──────────────────────────────────────────────────────────────────────
# ROOM REGION SEGMENTATION (CF-1 HSV walls + CF-2 Sauvola)
# ──────────────────────────────────────────────────────────────────────

def _extract_regions_from_mask(mask: np.ndarray, total_area: int) -> list:
    """Common helper to extract room regions from a binary mask."""
    num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(mask, connectivity=4)
    regions = []
    for i in range(1, num_labels):
        area_px = int(stats[i, cv2.CC_STAT_AREA])
        x = int(stats[i, cv2.CC_STAT_LEFT])
        y = int(stats[i, cv2.CC_STAT_TOP])
        rw = int(stats[i, cv2.CC_STAT_WIDTH])
        rh = int(stats[i, cv2.CC_STAT_HEIGHT])
        cx = int(centroids[i][0])
        cy = int(centroids[i][1])

        if area_px < total_area * 0.005:
            continue
        if area_px > total_area * 0.50:
            continue
        aspect = max(rw, rh) / max(min(rw, rh), 1)
        if aspect > 12:
            continue

        region_mask = np.uint8(labels == i) * 255
        contours, _ = cv2.findContours(region_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not contours:
            continue
        cnt = max(contours, key=cv2.contourArea)

        regions.append({
            "contour": cnt,
            "area_px": area_px,
            "bbox": (x, y, rw, rh),
            "centroid": (cx, cy)
        })

    return sorted(regions, key=lambda r: r["area_px"], reverse=True)


def _sauvola_threshold(gray: np.ndarray, window_size: int = 25, k: float = 0.2) -> np.ndarray:
    """
    CF-2: Sauvola local thresholding.
    Better than global threshold for photos of printed plans with uneven lighting.

    T(x,y) = mean(x,y) * (1 + k * (stddev(x,y) / R - 1))
    where R = max possible stddev = 128
    """
    gray_f = gray.astype(np.float64)
    # Local mean using box filter
    mean = cv2.blur(gray_f, (window_size, window_size))
    # Local mean of squares
    mean_sq = cv2.blur(gray_f * gray_f, (window_size, window_size))
    # Local standard deviation
    stddev = np.sqrt(np.maximum(mean_sq - mean * mean, 0))

    R = 128.0  # half of dynamic range
    threshold = mean * (1.0 + k * (stddev / R - 1.0))

    binary = np.zeros_like(gray)
    binary[gray_f > threshold] = 255
    return binary.astype(np.uint8)


def find_room_regions(img: np.ndarray) -> list:
    """
    Multi-strategy room detection:
      Strategy 1a: Connected components on white room interiors (grayscale thick-wall plans).
      Strategy 1b: HSV-based wall detection for colored blueprints (CF-1).
      Strategy 2 : Adaptive threshold wall detection + inversion (thin-line plans).
      Strategy 3 : Sauvola local thresholding for photo-of-plan (CF-2).
    """
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape[:2]
    total_area = h * w

    # Detect if image is a colored blueprint (high saturation areas present)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    mean_sat = float(hsv[:, :, 1].mean())
    is_colored = mean_sat > 40
    is_photo = mean_sat > 65

    # Door gap sealing kernel
    door_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (11, 11))

    # ── STRATEGY 1a: White interior segmentation (classic grayscale blueprints) ──
    if not is_colored:
        _, room_mask = cv2.threshold(gray, 220, 255, cv2.THRESH_BINARY)
        room_mask = cv2.erode(room_mask, door_kernel, iterations=1)
        room_mask = cv2.dilate(room_mask, door_kernel, iterations=1)
        regions = _extract_regions_from_mask(room_mask, total_area)
        if len(regions) >= 2:
            return regions

    # ── STRATEGY 1b: HSV-based wall detection (colored CAD blueprints) ── (CF-1)
    if is_colored and not is_photo:
        s_chan = hsv[:, :, 1]
        v_chan = hsv[:, :, 2]
        # Walls = low saturation (< 50) AND low value (< 160) → dark gray/black lines
        wall_mask_hsv = np.zeros_like(gray)
        wall_mask_hsv[(s_chan < 50) & (v_chan < 160)] = 255
        # Thicken walls to close gaps
        wall_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
        wall_mask_hsv = cv2.dilate(wall_mask_hsv, wall_kernel, iterations=2)
        wall_mask_hsv = cv2.morphologyEx(wall_mask_hsv, cv2.MORPH_CLOSE, wall_kernel, iterations=2)
        # Room interiors = inverted wall mask
        room_mask_hsv = cv2.bitwise_not(wall_mask_hsv)
        room_mask_hsv = cv2.erode(room_mask_hsv, door_kernel, iterations=1)
        room_mask_hsv = cv2.dilate(room_mask_hsv, door_kernel, iterations=1)
        regions_hsv = _extract_regions_from_mask(room_mask_hsv, total_area)
        if len(regions_hsv) >= 2:
            return regions_hsv

    # ── STRATEGY 2: Adaptive threshold fallback (thin-line plans) ──
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    wall_mask = cv2.adaptiveThreshold(
        blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV, 25, 8
    )
    wall_kernel2 = cv2.getStructuringElement(cv2.MORPH_RECT, (7, 7))
    wall_mask = cv2.dilate(wall_mask, wall_kernel2, iterations=2)
    wall_mask = cv2.morphologyEx(wall_mask, cv2.MORPH_CLOSE, wall_kernel2, iterations=2)
    room_mask2 = cv2.bitwise_not(wall_mask)
    regions2 = _extract_regions_from_mask(room_mask2, total_area)
    if len(regions2) >= 2:
        return regions2

    # ── STRATEGY 3: Sauvola local thresholding (photo-of-printed-plan) ── (CF-2)
    if is_photo:
        # Enhance contrast first
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(gray)
        sauvola_binary = _sauvola_threshold(enhanced, window_size=31, k=0.15)
        # Invert so walls are white, rooms are black → then invert for room mask
        wall_sauvola = cv2.bitwise_not(sauvola_binary)
        wall_sauvola = cv2.dilate(wall_sauvola, wall_kernel2, iterations=2)
        wall_sauvola = cv2.morphologyEx(wall_sauvola, cv2.MORPH_CLOSE, wall_kernel2, iterations=2)
        room_mask3 = cv2.bitwise_not(wall_sauvola)
        room_mask3 = cv2.erode(room_mask3, door_kernel, iterations=1)
        room_mask3 = cv2.dilate(room_mask3, door_kernel, iterations=1)
        regions3 = _extract_regions_from_mask(room_mask3, total_area)
        if len(regions3) >= 1:
            return regions3

    # Return whatever we got from strategy 2
    return regions2


# ──────────────────────────────────────────────────────────────────────
# MAIN PARSE ENTRY POINT
# ──────────────────────────────────────────────────────────────────────

def parse_blueprint(image_path: str, uploads_dir: str = "uploads") -> dict:
    """
    Architectural Blueprint Room Dimension Analyzer with Multi-Anchor Scale Calibration.

    Pipeline:
      1. Multi-strategy room detection (white interiors / HSV walls / adaptive / Sauvola).
      2. Doorway gap sealing via morphological operations.
      3. Multi-anchor scale calibration (dimension OCR → scale bar → doors → heuristic).
      4. Per-room OCR to read labels and dimension annotations.
      5. Abbreviation-aware AICTE APH 2024-27 Annexure-3 compliance evaluation.
      6. Color-coded annotated floor plan output (Green = Compliant, Red = Deficient).
    """
    if not os.path.exists(image_path):
        return {"error": f"File not found: {image_path}"}

    img = cv2.imread(image_path)
    if img is None:
        return {"error": "Failed to decode blueprint image"}

    h, w = img.shape[:2]

    # Detect photo vs blueprint
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    mean_saturation = float(hsv[:, :, 1].mean())
    is_photo = mean_saturation > 65.0
    input_format_warning = None
    if is_photo:
        input_format_warning = (
            f"High color saturation detected ({mean_saturation:.0f}). "
            "Image may be a photograph of a printed plan. "
            "Sauvola adaptive binarization + CLAHE enhancement applied."
        )

    # Step 1: Find room regions
    room_regions = find_room_regions(img)

    if not room_regions:
        return {
            "error": "No room boundaries detected. Ensure the image is a 2D floor plan "
                     "with visible wall lines separating rooms."
        }

    reader = get_ocr_reader()

    # Step 2: Multi-anchor scale calibration (CF-3)
    px_to_meters, scale_source, scale_confidence = auto_calibrate_scale(room_regions, img, reader)

    # Step 3: Analyze each room
    annotated = img.copy()
    overlay = img.copy()

    rooms = []
    total_measured_m2 = 0.0
    room_type_counts = {}  # Track room counts by type

    for idx, region in enumerate(room_regions[:15]):
        cnt = region["contour"]
        area_px = region["area_px"]
        rx, ry, rw, rh = region["bbox"]
        cx, cy = region["centroid"]

        # Convert pixel area to metric m² using calibrated scale
        area_m2 = round(float(area_px) * (px_to_meters ** 2), 1)

        # OCR inside room to read label + dimension text
        room_crop = img[max(0, ry):min(h, ry + rh), max(0, rx):min(w, rx + rw)]
        room_text = ""
        dimension_text = ""
        try:
            if room_crop.size > 0 and rw > 25 and rh > 25:
                crop_results = reader.readtext(room_crop, detail=0)
                room_text = " ".join(crop_results).strip()
                # Try to extract explicit dimension from this room's text
                dims = parse_dimension_pair(room_text)
                if dims:
                    # Use the explicitly written dimensions instead of pixel estimate
                    area_m2 = round(dims[0] * dims[1], 1)
                    dimension_text = f"{dims[0]:.2f}m × {dims[1]:.2f}m"
        except Exception:
            pass

        # Classify room type
        room_type, required_m2 = classify_room_from_text(room_text, area_m2)
        is_compliant = bool(area_m2 >= required_m2)
        status = "COMPLIANT" if is_compliant else "DEFICIENT"
        shortfall_m2 = round(max(0.0, required_m2 - area_m2), 1)
        total_measured_m2 += area_m2

        # Track room type counts
        if room_type not in room_type_counts:
            room_type_counts[room_type] = {"total": 0, "compliant": 0, "deficient": 0}
        room_type_counts[room_type]["total"] += 1
        room_type_counts[room_type]["compliant" if is_compliant else "deficient"] += 1

        # Color-coded overlay
        color = (35, 195, 50) if is_compliant else (35, 35, 220)
        cv2.drawContours(overlay, [cnt], -1, color, thickness=-1)
        cv2.drawContours(annotated, [cnt], -1, (10, 10, 10), thickness=2)

        # Label text
        display_name = room_text[:22] if room_text else room_type[:22]
        label_line1 = f"R{idx+1}: {display_name}"
        label_line2 = f"{area_m2}m2 | {status}"

        # Draw label badge
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.36
        thick = 1
        (tw1, th1), _ = cv2.getTextSize(label_line1, font, font_scale, thick)
        (tw2, th2), _ = cv2.getTextSize(label_line2, font, font_scale, thick)
        max_tw = max(tw1, tw2) + 10
        label_h = th1 + th2 + 16
        lx = max(5, cx - max_tw // 2)
        ly = max(5, cy - label_h // 2)

        cv2.rectangle(annotated, (lx - 4, ly - 2), (lx + max_tw, ly + label_h), (0, 0, 0), -1)
        cv2.rectangle(annotated, (lx - 4, ly - 2), (lx + max_tw, ly + label_h), color, 2)

        cv2.putText(annotated, label_line1, (lx, ly + th1 + 2),
                    font, font_scale, (255, 255, 255), thick, cv2.LINE_AA)
        cv2.putText(annotated, label_line2, (lx, ly + th1 + th2 + 10),
                    font, font_scale, (200, 255, 200) if is_compliant else (255, 180, 180),
                    thick, cv2.LINE_AA)

        rooms.append({
            "room_id":            f"Room #{idx + 1}",
            "room_type":          room_type,
            "display_name":       display_name,
            "ocr_label_detected": room_text if room_text else "(No text label detected)",
            "dimension_text":     dimension_text if dimension_text else "Estimated from pixel scale",
            "measured_area_m2":   area_m2,
            "required_area_m2":   required_m2,
            "status":             status,
            "is_compliant":       is_compliant,
            "shortfall_m2":       shortfall_m2,
            "aph_clause":         "APH 2024-27 Annexure-3 Clause 3.2.1"
        })

    # Blend overlay
    cv2.addWeighted(overlay, 0.30, annotated, 0.70, 0, annotated)

    compliant_count = sum(1 for r in rooms if r["is_compliant"])
    deficient_count = len(rooms) - compliant_count
    overall_status = "PASSED" if deficient_count == 0 else "DEFICIENCIES_DETECTED"

    base_name = os.path.splitext(os.path.basename(image_path))[0]
    annotated_filename = f"{base_name}_blueprint_annotated.jpg"
    annotated_path = os.path.join(uploads_dir, annotated_filename)
    cv2.imwrite(annotated_path, annotated)

    # Per-type compliance summary
    type_summary = {}
    for rtype, counts in room_type_counts.items():
        type_summary[rtype] = f"{counts['compliant']}/{counts['total']} compliant"

    return {
        "overall_status":        overall_status,
        "total_rooms_detected":  len(rooms),
        "compliant_rooms":       compliant_count,
        "deficient_rooms":       deficient_count,
        "total_carpet_area_m2":  round(total_measured_m2, 1),
        "annotated_image_url":   f"/uploads/{annotated_filename}",
        "input_format_warning":  input_format_warning,
        "scale_calibration":     f"{px_to_meters:.6f} m/px ({scale_source})",
        "scale_confidence":      scale_confidence,
        "room_type_summary":     type_summary,
        "rooms":                 rooms,
        "summary": (
            f"Detected {len(rooms)} room compartments. "
            f"Scale: {px_to_meters:.5f} m/px ({scale_source}). "
            f"Confidence: {scale_confidence:.0%}. "
            f"{compliant_count} meet AICTE APH 2024-27 minimum carpet area norms, "
            f"{deficient_count} require infrastructure compliance review."
        )
    }
