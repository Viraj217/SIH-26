import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Files, 
  FileText, 
  Building2, 
  Camera, 
  Video, 
  ShieldCheck, 
  Users, 
  BarChart3,
  TestTube2
} from 'lucide-react';

const navItems = [
  { name: 'Overview', path: '/', icon: LayoutDashboard },
  { name: 'Applications', path: '/applications', icon: Files },
  { name: 'Document Intelligence', path: '/documents', icon: FileText },
  { name: 'Blueprint Scanner', path: '/blueprint', icon: Building2 },
  { name: 'Lab Hardware', path: '/photo', icon: Camera },
  { name: 'Unified Compliance', path: '/compliance', icon: TestTube2 },
  { name: 'EVC Forensic', path: '/video', icon: Video },
  { name: 'Compliance Center', path: '/compliance-center', icon: ShieldCheck },
  { name: 'Evaluators', path: '/evaluators', icon: Users },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-surface-panel border-r border-border-subtle flex flex-col h-screen sticky top-0">
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-border-subtle">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-bold text-accent-cyan tracking-wide">AICTE</span>
            <span className="text-text-primary font-medium">SMART APPROVAL</span>
          </div>
          <span className="text-[10px] text-text-muted uppercase tracking-widest mt-0.5">
            AI Compliance Intelligence
          </span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent-blue/10 text-accent-blue'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                )
              }
            >
              <Icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Status Footer */}
      <div className="p-4 border-t border-border-subtle">
        <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
          <span className="w-2 h-2 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
          All systems operational
        </div>
        <div className="mt-2 text-[10px] text-text-muted/60">
          CV Engine Connected • FastAPI
        </div>
      </div>
    </aside>
  );
}
