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
import { formatCurrency, formatDate } from '../utils/formatters';

interface RemindersScreenProps {
  reminders: ReminderEvent[];
  invoices: Invoice[];
  profile: BusinessProfile;
  currency: CurrencyCode;
  dateFormat: DateFormatStyle;
  onSendReminder: (invoiceId: string, tone: ReminderTone, existingReminderId?: string) => void;
  onSelectInvoice: (invoice: Invoice) => void;
}

export function RemindersScreen({
  reminders,
  invoices,
  profile,
  currency,
  dateFormat,
  onSendReminder,
  onSelectInvoice,
}: RemindersScreenProps) {
  const [toneFilter, setToneFilter] = useState<ReminderTone | 'all'>('all');
  const [selectedReminderId, setSelectedReminderId] = useState<string>(reminders[0]?.id ?? '');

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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Payment Reminder Timeline
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track friendly, overdue, and final follow-up sequences across open receivables.
          </p>
        </div>
        <div className="text-xs text-slate-600 font-mono tabular-nums">
          Cadence: Day +{profile.friendlyReminderDays} · Day +{profile.overdueReminderDays} · Day +
          {profile.finalReminderDays}
        </div>
      </div>

      {/* 3-Stage Cadence Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 bg-white border border-slate-200 rounded-xl divide-y md:divide-y-0 md:divide-x divide-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setToneFilter(toneFilter === 'friendly' ? 'all' : 'friendly')}
          className={`p-5 text-left transition-colors ${
            toneFilter === 'friendly' ? 'bg-blue-50/70' : 'hover:bg-slate-50/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-blue-700">Stage 01 · Friendly Notice</span>
            <span className="font-mono tabular-nums text-slate-500">
              Day +{profile.friendlyReminderDays}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            Courteous check-in with PDF copy attached before escalation.
          </p>
          <div className="mt-2.5 font-mono text-sm font-semibold tabular-nums text-slate-900">
            {counts.friendly} {counts.friendly === 1 ? 'reminder' : 'reminders'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setToneFilter(toneFilter === 'overdue' ? 'all' : 'overdue')}
          className={`p-5 text-left transition-colors ${
            toneFilter === 'overdue' ? 'bg-amber-50/70' : 'hover:bg-slate-50/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-700">Stage 02 · Overdue Follow-up</span>
            <span className="font-mono tabular-nums text-slate-500">
              Day +{profile.overdueReminderDays}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            Direct request for AP payment batch confirmation and settlement date.
          </p>
          <div className="mt-2.5 font-mono text-sm font-semibold tabular-nums text-slate-900">
            {counts.overdue} {counts.overdue === 1 ? 'reminder' : 'reminders'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setToneFilter(toneFilter === 'final' ? 'all' : 'final')}
          className={`p-5 text-left transition-colors ${
            toneFilter === 'final' ? 'bg-red-50/70' : 'hover:bg-slate-50/80'
          }`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-red-700">Stage 03 · Final Notice</span>
            <span className="font-mono tabular-nums text-slate-500">
              Day +{profile.finalReminderDays}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            Firm escalation notice prior to retainer pause or finance review.
          </p>
          <div className="mt-2.5 font-mono text-sm font-semibold tabular-nums text-slate-900">
            {counts.final} {counts.final === 1 ? 'reminder' : 'reminders'}
          </div>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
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
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                toneFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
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
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">Follow-up Sequence Log</h3>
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
                    className={`px-6 py-4 cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <ReminderToneText tone={rem.tone} />
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {rem.invoiceNumber}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="text-sm font-medium text-slate-900">
                          {rem.customerName}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <ReminderFollowUpText status={rem.followUpStatus} />
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 mt-1.5 font-medium">{rem.subject}</p>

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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap"
                          >
                            <Send className="h-3 w-3" aria-hidden="true" />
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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-700 rounded-md transition-colors whitespace-nowrap"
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
          <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Reminder Copy Preview</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Delivered as {profile.senderName}
                </p>
              </div>
              <ReminderFollowUpText status={activeReminder.followUpStatus} />
            </div>

            <div className="space-y-2 text-xs pb-4 border-b border-slate-100">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">To</span>
                <span className="font-mono text-slate-900">{activeReminder.recipientEmail}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Stage</span>
                <ReminderToneText tone={activeReminder.tone} />
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Invoice Balance</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatCurrency(activeReminder.amount, currency)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-900">{activeReminder.subject}</div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 text-sm text-slate-700 leading-relaxed">
                {activeReminder.previewBody}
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
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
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
                className="ml-auto inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log &amp; Dispatch Reminder</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
