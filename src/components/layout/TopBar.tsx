import { Menu, Plus } from 'lucide-react';
import { NavView } from '../../types/domain';

interface TopBarProps {
  activeView: NavView;
  onOpenMobileMenu: () => void;
  onOpenNewInvoice: () => void;
}

const VIEW_LABELS: Record<NavView, { section: string; title: string }> = {
  dashboard: { section: 'Overview', title: 'Dashboard' },
  invoices: { section: 'Receivables', title: 'Invoices' },
  customers: { section: 'Directory', title: 'Customers' },
  reminders: { section: 'Collections', title: 'Reminders' },
  settings: { section: 'Workspace', title: 'Settings' },
};

export function TopBar({ activeView, onOpenMobileMenu, onOpenNewInvoice }: TopBarProps) {
  const meta = VIEW_LABELS[activeView];

  return (
    <header className="h-16 bg-white/95 backdrop-blur-xs border-b border-slate-300/80 px-4 sm:px-8 flex items-center justify-between gap-8 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5 text-sm min-w-0 truncate">
          <span className="text-slate-500 whitespace-nowrap font-medium">{meta.section}</span>
          <span className="text-slate-300" aria-hidden="true">/</span>
          <h1 className="font-display font-semibold text-[#1C2942] whitespace-nowrap truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenNewInvoice}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] active:bg-[#162035] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 shadow-xs hover:shadow-sm"
        >
          <Plus className="h-3.5 w-3.5 text-teal-300 shrink-0" aria-hidden="true" />
          <span>New Invoice</span>
        </button>
      </div>
    </header>
  );
}
