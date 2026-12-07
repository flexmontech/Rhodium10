import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  CreditCard,
  Database,
  Link2,
  MailCheck,
  RotateCcw,
} from 'lucide-react';
import { GoogleSignInButton } from '../components/common/GoogleSignInButton';
import {
  BusinessProfile,
  CurrencyCode,
  DateFormatStyle,
  PaymentTerms,
} from '../types/domain';
import { CURRENCY_OPTIONS } from '../utils/formatters';

interface SettingsScreenProps {
  profile: BusinessProfile;
  gmailConnectedEmail: string | null;
  testRecipientOverride: string;
  onUpdateTestRecipient: (email: string) => void;
  onConnectGmail: () => Promise<void>;
  onDisconnectGmail: () => Promise<void>;
  onUpdateProfile: (updates: Partial<BusinessProfile>) => void;
  onResetDemoData: () => void;
}

export function SettingsScreen({
  profile,
  gmailConnectedEmail,
  testRecipientOverride,
  onUpdateTestRecipient,
  onConnectGmail,
  onDisconnectGmail,
  onUpdateProfile,
  onResetDemoData,
}: SettingsScreenProps) {
  const [formState, setFormState] = useState<BusinessProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [targetLedger, setTargetLedger] = useState<string>(() => {
    try {
      return window.localStorage.getItem('rhodium10_target_ledger_v1') || 'QuickBooks Online';
    } catch {
      return 'QuickBooks Online';
    }
  });
  const [pipelineMarked, setPipelineMarked] = useState(false);
  const [gmailConnecting, setGmailConnecting] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);

  useEffect(() => {
    setFormState(profile);
  }, [profile]);

  const hasUnsavedChanges = JSON.stringify(formState) !== JSON.stringify(profile);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (formState.overdueReminderDays <= formState.friendlyReminderDays) {
      setValidationError(
        'Overdue Follow-up days must be greater than Friendly reminder days.'
      );
      return;
    }
    if (formState.finalReminderDays <= formState.overdueReminderDays) {
      setValidationError(
        'Final Notice days must be greater than Overdue Follow-up days.'
      );
      return;
    }
    setValidationError(null);
    onUpdateProfile(formState);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSelectLedger = (ledger: string) => {
    setTargetLedger(ledger);
    setPipelineMarked(true);
    try {
      window.localStorage.setItem('rhodium10_target_ledger_v1', ledger);
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => setPipelineMarked(false), 2800);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-2xl font-semibold text-[#1C2942] tracking-tight">
            Workspace Settings
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Configure your business profile, currency formatting, and reminder schedule defaults.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemoData}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Business Profile */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">Business Profile</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Appears on outgoing payment reminders and client billing summaries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-biz-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                Display Business Name
              </label>
              <input
                id="set-biz-name"
                type="text"
                value={formState.businessName}
                onChange={(e) => setFormState({ ...formState, businessName: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-legal-entity" className="block text-xs font-medium text-slate-700 mb-1.5">
                Legal Entity Name
              </label>
              <input
                id="set-legal-entity"
                type="text"
                value={formState.legalEntity}
                onChange={(e) => setFormState({ ...formState, legalEntity: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                Accounts Receivable Email
              </label>
              <input
                id="set-email"
                type="email"
                value={formState.billingEmail}
                onChange={(e) => setFormState({ ...formState, billingEmail: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                Billing Phone
              </label>
              <input
                id="set-phone"
                type="text"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-reg" className="block text-xs font-medium text-slate-700 mb-1.5">
                Registration / Tax ID
              </label>
              <input
                id="set-reg"
                type="text"
                value={formState.registrationNumber}
                onChange={(e) =>
                  setFormState({ ...formState, registrationNumber: e.target.value })
                }
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-address" className="block text-xs font-medium text-slate-700 mb-1.5">
                Registered Business Address
              </label>
              <input
                id="set-address"
                type="text"
                value={formState.address}
                onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Currency & Formatting Preferences */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">
              Currency &amp; Formatting Preferences
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click Save Preferences below to apply formatting updates across all invoice totals, charts, and customer balances.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="set-currency" className="block text-xs font-medium text-slate-700 mb-1.5">
                Primary Currency
              </label>
              <select
                id="set-currency"
                value={formState.currency}
                onChange={(e) => {
                  const nextCurrency = e.target.value as CurrencyCode;
                  setFormState({ ...formState, currency: nextCurrency });
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="set-date-format" className="block text-xs font-medium text-slate-700 mb-1.5">
                Date Display Format
              </label>
              <select
                id="set-date-format"
                value={formState.dateFormat}
                onChange={(e) => {
                  const nextDateFormat = e.target.value as DateFormatStyle;
                  setFormState({ ...formState, dateFormat: nextDateFormat });
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="DD MMM YYYY">29 Nov 2026</option>
                <option value="MM/DD/YYYY">11/29/2026</option>
                <option value="YYYY-MM-DD">2026-11-29</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-terms" className="block text-xs font-medium text-slate-700 mb-1.5">
                Default Payment Terms
              </label>
              <select
                id="set-terms"
                value={formState.defaultPaymentTerms}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    defaultPaymentTerms: e.target.value as PaymentTerms,
                  })
                }
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              >
                <option value="Due on Receipt">Due on Receipt</option>
                <option value="Net 14">Net 14</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 45">Net 45</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section 3: Reminder Cadence */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">Reminder Cadence Defaults</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Define sender attribution and standard escalation intervals after an invoice due date.
            </p>
          </div>

          {validationError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700"
            >
              {validationError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="set-sender" className="block text-xs font-medium text-slate-700 mb-1.5">
                Sender Signature Name
              </label>
              <input
                id="set-sender"
                type="text"
                value={formState.senderName}
                onChange={(e) => setFormState({ ...formState, senderName: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-friendly-days" className="block text-xs font-medium text-slate-700 mb-1.5">
                Friendly (Days Past Due)
              </label>
              <input
                id="set-friendly-days"
                type="number"
                min={1}
                max={30}
                value={formState.friendlyReminderDays}
                onChange={(e) => {
                  setValidationError(null);
                  setFormState({
                    ...formState,
                    friendlyReminderDays: Math.max(1, Number(e.target.value) || 3),
                  });
                }}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-overdue-days" className="block text-xs font-medium text-slate-700 mb-1.5">
                Overdue (Days Past Due)
              </label>
              <input
                id="set-overdue-days"
                type="number"
                min={2}
                max={60}
                value={formState.overdueReminderDays}
                onChange={(e) => {
                  setValidationError(null);
                  setFormState({
                    ...formState,
                    overdueReminderDays: Math.max(2, Number(e.target.value) || 7),
                  });
                }}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label htmlFor="set-final-days" className="block text-xs font-medium text-slate-700 mb-1.5">
                Final Notice (Days Past Due)
              </label>
              <input
                id="set-final-days"
                type="number"
                min={7}
                max={90}
                value={formState.finalReminderDays}
                onChange={(e) => {
                  setValidationError(null);
                  setFormState({
                    ...formState,
                    finalReminderDays: Math.max(7, Number(e.target.value) || 21),
                  });
                }}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
          </div>
        </section>

        {/* Save Bar */}
        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="text-xs font-medium flex items-center gap-1.5">
            {savedNotice ? (
              <span className="text-emerald-700 inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>Workspace preferences saved.</span>
              </span>
            ) : hasUnsavedChanges ? (
              <span className="text-amber-700">Unsaved preference changes</span>
            ) : null}
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] rounded-lg transition-colors whitespace-nowrap"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Section 4: Minimalist Phase 2 System Connectivity Pipeline */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-[#1C2942]">
              System Connectivity &amp; Phase 2 Pipeline
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Backend integrations ready to connect to your company accounting, email, and payment
              systems upon client onboarding (no live API credits used in demo mode).
            </p>
          </div>
          <span className="text-[11px] font-mono font-medium text-teal-700 bg-teal-50 border border-teal-200/80 px-2.5 py-1 rounded-md self-start sm:self-auto whitespace-nowrap">
            Pipeline Ready
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200/90 bg-[#F8FAFD] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C2942]">
                <Link2 className="h-4 w-4 text-teal-600" aria-hidden="true" />
                <span>Accounting &amp; ERP Sync</span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">Phase 2</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Connects to QuickBooks Online, Xero, Sage, or scheduled CSV/ERP feeds to sync
              invoices and client balances automatically.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200/90 bg-[#F8FAFD] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C2942]">
                <CreditCard className="h-4 w-4 text-violet-600" aria-hidden="true" />
                <span>Payment Rails &amp; Auto-Reconcile</span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">Phase 2</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Embeds Stripe ACH/Card or GoCardless links in reminders and marks invoices Paid the
              moment funds settle.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200/90 bg-[#F8FAFD] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C2942]">
                <MailCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>Company Domain Email (SPF / DKIM)</span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">Phase 2</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sends automated Friendly, Overdue, and Final notices from your verified company
              billing address with open tracking.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200/90 bg-[#F8FAFD] space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C2942]">
                <Database className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <span>Managed Cloud Workspace</span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">Phase 2</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Multi-user role permissions, encrypted PostgreSQL storage, and audit history
              configured by Flexmon support.
            </p>
          </div>
        </div>

        {/* Client Target System Selector */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="target-ledger-select" className="text-xs font-medium text-slate-700">
              Client Company Software Target:
            </label>
            <select
              id="target-ledger-select"
              value={targetLedger}
              onChange={(e) => handleSelectLedger(e.target.value)}
              className="h-9 px-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
              <option value="QuickBooks Online">QuickBooks Online</option>
              <option value="Xero">Xero</option>
              <option value="Sage Business Cloud">Sage Business Cloud</option>
              <option value="Custom ERP / CSV Bridge">Custom ERP / CSV Bridge</option>
            </select>
          </div>
          <div className="text-xs text-teal-700 font-medium">
            {pipelineMarked
              ? `Saved ${targetLedger} as Phase 2 onboarding target.`
              : `Ready to bridge with ${targetLedger} upon client activation.`}
          </div>
        </div>
      </section>

      {/* Section 5: Live Gmail Testing Connection */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-semibold text-[#1C2942]">
              Live Gmail Testing (flexmontest@gmail.com)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect a Google account to dispatch real payment reminder emails with explicit send
              confirmation.
            </p>
          </div>
          <span
            className={`text-[11px] font-mono font-medium px-2.5 py-1 rounded-md border self-start sm:self-auto whitespace-nowrap ${
              gmailConnectedEmail
                ? 'text-emerald-700 bg-emerald-50 border-emerald-200/80'
                : 'text-slate-600 bg-slate-100 border-slate-200'
            }`}
          >
            {gmailConnectedEmail ? `Connected: ${gmailConnectedEmail}` : 'Not Connected'}
          </span>
        </div>

        {gmailError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {gmailError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
          <div>
            <label
              htmlFor="set-test-recipient"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Default Test Recipient Override
            </label>
            <input
              id="set-test-recipient"
              type="email"
              value={testRecipientOverride}
              onChange={(e) => onUpdateTestRecipient(e.target.value)}
              placeholder="Leave blank to use customer record email"
              className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              Routes test reminders to a real inbox (like flexmontest@gmail.com) instead of sample
              customer addresses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            {gmailConnectedEmail ? (
              <>
                <div className="w-full sm:w-auto">
                  <GoogleSignInButton
                    label={gmailConnecting ? 'Switching...' : 'Switch Google Account'}
                    disabled={gmailConnecting}
                    onClick={async () => {
                      setGmailError(null);
                      setGmailConnecting(true);
                      try {
                        await onConnectGmail();
                      } catch (err) {
                        setGmailError(
                          err instanceof Error ? err.message : 'Unable to connect Google account.'
                        );
                      } finally {
                        setGmailConnecting(false);
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void onDisconnectGmail()}
                  className="h-11 px-4 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap"
                >
                  Disconnect Gmail
                </button>
              </>
            ) : (
              <div className="w-full sm:w-64">
                <GoogleSignInButton
                  label={gmailConnecting ? 'Connecting Gmail...' : 'Sign in with Google'}
                  disabled={gmailConnecting}
                  onClick={async () => {
                    setGmailError(null);
                    setGmailConnecting(true);
                    try {
                      await onConnectGmail();
                    } catch (err) {
                      setGmailError(
                        err instanceof Error ? err.message : 'Unable to connect Google account.'
                      );
                    } finally {
                      setGmailConnecting(false);
                    }
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
