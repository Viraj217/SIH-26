import { useState } from 'react';
import { generateDemoId } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';
import { Search, Filter, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const MOCK_DATA = Array.from({ length: 15 }).map((_, i) => ({
  id: generateDemoId(),
  inst: ['Mumbai Inst of Tech', 'Pune Engineering', 'Delhi College', 'Bangalore University'][i % 4] + (i > 3 ? ` Campus ${i}` : ''),
  program: ['B.Tech CS', 'M.Tech', 'MBA', 'Diploma'][i % 4],
  stage: ['AI Pre-Screening', 'Infrastructure', 'Evaluator Review', 'Final Decision'][i % 4],
  risk: ['Low', 'High', 'Medium', 'Low'][i % 4],
  status: ['processing', 'deficient', 'review', 'compliant'][i % 4],
  date: '2026-08-' + String(15 - i).padStart(2, '0'),
}));

export default function Applications() {
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">Applications</h1>
          <span className="demo-label">DEMO DATA</span>
        </div>
        <p className="text-text-secondary mt-1">Manage and track institutional approval requests.</p>
      </div>

      <div className="panel flex flex-col sm:flex-row gap-4 p-4 items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input 
            type="text" 
            placeholder="Search by ID or Institution..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-surface-base border border-border-default rounded-md pl-10 pr-4 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-blue"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-surface-elevated border border-border-default rounded-md text-sm font-medium hover:bg-surface-hover transition-colors">
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-base">
              <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">ID</th>
              <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Institution</th>
              <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Program</th>
              <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Stage</th>
              <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-xs font-medium text-text-muted uppercase tracking-wider text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {MOCK_DATA.filter(a => a.inst.toLowerCase().includes(search.toLowerCase()) || a.id.toLowerCase().includes(search.toLowerCase())).map((app, i) => (
              <tr key={i} className="hover:bg-surface-hover/50 transition-colors">
                <td className="px-4 py-3 text-sm font-mono text-text-primary">{app.id}</td>
                <td className="px-4 py-3 text-sm font-medium text-text-primary">{app.inst}</td>
                <td className="px-4 py-3 text-sm text-text-secondary">{app.program}</td>
                <td className="px-4 py-3 text-sm text-text-secondary">{app.stage}</td>
                <td className="px-4 py-3 text-sm text-text-muted font-mono">{app.date}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={app.status as any} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link 
                    to={`/applications/${app.id}`}
                    className="inline-flex items-center justify-center p-1.5 text-text-muted hover:text-accent-blue rounded transition-colors"
                  >
                    <Eye className="w-5 h-5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
