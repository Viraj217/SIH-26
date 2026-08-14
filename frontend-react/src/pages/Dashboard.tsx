import { useState, useEffect } from 'react';
import { getStats } from '@/services/api';
import type { StatsResponse } from '@/types/api';
import StatCard from '@/components/ui/StatCard';
import AIInsightBanner from '@/components/inspection/AIInsightBanner';
import { Files, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { generateDemoId, cn } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';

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
    { id: generateDemoId(), inst: 'Mumbai Institute of Tech', program: 'B.Tech CS', stage: 'AI Pre-Screening', risk: 'Low', status: 'processing' },
    { id: generateDemoId(), inst: 'Pune Engineering College', program: 'M.Tech Data Science', stage: 'Infrastructure', risk: 'High', status: 'deficient' },
    { id: generateDemoId(), inst: 'Bangalore Tech University', program: 'MBA', stage: 'Evaluator Review', risk: 'Medium', status: 'review' },
    { id: generateDemoId(), inst: 'Delhi College of Eng', program: 'B.Tech Mechanical', stage: 'Final Decision', risk: 'Low', status: 'compliant' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary">Approval Intelligence Center</h1>
        <p className="text-text-secondary mt-1">Monitor AI-assisted approval workflows, infrastructure compliance and evaluator activity.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Applications" 
          value={loading ? '...' : (stats?.total_applications_received.toLocaleString() || '1,420')} 
          icon={<Files />}
        />
        <StatCard 
          title="AI Auto-Verified" 
          value={loading ? '...' : (stats?.manual_review_reduction_pct || '83.4%')} 
          color="green"
          icon={<CheckCircle2 />}
          trend="vs last month"
          trendDirection="up"
        />
        <StatCard 
          title="Deficiencies Flagged" 
          value={loading ? '...' : (stats?.deficiencies_detected || '236')} 
          color="amber"
          icon={<AlertTriangle />}
        />
        <StatCard 
          title="Avg Processing Time" 
          value={loading ? '...' : `${stats?.average_processing_time_hours} hrs`} 
          color="blue"
          icon={<Clock />}
        />
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AIInsightBanner 
          type="warning"
          title="12 applications require manual infrastructure review."
          message="AI has detected significant spatial area shortfalls in recently submitted blueprints from the Western Region."
        />
        <AIInsightBanner 
          type="info"
          title="3 evaluator domains are currently above recommended workload."
          message="Computer Science and MBA evaluators in Maharashtra are nearing capacity."
        />
      </div>

      {/* Pipeline Demo */}
      <div className="panel p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-text-primary">Recent Application Pipeline</h2>
          <span className="demo-label">DEMO DATA</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-base">
                <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Application ID</th>
                <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Institution</th>
                <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Program</th>
                <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Current Stage</th>
                <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Risk Level</th>
                <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {demoApplications.map((app, i) => (
                <tr key={i} className="hover:bg-surface-hover/50 transition-colors">
                  <td className="px-4 py-3 text-sm font-mono text-text-primary">{app.id}</td>
                  <td className="px-4 py-3 text-sm font-medium text-text-primary">{app.inst}</td>
                  <td className="px-4 py-3 text-sm text-text-secondary">{app.program}</td>
                  <td className="px-4 py-3 text-sm text-text-secondary">{app.stage}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={cn(
                      app.risk === 'Low' && 'text-success',
                      app.risk === 'Medium' && 'text-warning',
                      app.risk === 'High' && 'text-critical'
                    )}>{app.risk}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status as any} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
