import { ShieldCheck, ArrowRight, ExternalLink } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';

export default function ComplianceCenter() {
  const reqs = [
    { rule: "Annexure-3: Computer Lab Area", required: "≥ 66 m²", status: "compliant", ev: "Blueprint Scanner" },
    { rule: "Annexure-4: Computing Assets", required: "≥ 20 units", status: "review", ev: "Photo YOLOv8" },
    { rule: "Clause 1.9: EVC Video Duration", required: "30 mins", status: "compliant", ev: "Video Inspector" },
    { rule: "Clause 2.1: Fire Safety NOC", required: "Valid OCR", status: "compliant", ev: "Document OCR" },
    { rule: "Clause 3.4: Library Reading Area", required: "≥ 150 m²", status: "deficient", ev: "Blueprint Scanner" },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">Compliance Center</h1>
          <span className="demo-label">RAG READY</span>
        </div>
        <p className="text-text-secondary mt-1">Central repository tracking institutional adherence to AICTE Approval Process Handbook (APH).</p>
      </div>

      <div className="panel p-6 border-accent-blue/20 bg-accent-blue/5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-accent-blue/20 flex items-center justify-center text-accent-blue flex-shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary">Future RAG Integration Point</h3>
            <p className="text-sm text-text-secondary mt-1 mb-3">
              This workspace is architected to integrate with a future LLM/RAG engine. The CV modules currently hardcode specific APH rules (like 66m² for a lab), but eventually this center will dynamically pull rules from the AICTE handbook and map them to CV evidence.
            </p>
            <button className="text-xs font-medium text-accent-blue hover:underline flex items-center gap-1">
              Read architectural design doc <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold mt-8 mb-4">Simulated Requirements Matrix</h3>
      
      <div className="space-y-3">
        {reqs.map((r, i) => (
          <div key={i} className="panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-border-strong transition-colors group">
            <div className="flex-1">
              <h4 className="font-medium text-text-primary">{r.rule}</h4>
              <div className="flex items-center gap-4 mt-2 text-xs text-text-muted">
                <span><strong className="text-text-secondary">Norm:</strong> {r.required}</span>
                <span><strong className="text-text-secondary">Source:</strong> AICTE APH 2024</span>
                <span className="flex items-center gap-1 text-accent-cyan"><ArrowRight className="w-3 h-3" /> {r.ev}</span>
              </div>
            </div>
            <div>
              <StatusBadge status={r.status as any} size="md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
