import { ArrowRight, ArrowUpRight, Check, Mail } from 'lucide-react';
import { ReceivablesChart } from '../components/charts/ReceivablesChart';
import { InvoiceStatusText } from '../components/common/StatusText';
import { REFERENCE_TODAY } from '../data/seedData';
import {
  ActivityEvent,
  CurrencyCode,
  Customer,
  DateFormatStyle,
  Invoice,
  InvoiceStatus,
  MonthlyReceivablePoint,
  NavView,
  ReminderTone,
} from '../types/domain';
import { formatCurrency, formatDate, formatDueVariance } from '../utils/formatters';

interface DashboardScreenProps {
  metrics: {
    totalOutstanding: number;
    totalOverdue: number;
    paymentsReceived: number;
    collectionRate: number;
    avgDaysToPay: number;
    outstandingCount: number;
    overdueCount: number;
    paidCount: number;
  };
  monthlySeries: MonthlyReceivablePoint[];
  invoices: Invoice[];
  activities: ActivityEvent[];
  customerMap: Map<string, Customer>;
  currency: CurrencyCode;
  dateFormat: DateFormatStyle;
  onNavigate: (view: NavView, statusFilter?: InvoiceStatus | 'all') => void;
  onSelectInvoice: (invoice: Invoice) => void;
  onMarkPaid: (invoiceId: string) => void;
  onSendReminder: (invoiceId: string, tone: ReminderTone) => void;
}

export function DashboardScreen({
  metrics,
  monthlySeries,
  invoices,
  activities,
  customerMap,
  currency,
  dateFormat,
  onNavigate,
  onSelectInvoice,
  onMarkPaid,
  onSendReminder,
}: DashboardScreenProps) {
  const upcomingAndOverdue = invoices
    .filter((inv) => inv.status !== 'paid')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  const recentActivities = activities.slice(0, 6);

  const overdueShare =
    metrics.totalOutstanding > 0
      ? Math.round((metrics.totalOverdue / metrics.totalOutstanding) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Page Intro */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Receivables Overview
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor open balances, overdue accounts, and collection velocity across all clients.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono tabular-nums">
          As of {formatDate(REFERENCE_TODAY, dateFormat)}
        </div>
      </div>

      {/* 4 Financial Metric Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
        <button
          type="button"
          onClick={() => onNavigate('invoices', 'all')}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors focus:outline-none focus-visible:bg-slate-50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Outstanding</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {formatCurrency(metrics.totalOutstanding, currency)}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {metrics.outstandingCount} open {metrics.outstandingCount === 1 ? 'invoice' : 'invoices'} awaiting settlement
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('invoices', 'overdue')}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors focus:outline-none focus-visible:bg-slate-50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Overdue</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-red-600">
            {formatCurrency(metrics.totalOverdue, currency)}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {metrics.overdueCount} past due · {overdueShare}% of open receivables
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('invoices', 'paid')}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors focus:outline-none focus-visible:bg-slate-50 sm:border-t xl:border-t-0 border-slate-200"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Payments Received</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {formatCurrency(metrics.paymentsReceived, currency)}
          </div>
          <div className="mt-2 text-xs text-emerald-700 font-medium tabular-nums">
            {metrics.paidCount} invoices settled in cycle
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className="p-5 text-left hover:bg-slate-50/80 transition-colors focus:outline-none focus-visible:bg-slate-50 sm:border-t xl:border-t-0 border-slate-200"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Collection Performance</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {metrics.collectionRate.toFixed(1)}%
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            Avg settlement time: {metrics.avgDaysToPay.toFixed(1)} days
          </div>
        </button>
      </div>

      {/* Monthly Receivables Chart */}
      <ReceivablesChart data={monthlySeries} currency={currency} />

      {/* Lower Split: Upcoming Deadlines & Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Upcoming Payment Deadlines */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Upcoming Payment Deadlines</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Prioritized open invoices requiring follow-up or approaching due dates
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('invoices', 'all')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {upcomingAndOverdue.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                All issued invoices have been settled.
              </div>
            ) : (
              upcomingAndOverdue.map((inv) => {
                const customer = customerMap.get(inv.customerId);
                const variance = formatDueVariance(inv.dueDate, REFERENCE_TODAY, inv.status);
                return (
                  <div
                    key={inv.id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectInvoice(inv)}
                      className="text-left min-w-0 flex-1 focus:outline-none"
                    >
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="text-sm font-medium text-slate-900 truncate">
                          {customer?.businessName ?? 'Customer'}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <InvoiceStatusText status={inv.status} />
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                        <span className="truncate">{inv.reference}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`whitespace-nowrap font-medium ${
                            inv.status === 'overdue' ? 'text-red-600' : 'text-slate-600'
                          }`}
                        >
                          {variance}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                        {formatCurrency(inv.amount, currency)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onSendReminder(inv.id, inv.status === 'overdue' ? 'overdue' : 'friendly')
                          }
                          title="Send payment reminder"
                          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          aria-label={`Send reminder for ${inv.invoiceNumber}`}
                        >
                          <Mail className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMarkPaid(inv.id)}
                          title="Mark invoice as paid"
                          className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          aria-label={`Mark ${inv.invoiceNumber} as paid`}
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Invoice Activity */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Invoice Activity</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest settlements, reminders, and billing updates
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
            >
              <span>Timeline</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentActivities.map((act) => {
              const linkedInvoice = act.invoiceId
                ? invoices.find((i) => i.id === act.invoiceId)
                : undefined;

              const typeLabel =
                act.type === 'payment_received'
                  ? 'Settled'
                  : act.type === 'reminder_sent'
                    ? 'Reminder'
                    : act.type === 'marked_overdue'
                      ? 'Overdue'
                      : 'Issued';

              const typeColor =
                act.type === 'payment_received'
                  ? 'text-emerald-700'
                  : act.type === 'reminder_sent'
                    ? 'text-blue-700'
                    : act.type === 'marked_overdue'
                      ? 'text-red-700'
                      : 'text-slate-600';

              return (
                <div
                  key={act.id}
                  onClick={() => linkedInvoice && onSelectInvoice(linkedInvoice)}
                  className={`px-6 py-3.5 flex items-start justify-between gap-3 ${
                    linkedInvoice ? 'cursor-pointer hover:bg-slate-50/70 transition-colors' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 leading-snug">
                      {act.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                      <span className={`font-medium ${typeColor}`}>{typeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{act.detail}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {act.amount !== undefined && (
                      <div className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {formatCurrency(act.amount, currency)}
                      </div>
                    )}
                    <div className="font-mono text-[11px] tabular-nums text-slate-400 mt-0.5">
                      {formatDate(act.timestamp.slice(0, 10), dateFormat)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
