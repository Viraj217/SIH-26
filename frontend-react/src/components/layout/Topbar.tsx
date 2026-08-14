import { Search, Bell, User } from 'lucide-react';

export default function Topbar() {
  return (
    <header className="h-16 bg-surface-base border-b border-border-subtle flex items-center justify-between px-6 sticky top-0 z-10">
      
      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input 
            type="text" 
            placeholder="Search applications, institutions, or IDs..." 
            className="w-full bg-surface-panel border border-border-default rounded-md pl-10 pr-4 py-1.5 text-sm text-text-primary focus:outline-none focus:border-accent-blue transition-colors"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        <button className="p-2 text-text-muted hover:text-text-primary rounded-full hover:bg-surface-elevated transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        
        <div className="h-6 w-px bg-border-strong mx-2"></div>
        
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-text-primary">Admin User</span>
            <span className="text-[10px] text-text-muted uppercase tracking-wide">AICTE Official</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-surface-elevated flex items-center justify-center border border-border-strong text-text-muted">
            <User className="w-5 h-5" />
          </div>
        </div>
      </div>
    </header>
  );
}
