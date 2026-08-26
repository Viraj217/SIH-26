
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
  FlaskConical,
  BookOpen,
  ClipboardCheck,
} from 'lucide-react';

interface NavItem {
  name: string;
  path: string;
  icon: any;
  section?: string;
}

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard, section: 'OVERVIEW' },
  { name: 'Applications', path: '/applications', icon: Files },
  { name: 'Document Verification', path: '/documents', icon: FileText, section: 'AI EVIDENCE VERIFICATION' },
  { name: 'Blueprint & Spatial Compliance', path: '/blueprint', icon: Building2 },
  { name: 'Infrastructure & Asset Audit', path: '/photo', icon: Camera },
  { name: 'Unified Lab Compliance', path: '/compliance', icon: FlaskConical },
  { name: 'EVC / Video Forensics', path: '/video', icon: Video },
  { name: 'AICTE RAG Search', path: '/rag-search', icon: BookOpen, section: 'AICTE RAG COMPLIANCE' },
  { name: 'Institute Compliance', path: '/institute-compliance', icon: ClipboardCheck },
  { name: 'Evaluator Allocation', path: '/evaluators', icon: Users, section: 'DECISION SUPPORT' },
  // { name: 'Regulatory Intelligence', path: '/compliance-center', icon: ShieldCheck },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
];

export default function Sidebar() {
  let lastSection = '';

  return (
    <aside className="w-64 bg-surface-panel border-r border-border-default flex flex-col h-screen sticky top-0 shadow-sm">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-5 border-b border-border-default bg-brand-navy">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-white/20 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm tracking-wide leading-none">AICTE Portal</div>
              <div className="text-white/60 text-[9px] uppercase tracking-widest mt-0.5">Smart Approval System</div>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const showSection = item.section && item.section !== lastSection;
          if (item.section) lastSection = item.section;

          return (
            <div key={item.path}>
              {showSection && (
                <div className="px-3 pt-4 pb-1.5 text-[10px] font-semibold text-text-muted uppercase tracking-widest">
                  {item.section}
                </div>
              )}
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150 border-l-2',
                    isActive
                      ? 'bg-accent-blue-dim text-accent-blue border-accent-blue font-semibold'
                      : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-surface-elevated hover:border-border-strong'
                  )
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.name}</span>
              </NavLink>
            </div>
          );
        })}
      </nav>

      {/* Status Footer */}
      <div className="p-4 border-t border-border-default bg-surface-elevated">
        <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
          <span className="w-2 h-2 rounded-full bg-success flex-shrink-0"></span>
          System Operational
        </div>
        <div className="mt-1.5 text-[10px] text-text-muted leading-relaxed">
          CV Engine Connected • FastAPI v1
        </div>
      </div>
    </aside>
  );
}
