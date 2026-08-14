"""
AICTE Approval Process CV & AI Engine
Modules for Document OCR, Blueprint Dimension Parsing, Photo Asset Counting, and Video Anti-Spoofing.
"""

from .ocr_pipeline import run_ocr
from .blueprint_parser import parse_blueprint
from .photo_analyzer import analyze_photo
from .video_inspector import inspect_video

__all__ = ["run_ocr", "parse_blueprint", "analyze_photo", "inspect_video"]
