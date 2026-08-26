import { useState, type FormEvent } from 'react';
import { evaluateInstitute } from '@/services/api';
import type {
  InstituteEvaluationPayload,
  InstituteEvaluationResponse,
} from '@/types/api';
import { EmptyState, LoadingState, ErrorState } from '@/components/ui/States';
import { Building2, ClipboardCheck, RotateCcw, Sparkles, FileText, CheckCircle2 } from 'lucide-react';

const EXAMPLE_DATA: InstituteEvaluationPayload = {
  institute_name: 'ABC Institute of Technology',
  program: 'Computer Engineering',
  proposed_intake: 60,
  faculty_count: 10,
  laboratory_space:
    'Adequate laboratory space is available for the proposed intake, including first-year laboratories and program-specific laboratories.',
  computer_infrastructure:
    '60 computers with internet connectivity and a dedicated computer centre are available.',
  library_facilities:
    'The institute has a central library with sufficient books, journals, digital resources, reading space, and seating capacity for students.',
  administrative_amenities_areas:
    'The institute has administrative offices, faculty rooms, student amenities, common facilities, and other required administrative and supporting areas.',
};

export default function InstituteCompliance() {
  const [formData, setFormData] = useState<{
    institute_name: string;
    program: string;
    proposed_intake: string;
    faculty_count: string;
    laboratory_space: string;
    computer_infrastructure: string;
    library_facilities: string;
    administrative_amenities_areas: string;
  }>({
    institute_name: '',
    program: '',
    proposed_intake: '',
    faculty_count: '',
    laboratory_space: '',
    computer_infrastructure: '',
    library_facilities: '',
    administrative_amenities_areas: '',
  });

  const [result, setResult] = useState<InstituteEvaluationResponse | null>(null);
  const [submittedInstitute, setSubmittedInstitute] = useState<InstituteEvaluationPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (
    field: keyof typeof formData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLoadExample = () => {
    setFormData({
      institute_name: EXAMPLE_DATA.institute_name,
      program: EXAMPLE_DATA.program,
      proposed_intake: String(EXAMPLE_DATA.proposed_intake),
      faculty_count: String(EXAMPLE_DATA.faculty_count),
      laboratory_space: EXAMPLE_DATA.laboratory_space,
      computer_infrastructure: EXAMPLE_DATA.computer_infrastructure,
      library_facilities: EXAMPLE_DATA.library_facilities,
      administrative_amenities_areas: EXAMPLE_DATA.administrative_amenities_areas,
    });
  };

  const handleClear = () => {
    setFormData({
      institute_name: '',
      program: '',
      proposed_intake: '',
      faculty_count: '',
      laboratory_space: '',
      computer_infrastructure: '',
      library_facilities: '',
      administrative_amenities_areas: '',
    });
    setResult(null);
    setSubmittedInstitute(null);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!formData.program || !formData.proposed_intake || !formData.faculty_count) {
      setError('Please fill in Program, Proposed Intake, and Faculty Count.');
      return;
    }

    const proposedIntakeNum = Number(formData.proposed_intake);
    const facultyCountNum = Number(formData.faculty_count);

    if (isNaN(proposedIntakeNum) || proposedIntakeNum <= 0) {
      setError('Please enter a valid positive number for Proposed Intake.');
      return;
    }

    if (isNaN(facultyCountNum) || facultyCountNum < 0) {
      setError('Please enter a valid non-negative number for Faculty Count.');
      return;
    }

    const payload: InstituteEvaluationPayload = {
      institute_name: formData.institute_name.trim() || 'ABC Institute of Technology',
      program: formData.program.trim(),
      proposed_intake: proposedIntakeNum,
      faculty_count: facultyCountNum,
      laboratory_space: formData.laboratory_space.trim(),
      computer_infrastructure: formData.computer_infrastructure.trim(),
      library_facilities: formData.library_facilities.trim(),
      administrative_amenities_areas: formData.administrative_amenities_areas.trim(),
    };

    setLoading(true);
    setError(null);
    setResult(null);
    setSubmittedInstitute(payload);

    try {
      const data = await evaluateInstitute(payload);
      setResult(data);
    } catch (err: any) {
      console.error('Institute compliance evaluation failed:', err);
      setError(
        'Compliance evaluation failed. Please verify the submitted information and ensure the RAG engine is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderAnalysisContent = (analysis: string | Record<string, any>) => {
    if (!analysis) return <p className="text-text-secondary">No analysis returned.</p>;

    if (typeof analysis === 'object') {
      return (
        <div className="space-y-2">
          {Object.entries(analysis).map(([key, val]) => (
            <div key={key} className="bg-surface-elevated p-3 rounded-md border border-border-default">
              <span className="font-semibold text-text-primary capitalize">{key.replace(/_/g, ' ')}: </span>
              <span className="text-text-secondary">{typeof val === 'object' ? JSON.stringify(val) : String(val)}</span>
            </div>
          ))}
        </div>
      );
    }

    // Split paragraphs safely and render
    const paragraphs = String(analysis).split(/\n\s*\n/);
    return (
      <div className="space-y-3 text-text-primary text-sm leading-relaxed">
        {paragraphs.map((para, idx) => (
          <p key={idx} className="whitespace-pre-wrap">
            {para.trim()}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Institute Compliance Evaluation</h1>
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-text-muted border border-border-default rounded bg-surface-elevated">
            COMPLIANCE EVALUATOR
          </span>
        </div>
        <p className="text-text-secondary text-sm">
          Submit institute details and infrastructure metrics to evaluate compliance against AICTE Approval Process Handbook norms.
        </p>
      </div>

      {/* Form Section */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleLoadExample}
            className="bg-surface-elevated hover:bg-surface-elevated/80 text-accent-blue border border-border-default font-medium px-3.5 py-1.5 rounded-md transition-all flex items-center gap-1.5 text-xs cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Load Example Data
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="bg-surface-elevated hover:bg-surface-elevated/80 text-text-secondary border border-border-default font-medium px-3.5 py-1.5 rounded-md transition-all flex items-center gap-1.5 text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>

        {/* Section 1: Basic Information */}
        <div className="bg-surface-panel border border-border-default rounded-lg p-6 shadow-panel space-y-4">
          <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider border-b border-border-default pb-2">
            Section A: Institute Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="institute_name" className="block text-xs font-semibold text-text-secondary mb-1">
                Institute Name
              </label>
              <input
                id="institute_name"
                type="text"
                value={formData.institute_name}
                onChange={(e) => handleInputChange('institute_name', e.target.value)}
                placeholder="ABC Institute of Technology"
                className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
              />
            </div>

            <div>
              <label htmlFor="program" className="block text-xs font-semibold text-text-secondary mb-1">
                Program *
              </label>
              <input
                id="program"
                type="text"
                required
                value={formData.program}
                onChange={(e) => handleInputChange('program', e.target.value)}
                placeholder="Computer Engineering"
                className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="proposed_intake" className="block text-xs font-semibold text-text-secondary mb-1">
                  Proposed Intake *
                </label>
                <input
                  id="proposed_intake"
                  type="number"
                  required
                  min="1"
                  value={formData.proposed_intake}
                  onChange={(e) => handleInputChange('proposed_intake', e.target.value)}
                  placeholder="60"
                  className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
                />
              </div>

              <div>
                <label htmlFor="faculty_count" className="block text-xs font-semibold text-text-secondary mb-1">
                  Faculty Count *
                </label>
                <input
                  id="faculty_count"
                  type="number"
                  required
                  min="0"
                  value={formData.faculty_count}
                  onChange={(e) => handleInputChange('faculty_count', e.target.value)}
                  placeholder="10"
                  className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Infrastructure & Facilities */}
        <div className="bg-surface-panel border border-border-default rounded-lg p-6 shadow-panel space-y-4">
          <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider border-b border-border-default pb-2">
            Section B: Infrastructure & Facilities
          </h3>

          <div className="space-y-4">
            <div>
              <label htmlFor="laboratory_space" className="block text-xs font-semibold text-text-secondary mb-1">
                Laboratory Space
              </label>
              <textarea
                id="laboratory_space"
                rows={3}
                value={formData.laboratory_space}
                onChange={(e) => handleInputChange('laboratory_space', e.target.value)}
                placeholder="Adequate laboratory space is available for the proposed intake, including first-year laboratories and program-specific laboratories."
                className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
              />
            </div>

            <div>
              <label htmlFor="computer_infrastructure" className="block text-xs font-semibold text-text-secondary mb-1">
                Computer Infrastructure
              </label>
              <textarea
                id="computer_infrastructure"
                rows={3}
                value={formData.computer_infrastructure}
                onChange={(e) => handleInputChange('computer_infrastructure', e.target.value)}
                placeholder="60 computers with internet connectivity and a dedicated computer centre are available."
                className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
              />
            </div>

            <div>
              <label htmlFor="library_facilities" className="block text-xs font-semibold text-text-secondary mb-1">
                Library Facilities
              </label>
              <textarea
                id="library_facilities"
                rows={3}
                value={formData.library_facilities}
                onChange={(e) => handleInputChange('library_facilities', e.target.value)}
                placeholder="The institute has a central library with sufficient books, journals, digital resources, reading space, and seating capacity for students."
                className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
              />
            </div>

            <div>
              <label htmlFor="administrative_amenities_areas" className="block text-xs font-semibold text-text-secondary mb-1">
                Administrative / Amenities Areas
              </label>
              <textarea
                id="administrative_amenities_areas"
                rows={3}
                value={formData.administrative_amenities_areas}
                onChange={(e) => handleInputChange('administrative_amenities_areas', e.target.value)}
                placeholder="The institute has administrative offices, faculty rooms, student amenities, common facilities, and other required administrative and supporting areas."
                className="w-full bg-surface-elevated border border-border-default rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-border-focus transition-all"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent-blue hover:opacity-90 text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <ClipboardCheck className="w-5 h-5" />
          {loading ? 'Running Compliance Evaluation...' : 'Evaluate Compliance'}
        </button>
      </form>

      {/* Evaluation Output */}
      <div>
        {loading && (
          <LoadingState
            title="Running Compliance Evaluation..."
            description="Retrieving AICTE regulatory evidence and generating compliance assessment..."
          />
        )}

        {error && !loading && (
          <ErrorState
            title="Evaluation Failed"
            description={error}
          />
        )}

        {!loading && !error && !result && (
          <EmptyState
            title="Awaiting Evaluation Request"
            description="Fill in the institute details above or click 'Load Example Data' and submit to generate a compliance report."
            icon={<Building2 className="w-12 h-12 text-text-muted/40" />}
          />
        )}

        {!loading && !error && result && (
          <div className="space-y-6">
            {/* Institute Summary Card */}
            <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-text-muted">
                INSTITUTE SUMMARY
              </span>
              <h3 className="text-lg font-bold text-brand-navy">
                {result.institute?.institute_name || submittedInstitute?.institute_name || 'ABC Institute of Technology'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border-default">
                <div>
                  <span className="block text-xs text-text-muted">Program</span>
                  <span className="text-sm font-semibold text-text-primary">
                    {result.institute?.program || submittedInstitute?.program || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-text-muted">Proposed Intake</span>
                  <span className="text-sm font-semibold text-text-primary">
                    {result.institute?.proposed_intake ?? submittedInstitute?.proposed_intake ?? 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-text-muted">Faculty Count</span>
                  <span className="text-sm font-semibold text-text-primary">
                    {result.institute?.faculty_count ?? submittedInstitute?.faculty_count ?? 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* AI Compliance Assessment Card */}
            <div className="bg-surface-panel border border-border-default rounded-lg p-6 shadow-panel space-y-4">
              <div className="flex items-center gap-2 border-b border-border-default pb-3">
                <Sparkles className="w-5 h-5 text-accent-blue" />
                <h3 className="text-base font-bold text-brand-navy uppercase tracking-wider">
                  AI Compliance Assessment
                </h3>
              </div>
              <div className="bg-surface-elevated border border-border-default rounded-lg p-5">
                {renderAnalysisContent(result.analysis)}
              </div>
            </div>

            {/* Supporting AICTE Evidence */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-text-muted uppercase tracking-wider px-1">
                Supporting AICTE Evidence
              </h3>

              {!result.sources || result.sources.length === 0 ? (
                <div className="bg-surface-panel border border-border-default rounded-lg p-6 text-center text-text-secondary text-sm">
                  No supporting evidence sources returned.
                </div>
              ) : (
                <div className="space-y-4">
                  {result.sources.map((src, index) => {
                    const similarityPct = (src.similarity * 100).toFixed(1);
                    return (
                      <div
                        key={src.id || index}
                        className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel space-y-3 hover:border-border-strong transition-all"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-default pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-accent-blue bg-accent-blue-dim px-2 py-0.5 rounded border border-accent-blue/20">
                                SOURCE {String(index + 1).padStart(2, '0')}
                              </span>
                              <h4 className="text-sm font-bold text-brand-navy">
                                {src.document || 'AICTE Approval Process Handbook 2024-2027'}
                              </h4>
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-xs text-text-secondary">
                              <span>
                                Page: <strong className="text-text-primary">{src.page ?? 'N/A'}</strong>
                              </span>
                              <span>•</span>
                              <span>
                                Section: <strong className="text-text-primary">{src.section || 'General Norms'}</strong>
                              </span>
                            </div>
                          </div>

                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-success/10 border border-success/30 text-success">
                            {similarityPct}% MATCH
                          </span>
                        </div>

                        <div className="bg-surface-elevated border border-border-default rounded-lg p-4 font-mono text-xs text-text-primary leading-relaxed whitespace-pre-wrap">
                          {src.content}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
