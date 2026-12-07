import { Check, Mail, RotateCcw, X } from 'lucide-react';
import { REFERENCE_TODAY } from '../../data/seedData';
import {
  CurrencyCode,
  Customer,
  DateFormatStyle,
  Invoice,
  InvoiceStatus,
  ReminderEvent,
  ReminderTone,
} from '../../types/domain';
import {
  formatCurrency,
  formatDate,
  formatDueVariance,
  formatReminderText,
} from '../../utils/formatters';
import { InvoiceStatusText, ReminderFollowUpText, ReminderToneText } from '../common/StatusText';

interface InvoiceDrawerProps {
  invoice: Invoice | null;
  customer: Customer | undefined;
  reminders: ReminderEvent[];
  currency: CurrencyCode;
  dateFormat: DateFormatStyle;
  onClose: () => void;
  onUpdateStatus: (invoiceId: string, status: InvoiceStatus) => void;
  onSendReminder: (invoiceId: string, tone: ReminderTone) => void;
}

export function InvoiceDrawer({
  invoice,
  customer,
  reminders,
  currency,
  dateFormat,
  onClose,
  onUpdateStatus,
  onSendReminder,
}: InvoiceDrawerProps) {
  if (!invoice) return null;

  const invoiceReminders = reminders.filter((r) => r.invoiceId === invoice.id);
  const defaultTone: ReminderTone = invoice.status === 'overdue' ? 'overdue' : 'friendly';

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Invoice ${invoice.invoiceNumber}`}>
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {invoice.invoiceNumber}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <InvoiceStatusText status={invoice.status} />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mt-1">
              {customer?.businessName ?? 'Unknown Customer'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{invoice.reference}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close invoice details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Amount & Dates Summary */}
          <div className="grid grid-cols-2 gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="text-xs text-slate-500">Invoice Total</div>
              <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
                {formatCurrency(invoice.amount, currency)}
              </div>
              <div
                className={`text-xs mt-1 font-medium ${
                  invoice.status === 'overdue'
                    ? 'text-rose-600'
                    : invoice.status === 'paid'
                      ? 'text-emerald-700'
                      : 'text-slate-500'
                }`}
              >
                {invoice.status === 'paid' && invoice.paidDate
                  ? `Paid on ${formatDate(invoice.paidDate, dateFormat)}`
                  : formatDueVariance(invoice.dueDate, REFERENCE_TODAY, invoice.status)}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Issue Date</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formatDate(invoice.issueDate, dateFormat)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Due Date</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formatDate(invoice.dueDate, dateFormat)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Terms</span>
                <span className="text-slate-900">{customer?.paymentTerms ?? 'Net 30'}</span>
              </div>
            </div>
          </div>

          {/* Customer Contact */}
          {customer && (
            <div className="pb-6 border-b border-slate-100">
              <h3 className="text-xs font-semibold text-slate-900 mb-2.5">Billing Contact</h3>
              <div className="text-sm text-slate-800 font-medium">{customer.contactName}</div>
              <div className="text-xs text-slate-500 mt-0.5">
                {customer.contactRole} · {customer.email} · {customer.phone}
              </div>
            </div>
          )}

          {/* Line Items */}
          <div className="pb-6 border-b border-slate-100">
            <h3 className="text-xs font-semibold text-slate-900 mb-3">Line Items</h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-medium text-slate-500">
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {invoice.lineItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 px-3 text-slate-800">{item.description}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 font-medium">
                        {formatCurrency(item.unitPrice * item.quantity, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Reminder History */}
          <div>
            <h3 className="text-xs font-semibold text-slate-900 mb-3">Follow-up History</h3>
            {invoiceReminders.length === 0 ? (
              <p className="text-xs text-slate-500">
                No payment reminders logged for this invoice yet.
              </p>
            ) : (
              <div className="space-y-3">
                {invoiceReminders.map((rem) => (
                  <div
                    key={rem.id}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <ReminderToneText tone={rem.tone} />
                      <ReminderFollowUpText status={rem.followUpStatus} />
                    </div>
                    <div className="text-xs font-medium text-slate-900">
                      {formatReminderText(rem.subject, rem.amount, currency)}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {formatDate(rem.scheduledOrSentDate, dateFormat)} · {rem.recipientEmail}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Drawer Actions Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          {invoice.status !== 'paid' ? (
            <>
              <button
                type="button"
                onClick={() => onSendReminder(invoice.id, defaultTone)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-violet-700 bg-violet-50 border border-violet-200 hover:bg-violet-100/80 rounded-lg transition-colors whitespace-nowrap"
              >
                <Mail className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
                <span>Send {invoice.status === 'overdue' ? 'Overdue' : 'Friendly'} Reminder</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateStatus(invoice.id, 'paid')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark as Paid</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onUpdateStatus(invoice.id, 'pending')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Reopen as Pending</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
