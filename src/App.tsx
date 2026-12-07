import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { InvoiceDrawer } from './components/modals/InvoiceDrawer';
import { NewInvoiceModal } from './components/modals/NewInvoiceModal';
import { AssistantWidget } from './components/common/AssistantWidget';
import {
  PendingEmailDraft,
  SendEmailConfirmModal,
} from './components/modals/SendEmailConfirmModal';
import { CustomersScreen } from './screens/CustomersScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { InvoicesScreen } from './screens/InvoicesScreen';
import { LoginScreen } from './screens/LoginScreen';
import { RemindersScreen } from './screens/RemindersScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import {
  initGmailAuth,
  sendEmailViaGmail,
  signInWithGoogleGmail,
  signOutGoogleGmail,
} from './services/gmailService';
import { useReceivablesWorkspace } from './services/receivablesStore';
import { Invoice, InvoiceStatus, NavView, ReminderTone } from './types/domain';
import { formatCurrency } from './utils/formatters';

const TEST_RECIPIENT_STORAGE_KEY = 'rhodium10_test_recipient_v1';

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

  // Live Gmail OAuth testing state (access token cached strictly in gmailService memory)
  const [gmailConnectedEmail, setGmailConnectedEmail] = useState<string | null>(null);
  const [testRecipientOverride, setTestRecipientOverride] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(TEST_RECIPIENT_STORAGE_KEY);
      return saved !== null ? saved : 'flexmontest@gmail.com';
    } catch {
      return 'flexmontest@gmail.com';
    }
  });
  const [pendingEmailDraft, setPendingEmailDraft] = useState<PendingEmailDraft | null>(null);
  const [isSendingGmail, setIsSendingGmail] = useState(false);
  const [gmailSendError, setGmailSendError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initGmailAuth(
      (user) => {
        const connected = user.email ?? 'flexmontest@gmail.com';
        setGmailConnectedEmail(connected);
        updateProfile({ billingEmail: connected });
        setIsDemoSignedIn(true);
      },
      () => {
        setGmailConnectedEmail(null);
      }
    );
    return unsubscribe;
  }, [updateProfile]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3600);
  };

  const handleUpdateTestRecipient = (email: string) => {
    setTestRecipientOverride(email);
    try {
      window.localStorage.setItem(TEST_RECIPIENT_STORAGE_KEY, email);
    } catch {
      // Ignore storage errors
    }
  };

  const handleConnectGmail = async () => {
    const { user } = await signInWithGoogleGmail(
      testRecipientOverride.trim() || 'flexmontest@gmail.com'
    );
    const connected = user.email ?? 'flexmontest@gmail.com';
    setGmailConnectedEmail(connected);
    updateProfile({ billingEmail: connected });
    setGmailSendError(null);
    return connected;
  };

  const handleDisconnectGmail = async () => {
    await signOutGoogleGmail();
    setGmailConnectedEmail(null);
    showToast('Disconnected Gmail account.');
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

  const buildReminderDraft = (
    invoiceId: string,
    tone: ReminderTone,
    existingReminderId?: string
  ): PendingEmailDraft | null => {
    const inv = state.invoices.find((i) => i.id === invoiceId);
    if (!inv) return null;
    const customer = customerMap.get(inv.customerId);
    if (!customer) return null;

    const formattedAmt = formatCurrency(inv.amount, state.profile.currency);
    const subjectMap: Record<ReminderTone, string> = {
      friendly: `Gentle Reminder: Invoice ${inv.invoiceNumber} (${formattedAmt})`,
      overdue: `Overdue Follow-up: Invoice ${inv.invoiceNumber} (${formattedAmt})`,
      final: `Final Notice: Invoice ${inv.invoiceNumber} (${formattedAmt})`,
    };
    const firstName = customer.contactName.split(' ')[0];
    const bodyMap: Record<ReminderTone, string> = {
      friendly: `Hi ${firstName},\n\nHope you're well. This is a quick reminder regarding invoice ${inv.invoiceNumber} for ${formattedAmt} (${inv.reference}). Please let us know if you need another copy or PO statement.\n\nBest regards,\n${state.profile.senderName}\n${state.profile.businessName}`,
      overdue: `Hi ${firstName},\n\nFollowing up on invoice ${inv.invoiceNumber} (${formattedAmt}) for ${inv.reference}, which is now past its due date. Could you confirm when settlement is scheduled in your AP run?\n\nBest regards,\n${state.profile.senderName}\n${state.profile.businessName}`,
      final: `Hi ${firstName},\n\nThis is a final notice for overdue invoice ${inv.invoiceNumber} (${formattedAmt}) regarding ${inv.reference}. Please confirm payment dispatch by the end of this week so we can keep your account current.\n\nBest regards,\n${state.profile.senderName}\n${state.profile.businessName}`,
    };

    return {
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      customerName: customer.businessName,
      customerEmail: customer.email,
      tone,
      existingReminderId,
      subject: subjectMap[tone],
      body: bodyMap[tone],
    };
  };

  const handleSendReminder = (
    invoiceId: string,
    tone: ReminderTone,
    existingReminderId?: string
  ) => {
    // When Gmail is connected (or user enters via Google Sign-In), ALWAYS require explicit user confirmation
    if (gmailConnectedEmail) {
      const draft = buildReminderDraft(invoiceId, tone, existingReminderId);
      if (draft) {
        setGmailSendError(null);
        setPendingEmailDraft(draft);
      }
      return;
    }

    // Ceremonial local demo logging when Gmail is not connected
    const inv = state.invoices.find((i) => i.id === invoiceId);
    sendReminder(invoiceId, tone, existingReminderId);
    if (inv) {
      const label =
        tone === 'final' ? 'Final notice' : tone === 'overdue' ? 'Overdue follow-up' : 'Friendly reminder';
      showToast(`${label} logged locally for ${inv.invoiceNumber}. Connect Gmail in Settings to send live.`);
    }
  };

  const handleConfirmSendGmail = async (payload: {
    toEmail: string;
    subject: string;
    body: string;
  }) => {
    if (!pendingEmailDraft || !gmailConnectedEmail) return;
    setIsSendingGmail(true);
    setGmailSendError(null);
    try {
      await sendEmailViaGmail({
        fromEmail: gmailConnectedEmail,
        toEmail: payload.toEmail,
        subject: payload.subject,
        bodyText: payload.body,
      });
      sendReminder(
        pendingEmailDraft.invoiceId,
        pendingEmailDraft.tone,
        pendingEmailDraft.existingReminderId,
        {
          recipientEmail: payload.toEmail,
          subject: payload.subject,
          previewBody: payload.body,
        }
      );
      const sentInvNum = pendingEmailDraft.invoiceNumber;
      setPendingEmailDraft(null);
      showToast(`Live email sent via Gmail for ${sentInvNum} to ${payload.toEmail}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send email via Gmail.';
      if (msg === 'GMAIL_AUTH_REQUIRED' || msg === 'GMAIL_AUTH_EXPIRED') {
        setGmailConnectedEmail(null);
        setGmailSendError('Your Gmail session expired. Please sign in with Google again to send.');
      } else {
        setGmailSendError(msg);
      }
    } finally {
      setIsSendingGmail(false);
    }
  };

  const handleLogout = () => {
    setSelectedInvoiceId(null);
    setNewInvoiceOpen(false);
    setMobileMenuOpen(false);
    setPendingEmailDraft(null);
    setToastMessage(null);
    setActiveView('dashboard');
    setIsDemoSignedIn(false);
    if (gmailConnectedEmail) {
      void signOutGoogleGmail();
      setGmailConnectedEmail(null);
    }
  };

  if (!isDemoSignedIn) {
    const peakMonthlyCollected = monthlySeries.reduce(
      (max, point) => (point.collected > max ? point.collected : max),
      0
    );
    return (
      <LoginScreen
        defaultEmail={state.profile.billingEmail}
        currency={state.profile.currency}
        totalOverdue={metrics.totalOverdue}
        collectionRate={metrics.collectionRate}
        avgDaysToPay={metrics.avgDaysToPay}
        peakMonthlyCollected={peakMonthlyCollected}
        onLogin={(signedInEmail) => {
          if (signedInEmail && signedInEmail !== state.profile.billingEmail) {
            updateProfile({ billingEmail: signedInEmail });
          }
          setActiveView('dashboard');
          setIsDemoSignedIn(true);
        }}
        onGoogleLogin={async () => {
          const connected = await handleConnectGmail();
          setActiveView('dashboard');
          setIsDemoSignedIn(true);
          showToast(`Connected Gmail testing account: ${connected}`);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#CBD5E1] text-slate-900">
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
              gmailConnectedEmail={gmailConnectedEmail}
              onConnectGmail={async () => {
                const connected = await handleConnectGmail();
                showToast(`Connected Gmail: ${connected}`);
              }}
              onSendReminder={handleSendReminder}
              onSelectInvoice={(inv) => setSelectedInvoiceId(inv.id)}
            />
          )}

          {activeView === 'settings' && (
            <SettingsScreen
              profile={state.profile}
              gmailConnectedEmail={gmailConnectedEmail}
              testRecipientOverride={testRecipientOverride}
              onUpdateTestRecipient={handleUpdateTestRecipient}
              onConnectGmail={async () => {
                const connected = await handleConnectGmail();
                showToast(`Connected Gmail: ${connected}`);
              }}
              onDisconnectGmail={handleDisconnectGmail}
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

      {/* Mandatory User Confirmation Modal for Live Gmail Sending */}
      <SendEmailConfirmModal
        draft={pendingEmailDraft}
        connectedEmail={gmailConnectedEmail}
        defaultTestRecipient={testRecipientOverride}
        isSending={isSendingGmail}
        errorMessage={gmailSendError}
        onCancel={() => {
          setPendingEmailDraft(null);
          setGmailSendError(null);
        }}
        onConfirmSend={handleConfirmSendGmail}
        onConnectGoogle={() => {
          void handleConnectGmail().catch((err) => {
            setGmailSendError(
              err instanceof Error ? err.message : 'Unable to connect Google account.'
            );
          });
        }}
      />

      {/* Floating AI / Rule-based Assistant Chatbot */}
      <AssistantWidget
        onNavigateToReminders={() => handleNavigate('reminders')}
        onNavigateToInvoices={() => handleNavigate('invoices', 'all')}
        onNavigateToSettings={() => handleNavigate('settings')}
        onOpenNewInvoice={() => setNewInvoiceOpen(true)}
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
