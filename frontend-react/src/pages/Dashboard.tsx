import { useState, useEffect } from 'react';
import { getStats } from '@/services/api';
import type { StatsResponse } from '@/types/api';
import { generateDemoId, cn } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  Files, CheckCircle2, AlertTriangle, Clock,
  ChevronRight, TrendingUp, TrendingDown,
  ArrowRight, Info
} from 'lucide-react';

// --- KPI Card ---
function KpiCard({ title, value, icon: Icon, color = 'neutral', trend, trendDir }: {
  title: string;
  value: string | number;
  icon: any;
  color?: 'blue' | 'green' | 'amber' | 'red' | 'neutral';
  trend?: string;
  trendDir?: 'up' | 'down';
}) {
  const colorMap = {
    blue:    { icon: 'bg-info-dim text-info',       indicator: 'bg-info' },
    green:   { icon: 'bg-success-dim text-success', indicator: 'bg-success' },
    amber:   { icon: 'bg-warning-dim text-warning', indicator: 'bg-warning' },
    red:     { icon: 'bg-critical-dim text-critical',indicator: 'bg-critical' },
    neutral: { icon: 'bg-surface-elevated text-text-secondary', indicator: 'bg-border-strong' },
  };
  const c = colorMap[color];

  return (
    <div className="bg-surface-panel border border-border-default rounded-lg p-5 shadow-panel hover:shadow-elevated transition-shadow flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', c.icon)}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
            trendDir === 'up' ? 'text-success bg-success-dim' : 'text-warning bg-warning-dim'
          )}>
            {trendDir === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend}
          </div>
        )}
      </div>
      <div>
        <div className="text-3xl font-bold text-text-primary tracking-tight">{value}</div>
        <div className="text-sm text-text-secondary mt-1">{title}</div>
      </div>
      <div className={cn('h-1 rounded-full w-10', c.indicator)}></div>
    </div>
  );
}

// --- Pipeline Stage ---
function PipelineStage({ label, count, active }: { label: string; count: number; active?: boolean }) {
  return (
    <div className={cn(
      'flex flex-col items-center text-center px-4 py-3 rounded-lg border transition-colors',
      active
        ? 'bg-accent-blue-dim border-accent-blue'
        : 'bg-surface-panel border-border-default'
    )}>
      <div className={cn('text-xl font-bold', active ? 'text-accent-blue' : 'text-text-primary')}>{count}</div>
      <div className={cn('text-xs mt-1', active ? 'text-accent-blue' : 'text-text-secondary')}>{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then(data => setStats(data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const demoApplications = [
    { id: generateDemoId(), inst: 'Mumbai Institute of Technology', program: 'B.Tech CS', date: '2026-08-10', stage: 'AI Pre-Screening', risk: 'Low', status: 'processing' },
    { id: generateDemoId(), inst: 'Pune Engineering College', program: 'M.Tech Data Science', date: '2026-08-09', stage: 'Infrastructure Review', risk: 'High', status: 'deficient' },
    { id: generateDemoId(), inst: 'Bangalore Tech University', program: 'MBA', date: '2026-08-09', stage: 'Evaluator Review', risk: 'Medium', status: 'review' },
    { id: generateDemoId(), inst: 'Delhi College of Engineering', program: 'B.Tech Mechanical', date: '2026-08-08', stage: 'Final Decision', risk: 'Low', status: 'compliant' },
    { id: generateDemoId(), inst: 'Chennai Institute of Tech', program: 'B.Tech ECE', date: '2026-08-07', stage: 'Document Verification', risk: 'Medium', status: 'review' },
  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">AICTE Approval Overview</h1>
          <p className="text-text-secondary mt-1 text-sm">Monitor applications, compliance and evaluation activity across all regions.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-success-dim text-success text-xs font-semibold rounded-full border border-success/20">
            <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
            Live System
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-surface-elevated border border-border-default text-text-muted text-[10px] font-mono uppercase tracking-widest rounded">
            DEMO DATA
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Applications"
          value={loading ? '—' : (stats?.total_applications_received?.toLocaleString() || '1,420')}
          icon={Files}
          color="blue"
        />
        <KpiCard
          title="AI Auto-Verified"
          value={loading ? '—' : (stats?.manual_review_reduction_pct || '83.4%')}
          icon={CheckCircle2}
          color="green"
          trend="+2.1%"
          trendDir="up"
        />
        <KpiCard
          title="Deficiencies Flagged"
          value={loading ? '—' : (stats?.deficiencies_detected || '236')}
          icon={AlertTriangle}
          color="amber"
        />
        <KpiCard
          title="Avg. Processing Time"
          value={loading ? '—' : `${stats?.average_processing_time_hours ?? '1.8'} hrs`}
          icon={Clock}
          color="neutral"
          trend="-0.4 hrs"
          trendDir="up"
        />
      </div>

      {/* AI Insight Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex items-start gap-3 p-4 rounded-lg border bg-warning-dim border-warning/20">
          <AlertTriangle className="w-5 h-5 text-warning mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-semibold text-text-primary">12 applications require manual infrastructure review</h4>
            <p className="text-sm text-text-secondary mt-0.5">AI has detected significant spatial area shortfalls in recently submitted blueprints from the Western Region.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-4 rounded-lg border bg-info-dim border-info/20">
          <Info className="w-5 h-5 text-info mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-semibold text-text-primary">3 evaluator domains are above recommended workload</h4>
            <p className="text-sm text-text-secondary mt-0.5">Computer Science and MBA evaluators in Maharashtra are nearing capacity. Consider redistribution.</p>
          </div>
        </div>
      </div>

      {/* Application Pipeline */}
      <div className="bg-surface-panel border border-border-default rounded-lg p-6 shadow-panel">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-brand-navy">Application Approval Pipeline</h2>
          <span className="text-xs text-text-muted">Current distribution across stages</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PipelineStage label="Submitted" count={142} />
          <ArrowRight className="w-4 h-4 text-text-muted flex-shrink-0" />
          <PipelineStage label="AI Pre-Check" count={89} active />
          <ArrowRight className="w-4 h-4 text-text-muted flex-shrink-0" />
          <PipelineStage label="Document Verification" count={54} />
          <ArrowRight className="w-4 h-4 text-text-muted flex-shrink-0" />
          <PipelineStage label="Infrastructure Review" count={38} />
          <ArrowRight className="w-4 h-4 text-text-muted flex-shrink-0" />
          <PipelineStage label="Evaluator Assigned" count={26} />
          <ArrowRight className="w-4 h-4 text-text-muted flex-shrink-0" />
          <PipelineStage label="Human Review" count={12} />
          <ArrowRight className="w-4 h-4 text-text-muted flex-shrink-0" />
          <PipelineStage label="Decision" count={7} />
        </div>
      </div>

      {/* Recent Applications Table */}
      <div className="bg-surface-panel border border-border-default rounded-lg shadow-panel overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-default bg-surface-elevated">
          <h2 className="text-base font-semibold text-brand-navy">Recent Application Pipeline</h2>
          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-text-muted border border-border-default rounded bg-surface-panel">
            DEMO DATA
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border-default bg-surface-elevated">
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Application ID</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Institution</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Program</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Stage</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Risk</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {demoApplications.map((app, i) => (
                <tr key={i} className="hover:bg-surface-elevated transition-colors group">
                  <td className="px-6 py-4 text-sm font-mono text-text-secondary">{app.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-text-primary">{app.inst}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{app.program}</td>
                  <td className="px-6 py-4 text-sm text-text-muted font-mono">{app.date}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{app.stage}</td>
                  <td className="px-6 py-4 text-sm font-medium">
                    <span className={cn(
                      app.risk === 'Low' && 'text-success',
                      app.risk === 'Medium' && 'text-warning',
                      app.risk === 'High' && 'text-critical'
                    )}>{app.risk}</span>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={app.status as any} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-xs text-accent-blue hover:underline transition-opacity">
                      View <ChevronRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-3 border-t border-border-default bg-surface-elevated flex items-center justify-between">
          <span className="text-xs text-text-muted">Showing 5 of 1,420 applications</span>
          <button className="text-xs font-medium text-accent-blue hover:underline flex items-center gap-1">
            View all applications <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-xs text-text-muted text-center pb-2">
        <span className="font-medium text-brand-navy">AI-ASSISTED ANALYSIS</span> — All findings are generated automatically and must be verified by an authorized AICTE evaluator before any approval decision is made.
      </p>
    </div>
  );
}
