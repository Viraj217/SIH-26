import { useParams, Link } from 'react-router-dom';
import ComplianceScore from '@/components/ui/ComplianceScore';
import StatusBadge from '@/components/ui/StatusBadge';
import AIInsightBanner from '@/components/inspection/AIInsightBanner';
import { Building2, FileText, Camera, Video, ShieldCheck, ArrowLeft, ExternalLink, Calendar, MapPin, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ApplicationDetail() {
  const { id } = useParams();

  const timeline = [
    { name: 'Submitted', date: 'Aug 10', status: 'complete' },
    { name: 'Document AI', date: 'Aug 10', status: 'complete' },
    { name: 'Infrastructure AI', date: 'Aug 11', status: 'warning' },
    { name: 'Evaluator Review', date: 'Pending', status: 'current' },
    { name: 'Final Decision', date: 'Pending', status: 'upcoming' },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <Link to="/applications" className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Applications
      </Link>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight text-text-primary">Application {id || '#AICTE-2026-01842'}</h1>
            <span className="demo-label">DEMO DATA</span>
          </div>
          <h2 className="text-xl text-text-secondary font-medium">Mumbai Institute of Technology</h2>
          
          <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-text-muted">
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Maharashtra, Western Region</span>
            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Submitted Aug 10, 2026</span>
            <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4" /> B.Tech Computer Science</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-3">
          <StatusBadge status="review" label="UNDER EVALUATOR REVIEW" size="md" />
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 border border-border-default rounded bg-surface-elevated text-sm font-medium hover:bg-surface-hover transition-colors">
              Reject / Return
            </button>
            <button className="px-4 py-2 bg-success text-surface-base rounded text-sm font-medium hover:bg-success-dim transition-colors flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Grant Approval
            </button>
          </div>
          <p className="text-xs text-text-muted mt-1">*Final approval remains with human officials</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-8">
        {/* Left Column: Overall Score & Timeline */}
        <div className="lg:col-span-1 space-y-6">
          <div className="panel p-6 flex flex-col items-center text-center">
            <h3 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-6">Overall AI Confidence</h3>
            <ComplianceScore score={87} size="xl" />
            <p className="text-sm text-text-secondary mt-6 leading-relaxed">
              Based on multimodal evidence processing across 4 computer vision engines.
            </p>
          </div>

          <div className="panel p-6">
            <h3 className="text-sm font-medium text-text-muted uppercase tracking-wider mb-6">Approval Pipeline</h3>
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border-strong before:to-transparent">
              {timeline.map((step, i) => (
                <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className={cn(
                    "flex items-center justify-center w-6 h-6 rounded-full border-2 bg-surface-base shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2",
                    step.status === 'complete' ? "border-success text-success" : 
                    step.status === 'warning' ? "border-warning text-warning" :
                    step.status === 'current' ? "border-accent-blue text-accent-blue" :
                    "border-border-strong text-text-muted"
                  )}>
                    {step.status === 'complete' ? <CheckCircle2 className="w-3.5 h-3.5" /> : 
                     step.status === 'warning' ? <ShieldCheck className="w-3 h-3" /> :
                     step.status === 'current' ? <Clock className="w-3.5 h-3.5" /> :
                     <div className="w-1.5 h-1.5 rounded-full bg-border-strong"></div>}
                  </div>
                  <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] flex flex-col px-4 md:px-0 md:group-odd:text-right">
                    <span className="font-medium text-sm text-text-primary">{step.name}</span>
                    <span className="text-xs text-text-muted">{step.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Module Details */}
        <div className="lg:col-span-3 space-y-4">
          <AIInsightBanner 
            type="warning"
            title="Infrastructure evidence requires manual review"
            message="Computer vision engines flagged a potential spatial deficiency in the submitted blueprint, though hardware assets were verified."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            
            {/* Documents */}
            <div className="panel p-5 hover:border-accent-blue/50 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-surface-elevated rounded text-text-primary group-hover:text-accent-blue transition-colors"><FileText className="w-5 h-5" /></div>
                  <div>
                    <h3 className="font-semibold">Document Intelligence</h3>
                    <p className="text-xs text-text-muted">OCR & Authenticity</p>
                  </div>
                </div>
                <ComplianceScore score={94} size="sm" />
              </div>
              <div className="space-y-2 text-sm text-text-secondary">
                <div className="flex justify-between"><span>Deeds & NOC</span><StatusBadge status="verified" size="sm" /></div>
                <div className="flex justify-between"><span>Faculty IDs</span><StatusBadge status="verified" size="sm" /></div>
              </div>
              <Link to="/documents" className="mt-4 text-xs font-medium text-accent-blue flex items-center gap-1 hover:underline">
                Open Workspace <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Infrastructure */}
            <div className="panel p-5 border-warning/30 hover:border-warning/60 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-warning/10 rounded text-warning"><Building2 className="w-5 h-5" /></div>
                  <div>
                    <h3 className="font-semibold">Infrastructure</h3>
                    <p className="text-xs text-text-muted">Spatial & Layout</p>
                  </div>
                </div>
                <ComplianceScore score={81} size="sm" />
              </div>
              <div className="space-y-2 text-sm text-text-secondary">
                <div className="flex justify-between"><span>Blueprint Analysis</span><StatusBadge status="deficient" size="sm" /></div>
                <div className="flex justify-between"><span>Total Area</span><StatusBadge status="verified" size="sm" /></div>
              </div>
              <Link to="/blueprint" className="mt-4 text-xs font-medium text-warning flex items-center gap-1 hover:underline">
                Review Deficiencies <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Hardware */}
            <div className="panel p-5 hover:border-accent-blue/50 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-surface-elevated rounded text-text-primary group-hover:text-accent-blue transition-colors"><Camera className="w-5 h-5" /></div>
                  <div>
                    <h3 className="font-semibold">Lab Hardware</h3>
                    <p className="text-xs text-text-muted">Asset Counting</p>
                  </div>
                </div>
                <ComplianceScore score={98} size="sm" />
              </div>
              <div className="space-y-2 text-sm text-text-secondary">
                <div className="flex justify-between"><span>PC Count</span><StatusBadge status="verified" size="sm" /></div>
                <div className="flex justify-between"><span>Smart Boards</span><StatusBadge status="verified" size="sm" /></div>
              </div>
              <Link to="/photo" className="mt-4 text-xs font-medium text-accent-blue flex items-center gap-1 hover:underline">
                Open Workspace <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Video */}
            <div className="panel p-5 hover:border-accent-blue/50 transition-colors group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-surface-elevated rounded text-text-primary group-hover:text-accent-blue transition-colors"><Video className="w-5 h-5" /></div>
                  <div>
                    <h3 className="font-semibold">EVC Video</h3>
                    <p className="text-xs text-text-muted">Anti-Spoof Forensic</p>
                  </div>
                </div>
                <ComplianceScore score={100} size="sm" />
              </div>
              <div className="space-y-2 text-sm text-text-secondary">
                <div className="flex justify-between"><span>Moire Check</span><StatusBadge status="passed" size="sm" /></div>
                <div className="flex justify-between"><span>Duration Check</span><StatusBadge status="passed" size="sm" /></div>
              </div>
              <Link to="/video" className="mt-4 text-xs font-medium text-accent-blue flex items-center gap-1 hover:underline">
                Open Workspace <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
