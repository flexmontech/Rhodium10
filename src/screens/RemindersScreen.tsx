import { useMemo, useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { ReminderFollowUpText, ReminderToneText } from '../components/common/StatusText';
import {
  BusinessProfile,
  CurrencyCode,
  DateFormatStyle,
  Invoice,
  ReminderEvent,
  ReminderTone,
} from '../types/domain';
import { formatCurrency, formatDate, formatReminderText } from '../utils/formatters';

interface RemindersScreenProps {
  reminders: ReminderEvent[];
  invoices: Invoice[];
  profile: BusinessProfile;
  currency: CurrencyCode;
  dateFormat: DateFormatStyle;
  gmailConnectedEmail: string | null;
  onConnectGmail: () => Promise<void>;
  onSendReminder: (invoiceId: string, tone: ReminderTone, existingReminderId?: string) => void;
  onSelectInvoice: (invoice: Invoice) => void;
}

export function RemindersScreen({
  reminders,
  invoices,
  profile,
  currency,
  dateFormat,
  gmailConnectedEmail,
  onConnectGmail,
  onSendReminder,
  onSelectInvoice,
}: RemindersScreenProps) {
  const [toneFilter, setToneFilter] = useState<ReminderTone | 'all'>('all');
  const [selectedReminderId, setSelectedReminderId] = useState<string>(reminders[0]?.id ?? '');
  const [gmailConnecting, setGmailConnecting] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      all: reminders.length,
      friendly: reminders.filter((r) => r.tone === 'friendly').length,
      overdue: reminders.filter((r) => r.tone === 'overdue').length,
      final: reminders.filter((r) => r.tone === 'final').length,
    };
  }, [reminders]);

  const filteredReminders = useMemo(() => {
    return reminders.filter((r) => toneFilter === 'all' || r.tone === toneFilter);
  }, [reminders, toneFilter]);

  const activeReminder =
    filteredReminders.find((r) => r.id === selectedReminderId) ??
    filteredReminders[0] ??
    null;

  const activeLinkedInvoice = activeReminder
    ? invoices.find((inv) => inv.id === activeReminder.invoiceId)
    : undefined;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-2xl font-semibold text-[#1C2942] tracking-tight">
            Payment Reminder Timeline
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Track friendly, overdue, and final follow-up sequences across open receivables.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <div className="text-xs text-slate-600 font-mono tabular-nums bg-white px-3.5 py-2 rounded-lg border border-slate-200/90 shadow-2xs">
            Cadence: Day +{profile.friendlyReminderDays} · Day +{profile.overdueReminderDays} · Day +
            {profile.finalReminderDays}
          </div>
          {gmailConnectedEmail ? (
            <div className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-2 rounded-lg">
              Gmail Live: {gmailConnectedEmail}
            </div>
          ) : (
            <button
              type="button"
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
              className="text-xs font-medium text-[#1C2942] bg-white hover:bg-slate-50 disabled:opacity-60 border border-slate-300 px-3 py-2 rounded-lg transition-colors"
            >
              {gmailConnecting ? 'Connecting Gmail...' : 'Connect Gmail for Live Send'}
            </button>
          )}
        </div>
      </div>

      {gmailError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
        >
          {gmailError}
        </div>
      )}

      {/* 3-Stage Cadence Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => setToneFilter(toneFilter === 'friendly' ? 'all' : 'friendly')}
          className={`p-5 rounded-2xl border text-left transition-all duration-200 shadow-xs hover:shadow-md hover:-translate-y-0.5 ${
            toneFilter === 'friendly'
              ? 'bg-teal-50 border-teal-300 ring-1 ring-teal-400/40'
              : 'bg-teal-50/45 border-teal-200/80 hover:bg-teal-50/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-teal-800">Stage 01 · Friendly Notice</span>
            <span className="font-mono tabular-nums text-teal-700 bg-white/80 px-2 py-0.5 rounded-md border border-teal-200/70">
              Day +{profile.friendlyReminderDays}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-2">
            Courteous check-in with PDF copy attached before escalation.
          </p>
          <div className="mt-3 font-mono text-base font-bold tabular-nums text-[#1C2942]">
            {counts.friendly} {counts.friendly === 1 ? 'reminder' : 'reminders'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setToneFilter(toneFilter === 'overdue' ? 'all' : 'overdue')}
          className={`p-5 rounded-2xl border text-left transition-all duration-200 shadow-xs hover:shadow-md hover:-translate-y-0.5 ${
            toneFilter === 'overdue'
              ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-400/40'
              : 'bg-amber-50/45 border-amber-200/80 hover:bg-amber-50/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-800">Stage 02 · Overdue Follow-up</span>
            <span className="font-mono tabular-nums text-amber-800 bg-white/80 px-2 py-0.5 rounded-md border border-amber-200/70">
              Day +{profile.overdueReminderDays}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-2">
            Direct request for AP payment batch confirmation and settlement date.
          </p>
          <div className="mt-3 font-mono text-base font-bold tabular-nums text-[#1C2942]">
            {counts.overdue} {counts.overdue === 1 ? 'reminder' : 'reminders'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setToneFilter(toneFilter === 'final' ? 'all' : 'final')}
          className={`p-5 rounded-2xl border text-left transition-all duration-200 shadow-xs hover:shadow-md hover:-translate-y-0.5 ${
            toneFilter === 'final'
              ? 'bg-rose-50 border-rose-300 ring-1 ring-rose-400/40'
              : 'bg-rose-50/50 border-rose-200/80 hover:bg-rose-50/85'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-rose-700">Stage 03 · Final Notice</span>
            <span className="font-mono tabular-nums text-rose-700 bg-white/80 px-2 py-0.5 rounded-md border border-rose-200/70">
              Day +{profile.finalReminderDays}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-2">
            Firm escalation notice prior to retainer pause or finance review.
          </p>
          <div className="mt-3 font-mono text-base font-bold tabular-nums text-[#1C2942]">
            {counts.final} {counts.final === 1 ? 'reminder' : 'reminders'}
          </div>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/65 rounded-xl border border-slate-200/80">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'friendly', label: `Friendly (${counts.friendly})` },
              { id: 'overdue', label: `Overdue (${counts.overdue})` },
              { id: 'final', label: `Final (${counts.final})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setToneFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                toneFilter === tab.id
                  ? 'bg-[#1C2942] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline + Preview Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Timeline List */}
        <section className="xl:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-[#1C2942]">Follow-up Sequence Log</h3>
          </div>

          {filteredReminders.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500">
              No reminders in this stage.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredReminders.map((rem) => {
                const isSelected = activeReminder?.id === rem.id;
                const canDispatch =
                  rem.followUpStatus === 'scheduled' || rem.followUpStatus === 'action_required';

                return (
                  <div
                    key={rem.id}
                    onClick={() => setSelectedReminderId(rem.id)}
                    className={`px-6 py-4 cursor-pointer transition-colors duration-150 ${
                      isSelected ? 'bg-violet-50/45' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <ReminderToneText tone={rem.tone} />
                        <span className="font-mono text-xs font-semibold text-[#1C2942] tabular-nums">
                          {rem.invoiceNumber}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">
                          {rem.customerName}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <ReminderFollowUpText status={rem.followUpStatus} />
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 mt-2 font-medium">
                      {formatReminderText(rem.subject, rem.amount, currency)}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                      <div className="font-mono tabular-nums">
                        {rem.followUpStatus === 'scheduled' ? 'Scheduled for ' : 'Sent '}
                        {formatDate(rem.scheduledOrSentDate, dateFormat)} ·{' '}
                        {formatCurrency(rem.amount, currency)} · {rem.recipientEmail}
                      </div>

                      <div onClick={(e) => e.stopPropagation()}>
                        {canDispatch ? (
                          <button
                            type="button"
                            onClick={() => onSendReminder(rem.invoiceId, rem.tone, rem.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1C2942] hover:bg-[#253759] rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Send className="h-3 w-3 text-teal-300" aria-hidden="true" />
                            <span>
                              {rem.followUpStatus === 'scheduled'
                                ? 'Send Now'
                                : 'Resend Final Notice'}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const nextTone: ReminderTone =
                                rem.tone === 'friendly' ? 'overdue' : 'final';
                              onSendReminder(rem.invoiceId, nextTone);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-violet-700 bg-violet-50/70 border border-violet-200/80 hover:bg-violet-100/80 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Mail className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {rem.tone === 'friendly'
                                ? 'Escalate to Overdue'
                                : 'Send Final Follow-up'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Message Preview Inspector */}
        {activeReminder && (
          <section className="xl:col-span-5 bg-white border border-slate-200/90 rounded-2xl shadow-xs p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-semibold text-[#1C2942]">Reminder Copy Preview</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Delivered as {profile.senderName}
                </p>
              </div>
              <ReminderFollowUpText status={activeReminder.followUpStatus} />
            </div>

            <div className="space-y-2.5 text-xs pb-4 border-b border-slate-100">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">To</span>
                <span className="font-mono text-slate-900">{activeReminder.recipientEmail}</span>
              </div>
              <div className="flex justify-between gap-3 items-center">
                <span className="text-slate-500">Stage</span>
                <ReminderToneText tone={activeReminder.tone} />
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Invoice Balance</span>
                <span className="font-mono font-semibold tabular-nums text-[#1C2942]">
                  {formatCurrency(activeReminder.amount, currency)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#1C2942]">
                {formatReminderText(activeReminder.subject, activeReminder.amount, currency)}
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-sm text-slate-700 leading-relaxed">
                {formatReminderText(activeReminder.previewBody, activeReminder.amount, currency)}
                <div className="mt-4 pt-3 border-t border-slate-200/80 text-xs text-slate-500">
                  Best regards,
                  <br />
                  <span className="font-medium text-slate-800">{profile.senderName}</span>
                  <br />
                  {profile.businessName} · {profile.billingEmail}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              {activeLinkedInvoice && (
                <button
                  type="button"
                  onClick={() => onSelectInvoice(activeLinkedInvoice)}
                  className="text-xs font-medium text-teal-700 hover:text-teal-800"
                >
                  Inspect {activeLinkedInvoice.invoiceNumber}
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onSendReminder(
                    activeReminder.invoiceId,
                    activeReminder.tone,
                    activeReminder.followUpStatus === 'scheduled' ? activeReminder.id : undefined
                  )
                }
                className="ml-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] rounded-lg transition-colors whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                <span>Log &amp; Dispatch Reminder</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
