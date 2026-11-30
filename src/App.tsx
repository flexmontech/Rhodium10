import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { InvoiceDrawer } from './components/modals/InvoiceDrawer';
import { NewInvoiceModal } from './components/modals/NewInvoiceModal';
import { CustomersScreen } from './screens/CustomersScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { InvoicesScreen } from './screens/InvoicesScreen';
import { LoginScreen } from './screens/LoginScreen';
import { RemindersScreen } from './screens/RemindersScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { useReceivablesWorkspace } from './services/receivablesStore';
import { Invoice, InvoiceStatus, NavView, ReminderTone } from './types/domain';

export default function App() {
  const {
    state,
    customerMap,
    metrics,
    monthlySeries,
    customerSummaries,
    updateInvoiceStatus,
    createInvoice,
    sendReminder,
    updateProfile,
    resetWorkspace,
  } = useReceivablesWorkspace();

  const [isDemoSignedIn, setIsDemoSignedIn] = useState(false);
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [invoiceInitialFilter, setInvoiceInitialFilter] = useState<InvoiceStatus | 'all'>('all');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleNavigate = (view: NavView, statusFilter?: InvoiceStatus | 'all') => {
    if (view === 'invoices') {
      setInvoiceInitialFilter(statusFilter ?? 'all');
    }
    setActiveView(view);
  };

  const selectedInvoice: Invoice | null = selectedInvoiceId
    ? state.invoices.find((i) => i.id === selectedInvoiceId) ?? null
    : null;

  const handleMarkPaid = (invoiceId: string) => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    updateInvoiceStatus(invoiceId, 'paid');
    if (inv) {
      showToast(`${inv.invoiceNumber} marked as paid.`);
    }
  };

  const handleUpdateStatus = (invoiceId: string, status: InvoiceStatus) => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    updateInvoiceStatus(invoiceId, status);
    if (inv) {
      showToast(`${inv.invoiceNumber} updated to ${status}.`);
    }
  };

  const handleSendReminder = (
    invoiceId: string,
    tone: ReminderTone,
    existingReminderId?: string
  ) => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    sendReminder(invoiceId, tone, existingReminderId);
    if (inv) {
      const label =
        tone === 'final' ? 'Final notice' : tone === 'overdue' ? 'Overdue follow-up' : 'Friendly reminder';
      showToast(`${label} logged for ${inv.invoiceNumber}.`);
    }
  };

  const handleLogout = () => {
    setSelectedInvoiceId(null);
    setNewInvoiceOpen(false);
    setMobileMenuOpen(false);
    setToastMessage(null);
    setActiveView('dashboard');
    setIsDemoSignedIn(false);
  };

  if (!isDemoSignedIn) {
    return (
      <LoginScreen
        defaultEmail={state.profile.billingEmail}
        onLogin={() => {
          setActiveView('dashboard');
          setIsDemoSignedIn(true);
        }}
        onExploreDemo={() => {
          setActiveView('dashboard');
          setIsDemoSignedIn(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F3F6FB] text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={(view) => handleNavigate(view)}
        profile={state.profile}
        overdueCount={metrics.overdueCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenNewInvoice={() => setNewInvoiceOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-8 py-7 max-w-[1440px] w-full mx-auto">
          {activeView === 'dashboard' && (
            <DashboardScreen
              metrics={metrics}
              monthlySeries={monthlySeries}
              invoices={state.invoices}
              activities={state.activities}
              customerMap={customerMap}
              currency={state.profile.currency}
              dateFormat={state.profile.dateFormat}
              onNavigate={handleNavigate}
              onSelectInvoice={(inv) => setSelectedInvoiceId(inv.id)}
              onMarkPaid={handleMarkPaid}
              onSendReminder={(id, tone) => handleSendReminder(id, tone)}
            />
          )}

          {activeView === 'invoices' && (
            <InvoicesScreen
              key={invoiceInitialFilter}
              invoices={state.invoices}
              customerMap={customerMap}
              currency={state.profile.currency}
              dateFormat={state.profile.dateFormat}
              initialStatusFilter={invoiceInitialFilter}
              onSelectInvoice={(inv) => setSelectedInvoiceId(inv.id)}
              onMarkPaid={handleMarkPaid}
              onSendReminder={(id, tone) => handleSendReminder(id, tone)}
              onOpenNewInvoice={() => setNewInvoiceOpen(true)}
            />
          )}

          {activeView === 'customers' && (
            <CustomersScreen
              summaries={customerSummaries}
              currency={state.profile.currency}
              dateFormat={state.profile.dateFormat}
              onSelectInvoice={(inv) => setSelectedInvoiceId(inv.id)}
            />
          )}

          {activeView === 'reminders' && (
            <RemindersScreen
              reminders={state.reminders}
              invoices={state.invoices}
              profile={state.profile}
              currency={state.profile.currency}
              dateFormat={state.profile.dateFormat}
              onSendReminder={handleSendReminder}
              onSelectInvoice={(inv) => setSelectedInvoiceId(inv.id)}
            />
          )}

          {activeView === 'settings' && (
            <SettingsScreen
              profile={state.profile}
              onUpdateProfile={(updates) => {
                updateProfile(updates);
              }}
              onResetDemoData={() => {
                resetWorkspace();
                showToast('Demonstration dataset restored.');
              }}
            />
          )}
        </main>
      </div>

      {/* Slide-over Invoice Detail Drawer */}
      <InvoiceDrawer
        invoice={selectedInvoice}
        customer={selectedInvoice ? customerMap.get(selectedInvoice.customerId) : undefined}
        reminders={state.reminders}
        currency={state.profile.currency}
        dateFormat={state.profile.dateFormat}
        onClose={() => setSelectedInvoiceId(null)}
        onUpdateStatus={handleUpdateStatus}
        onSendReminder={(id, tone) => handleSendReminder(id, tone)}
      />

      {/* New Invoice Modal */}
      <NewInvoiceModal
        open={newInvoiceOpen}
        customers={state.customers}
        currency={state.profile.currency}
        onClose={() => setNewInvoiceOpen(false)}
        onCreate={(input) => {
          const created = createInvoice(input);
          showToast(`Issued ${created.invoiceNumber}.`);
        }}
      />

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 bg-[#1C2942] text-white text-xs font-medium rounded-xl shadow-lg border border-[#314366]"
        >
          <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-300 hover:text-white ml-1"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
