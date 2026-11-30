import {
  BellRing,
  Building2,
  FileText,
  LayoutDashboard,
  LogOut,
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
  onLogout: () => void;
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
  onLogout,
}: SidebarProps) {
  const content = (
    <aside className="flex flex-col h-full w-64 bg-[#1C2942] text-slate-100 border-r border-[#2B3B5B] select-none">
      {/* Brand Wordmark */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#2B3B5B] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded-md group"
        >
          <img
            src="/favicon.ico"
            alt="RHODIUM10 emblem"
            className="h-8 w-8 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-display text-[17px] font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            RHODIUM10
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-300 hover:text-white rounded-md"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto" aria-label="Main navigation">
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
              className={`group w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-[#283959] text-white shadow-sm ring-1 ring-teal-400/35'
                  : 'text-slate-300 hover:bg-[#243350] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`h-7 w-7 rounded-lg flex items-center justify-center transition-colors duration-150 ${
                    isActive
                      ? 'bg-teal-400/20 text-teal-300'
                      : 'bg-[#243350] text-slate-300 group-hover:bg-[#2C3E61] group-hover:text-teal-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                </span>
                <span>{item.label}</span>
              </span>

              {item.id === 'invoices' && overdueCount > 0 && (
                <span
                  className={`font-mono text-[11px] font-medium tabular-nums px-2 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-rose-500/25 text-rose-200'
                      : 'bg-rose-500/15 text-rose-300'
                  }`}
                >
                  {overdueCount} due
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Workspace Business Footer & Logout */}
      <div className="p-3.5 border-t border-[#2B3B5B] space-y-2">
        <button
          type="button"
          onClick={() => {
            onSelectView('settings');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#243350]/70 hover:bg-[#2A3C5E] border border-[#314366] transition-colors text-left"
        >
          <div className="h-9 w-9 rounded-lg bg-violet-500/20 border border-violet-400/30 flex items-center justify-center text-xs font-semibold text-violet-200 shrink-0">
            {getInitials(profile.businessName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-white truncate">
              {profile.businessName}
            </div>
            <div className="text-xs text-slate-300 truncate font-mono tabular-nums">
              {profile.currency} · {profile.defaultPaymentTerms}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onLogout();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-[#243350] border border-transparent hover:border-[#314366] transition-colors"
        >
          <LogOut className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span>Log Out</span>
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
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
