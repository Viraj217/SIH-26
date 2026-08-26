import { useState } from 'react';
import { generateDemoId, cn } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import { Search, Filter, Eye, ChevronRight, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const MOCK_DATA = Array.from({ length: 15 }).map((_, i) => ({
  id: generateDemoId(),
  inst: ['Mumbai Inst of Technology', 'Pune Engineering College', 'Delhi College of Engg', 'Bangalore University'][i % 4] + (i > 3 ? ` — Campus ${i}` : ''),
  program: ['B.Tech CS', 'M.Tech Data Science', 'MBA', 'Diploma in ECE'][i % 4],
  stage: ['AI Pre-Screening', 'Infrastructure Review', 'Evaluator Review', 'Final Decision'][i % 4],
  risk: (['Low', 'High', 'Medium', 'Low'] as const)[i % 4],
  status: ['processing', 'deficient', 'review', 'compliant'][i % 4],
  date: '2026-08-' + String(15 - i).padStart(2, '0'),
  evaluator: ['Dr. Sharma', 'Prof. Verma', 'Pending', 'Dr. Patel'][i % 4],
}));

export default function Applications() {
  const [search, setSearch] = useState('');
  const filtered = MOCK_DATA.filter(
    a => a.inst.toLowerCase().includes(search.toLowerCase()) || a.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-semibold tracking-tight text-brand-navy">Applications</h1>
            <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-text-muted border border-border-default rounded bg-surface-elevated">
              DEMO DATA
            </span>
          </div>
          <p className="text-text-secondary text-sm">Manage and track institutional approval requests across all programs.</p>
        </div>
        <button className="px-4 py-2 bg-accent-blue text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity shadow-sm">
          + New Application
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-surface-panel border border-border-default rounded-lg p-4 shadow-panel flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search by ID or Institution..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-surface-base border border-border-default rounded-lg pl-10 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['All', 'Compliant', 'Under Review', 'Deficient'] as const).map(f => (
            <button
              key={f}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors',
                f === 'All'
                  ? 'bg-accent-blue text-white border-accent-blue'
                  : 'text-text-secondary border-border-default bg-surface-base hover:bg-surface-elevated'
              )}
            >
              {f}
            </button>
          ))}
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-text-secondary border border-border-default bg-surface-base hover:bg-surface-elevated rounded-lg transition-colors">
            <Filter className="w-3.5 h-3.5" /> More Filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-panel border border-border-default rounded-lg shadow-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead>
              <tr className="border-b border-border-default bg-surface-elevated">
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Application ID</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Institution</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Program</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Sub. Date</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Stage</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Risk</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-text-secondary uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {filtered.map((app, i) => (
                <tr key={i} className="hover:bg-surface-elevated transition-colors group">
                  <td className="px-6 py-4 text-sm font-mono text-text-secondary">{app.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-text-primary">{app.inst}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{app.program}</td>
                  <td className="px-6 py-4 text-sm text-text-muted font-mono">{app.date}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{app.stage}</td>
                  <td className="px-6 py-4 text-sm font-semibold">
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
                    <Link
                      to={`/applications/${app.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-accent-blue border border-accent-blue/20 bg-accent-blue-dim hover:bg-accent-blue hover:text-white rounded-lg transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-3 border-t border-border-default bg-surface-elevated flex items-center justify-between">
          <span className="text-xs text-text-muted">Showing {filtered.length} of 1,420 applications</span>
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-lg border border-border-default text-text-muted hover:bg-surface-panel transition-colors disabled:opacity-40" disabled>
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[1, 2, 3].map(p => (
              <button key={p} className={cn(
                'w-8 h-8 text-xs font-medium rounded-lg border transition-colors',
                p === 1
                  ? 'bg-accent-blue text-white border-accent-blue'
                  : 'border-border-default text-text-secondary hover:bg-surface-panel'
              )}>{p}</button>
            ))}
            <button className="p-1.5 rounded-lg border border-border-default text-text-secondary hover:bg-surface-panel transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
