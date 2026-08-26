import { Search, Bell, HelpCircle, User, ChevronDown } from 'lucide-react';

export default function Topbar() {
  return (
    <header className="h-16 bg-surface-panel border-b border-border-default flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">

      {/* Left: Portal Identity (visible on wider topbar) */}
      <div className="hidden lg:flex flex-col mr-8 flex-shrink-0">
        <span className="text-brand-navy font-bold text-sm leading-none tracking-wide">
          AICTE Smart Approval Portal
        </span>
        <span className="text-text-muted text-[10px] mt-0.5 tracking-wide">
          AI-Supported Technical Education Compliance
        </span>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search applications, institutions, or IDs..."
            className="w-full bg-surface-elevated border border-border-default rounded-lg pl-10 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1 ml-4">

        <button
          title="Help & Support"
          className="p-2 text-text-muted hover:text-text-primary rounded-lg hover:bg-surface-elevated transition-colors"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        <button
          title="Notifications"
          className="relative p-2 text-text-muted hover:text-text-primary rounded-lg hover:bg-surface-elevated transition-colors"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-saffron rounded-full border-2 border-surface-panel"></span>
        </button>

        <div className="w-px h-6 bg-border-default mx-2"></div>

        {/* User Profile */}
        <button className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg hover:bg-surface-elevated transition-colors group">
          <div className="w-8 h-8 rounded-full bg-brand-navy flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col items-start hidden sm:flex">
            <span className="text-sm font-semibold text-text-primary leading-none">Admin User</span>
            <span className="text-[10px] text-text-secondary uppercase tracking-wide mt-0.5">AICTE Administrator</span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-text-muted hidden sm:block" />
        </button>
      </div>
    </header>
  );
}
