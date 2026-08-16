import { useParams, Link } from 'react-router-dom';
import ComplianceScore from '@/components/ui/ComplianceScore';
import StatusBadge from '@/components/ui/StatusBadge';
import { Building2, FileText, Camera, Video, ArrowLeft, ExternalLink, Calendar, MapPin, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ApplicationDetail() {
  const { id } = useParams();

  const timeline = [
    { name: 'Application Submitted', date: 'Aug 10, 2026 — 10:42 AM', status: 'complete', actor: 'Institution' },
    { name: 'AI Pre-Screening', date: 'Aug 10, 2026 — 10:43 AM', status: 'complete', actor: 'AI System' },
    { name: 'Document Verification', date: 'Aug 10, 2026 — 10:44 AM', status: 'complete', actor: 'AI System' },
    { name: 'Blueprint / Spatial Audit', date: 'Aug 10, 2026 — 10:47 AM', status: 'complete', actor: 'AI System' },
    { name: 'Infrastructure Audit', date: 'Aug 11, 2026 — 10:51 AM', status: 'warning', actor: 'AI System' },
    { name: 'Unified Compliance', date: 'Pending', status: 'upcoming', actor: 'AI System' },
    { name: 'Evaluator Assignment', date: 'Pending Assignment', status: 'current', actor: '' },
    { name: 'Human Review', date: 'Pending', status: 'upcoming', actor: '' },
    { name: 'Final Decision', date: 'Pending', status: 'upcoming', actor: '' },
  ];

  const statusDot = {
    complete: <div className="w-5 h-5 rounded-full bg-success-dim border-2 border-success flex items-center justify-center"><CheckCircle2 className="w-3 h-3 text-success" /></div>,
    warning:  <div className="w-5 h-5 rounded-full bg-warning-dim border-2 border-warning flex items-center justify-center"><AlertCircle className="w-3 h-3 text-warning" /></div>,
    current:  <div className="w-5 h-5 rounded-full bg-info-dim border-2 border-info flex items-center justify-center"><Clock className="w-3 h-3 text-info" /></div>,
    upcoming: <div className="w-5 h-5 rounded-full bg-surface-elevated border-2 border-border-strong"></div>,
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Back link */}
      <Link to="/applications" className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-accent-blue transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Applications
      </Link>

      {/* Application Header */}
      <div className="bg-surface-panel border border-border-default rounded-lg p-6 shadow-panel">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold tracking-tight text-brand-navy">
                Application {id || '#AICTE-2026-01842'}
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-text-muted border border-border-default rounded bg-surface-elevated">
                DEMO DATA
              </span>
            </div>
            <h2 className="text-lg text-text-secondary font-medium mb-3">Mumbai Institute of Technology</h2>
            <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted">
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Maharashtra, Western Region</span>
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Submitted Aug 10, 2026</span>
              <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4" /> B.Tech Computer Science</span>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 flex-shrink-0">
            <StatusBadge status="review" label="UNDER EVALUATOR REVIEW" size="md" />
            <div className="flex items-center gap-2">
              <button className="px-4 py-2 border border-border-default rounded-lg bg-surface-base text-sm font-medium text-text-secondary hover:bg-surface-elevated transition-colors">
                Return for Revision
              </button>
              <button className="px-4 py-2 bg-success text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-sm">
                <CheckCircle2 className="w-4 h-4" /> Grant Approval
              </button>
            </div>
            <p className="text-xs text-text-muted italic">*Final approval remains with authorized evaluator</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Score + Timeline */}
        <div className="lg:col-span-1 space-y-4">

          {/* Overall Score */}
          <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel text-center">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-4">Overall AI Confidence</h3>
            <ComplianceScore score={87} size="xl" />
            <p className="text-xs text-text-secondary mt-4 leading-relaxed">
              Based on multimodal evidence across 4 AI inspection engines.
            </p>
            <div className="mt-3 pt-3 border-t border-border-default">
              <span className="text-[10px] font-semibold text-info uppercase tracking-widest">AI-ASSISTED ANALYSIS</span>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-4">Approval Timeline</h3>
            <div className="space-y-0">
              {timeline.map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="flex-shrink-0 mt-0.5">{statusDot[step.status as keyof typeof statusDot]}</div>
                    {i < timeline.length - 1 && (
                      <div className={cn('w-0.5 flex-1 my-1 min-h-[20px]', 
                        step.status === 'complete' ? 'bg-success/30' : 'bg-border-default'
                      )}></div>
                    )}
                  </div>
                  <div className="pb-4">
                    <p className={cn('text-sm font-medium', step.status === 'upcoming' ? 'text-text-muted' : 'text-text-primary')}>{step.name}</p>
                    <p className="text-xs text-text-muted mt-0.5">{step.date}</p>
                    {step.actor && <p className="text-[10px] text-text-dim mt-0.5 uppercase tracking-wide">{step.actor}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Module Results */}
        <div className="lg:col-span-3 space-y-4">

          {/* Warning Banner */}
          <div className="flex items-start gap-3 p-4 bg-warning-dim border border-warning/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-warning mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-text-primary">Infrastructure evidence requires manual review</h4>
              <p className="text-sm text-text-secondary mt-0.5">Computer vision detected a potential spatial deficiency in the submitted blueprint, though hardware assets were verified.</p>
            </div>
          </div>

          {/* Module Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Documents */}
            <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel hover:border-accent-blue/40 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-info-dim rounded-lg text-info group-hover:bg-accent-blue group-hover:text-white transition-colors">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary text-sm">Document Verification</h3>
                    <p className="text-xs text-text-muted">OCR & Authenticity</p>
                  </div>
                </div>
                <ComplianceScore score={94} size="sm" />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center py-1 border-b border-border-default">
                  <span className="text-text-secondary">Deeds & NOC</span>
                  <StatusBadge status="verified" size="sm" />
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-text-secondary">Faculty IDs</span>
                  <StatusBadge status="verified" size="sm" />
                </div>
              </div>
              <Link to="/documents" className="mt-4 text-xs font-medium text-accent-blue flex items-center gap-1 hover:underline">
                Open Workspace <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Infrastructure */}
            <div className="bg-surface-panel border border-warning/30 rounded-lg p-5 shadow-panel hover:border-warning/60 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-warning-dim rounded-lg text-warning">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary text-sm">Blueprint & Spatial Compliance</h3>
                    <p className="text-xs text-text-muted">Spatial & Layout Analysis</p>
                  </div>
                </div>
                <ComplianceScore score={81} size="sm" />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center py-1 border-b border-border-default">
                  <span className="text-text-secondary">Blueprint Analysis</span>
                  <StatusBadge status="deficient" size="sm" />
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-text-secondary">Total Area</span>
                  <StatusBadge status="verified" size="sm" />
                </div>
              </div>
              <Link to="/blueprint" className="mt-4 text-xs font-medium text-warning flex items-center gap-1 hover:underline">
                Review Deficiencies <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Hardware */}
            <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel hover:border-accent-blue/40 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-info-dim rounded-lg text-info group-hover:bg-accent-blue group-hover:text-white transition-colors">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary text-sm">Infrastructure & Asset Audit</h3>
                    <p className="text-xs text-text-muted">Hardware Asset Detection</p>
                  </div>
                </div>
                <ComplianceScore score={98} size="sm" />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center py-1 border-b border-border-default">
                  <span className="text-text-secondary">PC Count (≥20)</span>
                  <StatusBadge status="verified" size="sm" />
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-text-secondary">Smart Boards</span>
                  <StatusBadge status="verified" size="sm" />
                </div>
              </div>
              <Link to="/photo" className="mt-4 text-xs font-medium text-accent-blue flex items-center gap-1 hover:underline">
                Open Workspace <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Video */}
            <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel hover:border-accent-blue/40 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-success-dim rounded-lg text-success">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text-primary text-sm">EVC / Video Forensics</h3>
                    <p className="text-xs text-text-muted">Anti-Spoof Forensic</p>
                  </div>
                </div>
                <ComplianceScore score={100} size="sm" />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center py-1 border-b border-border-default">
                  <span className="text-text-secondary">Moiré Check</span>
                  <StatusBadge status="passed" size="sm" />
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-text-secondary">Duration Check (30 min)</span>
                  <StatusBadge status="passed" size="sm" />
                </div>
              </div>
              <Link to="/video" className="mt-4 text-xs font-medium text-accent-blue flex items-center gap-1 hover:underline">
                Open Workspace <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Regulatory Note */}
          <div className="bg-surface-elevated border border-border-default rounded-lg p-4 text-center">
            <p className="text-xs text-text-secondary">
              <span className="font-semibold text-brand-navy">AI-ASSISTED ANALYSIS</span> — Final approval decision remains with the authorized AICTE evaluator. AI findings are advisory only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
