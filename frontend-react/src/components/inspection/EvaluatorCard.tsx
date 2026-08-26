import type { Evaluator } from '@/types/api';
import { cn } from '@/lib/utils';
import { Briefcase, MapPin, CheckCircle2 } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

interface EvaluatorCardProps {
  evaluator: Evaluator;
  isTopMatch?: boolean;
}

export default function EvaluatorCard({ evaluator, isTopMatch = false }: EvaluatorCardProps) {
  const isHeavy = (evaluator.active_cases / evaluator.max_capacity) >= 0.7;
  const progressPct = Math.round((evaluator.active_cases / Math.max(evaluator.max_capacity, 1)) * 100);

  return (
    <div 
      className={cn(
        'bg-surface-panel border rounded-lg shadow-panel flex flex-col transition-all duration-200',
        isTopMatch ? 'border-accent-blue shadow-elevated' : 'border-border-default hover:border-border-strong hover:shadow-elevated'
      )}
    >
      {isTopMatch && (
        <div className="absolute top-0 inset-x-0 h-1 bg-accent-blue"></div>
      )}
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-text-primary text-lg">{evaluator.name}</h3>
              {isTopMatch && <StatusBadge status="passed" label="★ Best Match" size="sm" showDot={false} />}
            </div>
            <p className="text-sm text-text-secondary flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              {evaluator.designation} • {evaluator.institution}
            </p>
            <p className="text-xs text-text-muted flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5" />
              {evaluator.city}, {evaluator.state} • {evaluator.experience_years} yrs exp
            </p>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-2xl font-bold text-accent-blue tracking-tight">{evaluator.overall_match_score}%</span>
            <span className="text-[10px] text-text-muted uppercase tracking-widest mt-0.5">Match Score</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {evaluator.domains.map((d, i) => (
            <span key={i} className="px-2 py-1 bg-surface-elevated border border-border-default rounded text-xs text-text-secondary">
              {d}
            </span>
          ))}
        </div>

        <div className="mt-auto">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-text-muted">Workload Capacity</span>
            <span className="text-text-primary font-medium">{evaluator.active_cases} / {evaluator.max_capacity}</span>
          </div>
          <div className="h-1.5 bg-surface-elevated rounded-full overflow-hidden">
            <div 
              className={cn('h-full rounded-full transition-all duration-1000', isHeavy ? 'bg-warning' : 'bg-success')}
              style={{ width: `${progressPct}%` }}
            ></div>
          </div>
        </div>
      </div>
      
      <div className="px-5 py-3 border-t border-border-default bg-surface-elevated flex justify-end">
        <button className="flex items-center gap-1.5 text-sm font-semibold text-white bg-accent-blue hover:opacity-90 px-4 py-1.5 rounded-lg transition-all shadow-sm">
          <CheckCircle2 className="w-4 h-4" />
          Assign Scrutiny
        </button>
      </div>
    </div>
  );
}
