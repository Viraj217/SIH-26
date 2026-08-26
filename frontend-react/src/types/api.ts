// ─────────────────────────────────────────────────────────────
// API Response Types — matches FastAPI backend contracts exactly
// DO NOT rename or remove any field without updating the backend
// ─────────────────────────────────────────────────────────────

// ── Health ──────────────────────────────────────────────────
export interface HealthResponse {
  status: string;
  system: string;
  version: string;
}

// ── Stats ───────────────────────────────────────────────────
export interface StatsResponse {
  total_applications_received: number;
  ai_auto_verified: number;
  deficiencies_detected: number;
  average_processing_time_hours: number;
  manual_review_reduction_pct: string;
  active_evaluators_online: number;
}

// ── Blueprint / Spatial Parser ───────────────────────────────
export interface RoomResult {
  room_id: string;
  room_type: string;
  display_name: string;
  measured_area_m2: number;
  required_area_m2: number;
  shortfall_m2: number;
  is_compliant: boolean;
  ocr_label_detected?: string;
  dimension_text?: string;
}

export interface BlueprintResponse {
  rooms: RoomResult[];
  total_carpet_area_m2: number;
  total_rooms_detected: number;
  compliant_rooms: number;
  overall_status: 'PASSED' | 'FAILED';
  scale_calibration?: string;
  scale_confidence?: string;
  annotated_image_url: string;
  error?: string;
}

// ── OCR / Document Intelligence ──────────────────────────────
export interface OCRResponse {
  status: string;
  is_verified: boolean;
  ocr_confidence: number;
  blur_score: number;
  image_quality: string;
  is_blurry: boolean;
  total_words_extracted: number;
  keywords_found: string[];
  extracted_text_preview: string;
  annotated_image_url: string;
  action_required: string;
  error?: string;
}

// ── Photo / Hardware Analyzer ────────────────────────────────
export interface WorkstationBreakdown {
  complete: number;
  partial: number;
  monitor_only: number;
  total: number;
}

export interface PhotoResponse {
  is_compliant: boolean;
  status: string;
  room_type: string;
  detected_pcs_count: number;
  required_pcs_min: number;
  seating_capacity_estimate: number;
  detected_projectors: number;
  whiteboard_detected: boolean;
  workstations?: WorkstationBreakdown;
  detection_strategy: string;
  evaluation_notes: string;
  aph_norm_reference: string;
  annotated_image_url: string;
  interpolated_pcs?: number;
  error?: string;
}

// ── Lab Compliance (Unified) ─────────────────────────────────
export interface LabComplianceResponse {
  room_type: string;
  overall_status: 'COMPLIANT' | 'PARTIAL' | 'DEFICIENT';
  overall_score: number;
  spatial_score: number;
  equipment_score: number;
  blueprint_result: BlueprintResponse;
  photo_result: PhotoResponse;
  recommendations: string[];
  scoring_method: string;
  aph_reference: string;
  error?: string;
}

// ── Video / EVC Inspector ────────────────────────────────────
export interface VideoResponse {
  verdict: string;
  duration_minutes: number;
  is_duration_valid: boolean;
  total_frames_analyzed: number;
  moire_fraud_percentage: number;
  average_spectral_ratio: number;
  fraud_suspected: boolean;
  aph_clause: string;
  recommendation: string;
  keyframe_previews: string[];
  error?: string;
}

// ── Evaluator Matching ───────────────────────────────────────
export interface ScoreBreakdown {
  domain_expertise: number;
  workload_availability: number;
  geographic_proximity: number;
  seniority: number;
}

export interface Evaluator {
  id: string;
  name: string;
  designation: string;
  institution: string;
  city: string;
  state: string;
  domains: string[];
  experience_years: number;
  active_cases: number;
  max_capacity: number;
  overall_match_score: number;
  scores_breakdown: ScoreBreakdown;
  recommendation: string;
}

export interface EvaluatorMatchResponse {
  discipline_queried: string;
  applicant_location: string;
  matched_evaluators: Evaluator[];
}

// ── Generic ──────────────────────────────────────────────────
export interface APIError {
  message: string;
  detail?: string;
}

// ── AICTE RAG Search ─────────────────────────────────────────
export interface RagSearchResult {
  id: number;
  document: string;
  page: number | string;
  section: string;
  similarity: number;
  content: string;
}

export interface RagSearchResponse {
  question: string;
  results: RagSearchResult[];
}

// ── Institute Compliance Evaluation ─────────────────────────
export interface InstituteEvaluationPayload {
  institute_name: string;
  program: string;
  proposed_intake: number;
  faculty_count: number;
  laboratory_space: string;
  computer_infrastructure: string;
  library_facilities: string;
  administrative_amenities_areas: string;
}

export interface InstituteEvaluationSource {
  id: number;
  document: string;
  page: number | string;
  section: string;
  similarity: number;
  content: string;
}

export interface InstituteEvaluationResponse {
  institute?: Record<string, any>;
  analysis: string | Record<string, any>;
  sources: InstituteEvaluationSource[];
}

