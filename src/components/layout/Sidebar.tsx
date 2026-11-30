import {
  BellRing,
  Building2,
  FileText,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { BusinessProfile, NavView } from '../../types/domain';
import { getInitials } from '../../utils/formatters';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  profile: BusinessProfile;
  overdueCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'customers', label: 'Customers', icon: Building2 },
  { id: 'reminders', label: 'Reminders', icon: BellRing },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeView,
  onSelectView,
  profile,
  overdueCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const content = (
    <aside className="flex flex-col h-full w-64 bg-[#0B1120] text-slate-200 border-r border-slate-800/80 select-none">
      {/* Brand Wordmark */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="6" fill="#2563EB" />
            <path
              d="M8.5 19.5V8.5H14.5C16.7091 8.5 18.5 10.2909 18.5 12.5C18.5 14.7091 16.7091 16.5 14.5 16.5H11.5M14.5 16.5L18.5 19.5"
              stroke="white"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="20.5" cy="9.5" r="1.5" fill="#93C5FD" />
          </svg>
          <span className="font-display text-[17px] font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            RHODIUM10
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>

              {item.id === 'invoices' && overdueCount > 0 && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-blue-100' : 'text-red-400'
                  }`}
                >
                  {overdueCount} overdue
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Workspace Business Footer */}
      <div className="p-4 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => {
            onSelectView('settings');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/60 transition-colors text-left"
        >
          <div className="h-9 w-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-blue-300 shrink-0">
            {getInitials(profile.businessName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-white truncate">
              {profile.businessName}
            </div>
            <div className="text-xs text-slate-400 truncate font-mono tabular-nums">
              {profile.currency} · {profile.defaultPaymentTerms}
            </div>
          </div>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">{content}</div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
