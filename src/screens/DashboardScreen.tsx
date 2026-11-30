import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock3,
  FilePlus2,
  Mail,
  Send,
  TrendingUp,
  Wallet,
} from 'lucide-react';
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

  const totalBilled = metrics.totalOutstanding + metrics.paymentsReceived;
  const outstandingShare =
    totalBilled > 0 ? Math.round((metrics.totalOutstanding / totalBilled) * 100) : 0;
  const overdueShare =
    metrics.totalOutstanding > 0
      ? Math.round((metrics.totalOverdue / metrics.totalOutstanding) * 100)
      : 0;
  const paidShare =
    totalBilled > 0 ? Math.round((metrics.paymentsReceived / totalBilled) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Top Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-2xl font-semibold text-[#1C2942] tracking-tight">
            Receivables Overview
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Monitor open balances, overdue exposure, and collection velocity across all client accounts.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums bg-white px-3 py-1.5 rounded-lg border border-slate-200/90 shadow-2xs self-start sm:self-auto">
          <Clock3 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
          <span>Reporting as of {formatDate(REFERENCE_TODAY, dateFormat)}</span>
        </div>
      </div>

      {/* 4 Accented KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* 1. Outstanding — Aquamarine Accent */}
        <button
          type="button"
          onClick={() => onNavigate('invoices', 'all')}
          className="group text-left rounded-2xl p-5 bg-teal-50/55 border border-teal-200/85 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-10 w-10 rounded-xl bg-teal-100/90 border border-teal-200/80 flex items-center justify-center text-teal-700 transition-transform duration-200 group-hover:scale-105">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-800 bg-white/80 border border-teal-200/80 px-2 py-0.5 rounded-md tabular-nums">
              <span>{metrics.outstandingCount} open</span>
              <ArrowUpRight className="h-3 w-3 text-teal-600" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-4">
            <div className="text-xs font-medium text-teal-900/75">Total Outstanding</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#1C2942]">
              {formatCurrency(metrics.totalOutstanding, currency)}
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-teal-200/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-teal-500 transition-all duration-300"
                style={{ width: `${Math.max(outstandingShare, 8)}%` }}
              />
            </div>
            <div className="text-[11px] text-teal-900/75 tabular-nums">
              {outstandingShare}% of total billed receivables
            </div>
          </div>
        </button>

        {/* 2. Overdue — Pastel Red Accent */}
        <button
          type="button"
          onClick={() => onNavigate('invoices', 'overdue')}
          className="group text-left rounded-2xl p-5 bg-rose-50/60 border border-rose-200/85 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-100/90 border border-rose-200/80 flex items-center justify-center text-rose-600 transition-transform duration-200 group-hover:scale-105">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-white/80 border border-rose-200/80 px-2 py-0.5 rounded-md tabular-nums">
              <span>{metrics.overdueCount} overdue</span>
              <ArrowUpRight className="h-3 w-3 text-rose-500" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-4">
            <div className="text-xs font-medium text-rose-900/75">Total Overdue</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-rose-700">
              {formatCurrency(metrics.totalOverdue, currency)}
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-rose-200/65 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-400 transition-all duration-300"
                style={{ width: `${Math.max(overdueShare, 6)}%` }}
              />
            </div>
            <div className="text-[11px] text-rose-900/75 tabular-nums">
              {overdueShare}% of open receivables require chasing
            </div>
          </div>
        </button>

        {/* 3. Payments Received — Emerald Accent */}
        <button
          type="button"
          onClick={() => onNavigate('invoices', 'paid')}
          className="group text-left rounded-2xl p-5 bg-emerald-50/55 border border-emerald-200/85 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-100/90 border border-emerald-200/80 flex items-center justify-center text-emerald-700 transition-transform duration-200 group-hover:scale-105">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-white/80 border border-emerald-200/80 px-2 py-0.5 rounded-md tabular-nums">
              <span>{metrics.paidCount} settled</span>
              <ArrowUpRight className="h-3 w-3 text-emerald-600" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-4">
            <div className="text-xs font-medium text-emerald-900/75">Payments Received</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#1C2942]">
              {formatCurrency(metrics.paymentsReceived, currency)}
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-emerald-200/65 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(paidShare, 8)}%` }}
              />
            </div>
            <div className="text-[11px] text-emerald-900/75 tabular-nums">
              {paidShare}% of cycle billing collected
            </div>
          </div>
        </button>

        {/* 4. Collection Performance — Violet Accent */}
        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className="group text-left rounded-2xl p-5 bg-violet-50/60 border border-violet-200/85 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-10 w-10 rounded-xl bg-violet-100/90 border border-violet-200/80 flex items-center justify-center text-violet-700 transition-transform duration-200 group-hover:scale-105">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-800 bg-white/80 border border-violet-200/80 px-2 py-0.5 rounded-md tabular-nums">
              <span>{metrics.avgDaysToPay.toFixed(1)}d avg</span>
              <ArrowUpRight className="h-3 w-3 text-violet-600" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-4">
            <div className="text-xs font-medium text-violet-900/75">Collection Performance</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#1C2942]">
              {metrics.collectionRate.toFixed(1)}%
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-violet-200/70 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-600 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(metrics.collectionRate, 8))}%` }}
              />
            </div>
            <div className="text-[11px] text-violet-900/75 tabular-nums">
              On-cycle recovery rate across active clients
            </div>
          </div>
        </button>
      </div>

      {/* Section Divider: Cash Flow & Receivables */}
      <div className="space-y-4 pt-2 border-t border-slate-200/80">
        <ReceivablesChart data={monthlySeries} currency={currency} />
      </div>

      {/* Lower Split: Upcoming Deadlines & Recent Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch pt-2 border-t border-slate-200/80">
        {/* Upcoming Payment Deadlines */}
        <section className="xl:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-xs flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#1C2942] tracking-tight">
                Upcoming Payment Deadlines
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Prioritized open invoices requiring follow-up or approaching due dates
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('invoices', 'all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1C2942] bg-slate-100 hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {upcomingAndOverdue.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                All issued invoices have been settled.
              </div>
            ) : (
              upcomingAndOverdue.map((inv) => {
                const customer = customerMap.get(inv.customerId);
                const variance = formatDueVariance(inv.dueDate, REFERENCE_TODAY, inv.status);
                return (
                  <div
                    key={inv.id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/90 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectInvoice(inv)}
                      className="text-left min-w-0 flex-1 focus:outline-none group"
                    >
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-xs font-semibold text-[#1C2942] group-hover:text-teal-700 transition-colors tabular-nums">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-sm font-medium text-slate-900 truncate">
                          {customer?.businessName ?? 'Customer'}
                        </span>
                        <InvoiceStatusText status={inv.status} />
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                        <span className="truncate">{inv.reference}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`whitespace-nowrap font-medium ${
                            inv.status === 'overdue' ? 'text-rose-600' : 'text-amber-700'
                          }`}
                        >
                          {variance}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#1C2942]">
                        {formatCurrency(inv.amount, currency)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onSendReminder(inv.id, inv.status === 'overdue' ? 'overdue' : 'friendly')
                          }
                          title="Send payment reminder"
                          className="p-2 text-slate-500 hover:text-violet-700 hover:bg-violet-50 rounded-lg transition-colors"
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
        <section className="xl:col-span-5 bg-white border border-slate-200/90 rounded-2xl shadow-xs flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#1C2942] tracking-tight">
                Recent Invoice Activity
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest settlements, reminders, and billing events
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1C2942] bg-slate-100 hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Timeline</span>
              <ArrowRight className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentActivities.map((act) => {
              const linkedInvoice = act.invoiceId
                ? invoices.find((i) => i.id === act.invoiceId)
                : undefined;

              const iconConfig =
                act.type === 'payment_received'
                  ? {
                      icon: CheckCircle2,
                      bg: 'bg-emerald-50 border-emerald-200/80 text-emerald-600',
                      label: 'Settled',
                      textColor: 'text-emerald-700',
                    }
                  : act.type === 'reminder_sent'
                    ? {
                        icon: Send,
                        bg: 'bg-violet-50 border-violet-200/80 text-violet-600',
                        label: 'Reminder',
                        textColor: 'text-violet-700',
                      }
                    : act.type === 'marked_overdue'
                      ? {
                          icon: AlertTriangle,
                          bg: 'bg-rose-50 border-rose-200/80 text-rose-500',
                          label: 'Overdue',
                          textColor: 'text-rose-700',
                        }
                      : {
                          icon: FilePlus2,
                          bg: 'bg-teal-50 border-teal-200/80 text-teal-600',
                          label: 'Issued',
                          textColor: 'text-teal-700',
                        };

              const Icon = iconConfig.icon;

              return (
                <div
                  key={act.id}
                  onClick={() => linkedInvoice && onSelectInvoice(linkedInvoice)}
                  className={`px-6 py-3.5 flex items-start justify-between gap-3 ${
                    linkedInvoice ? 'cursor-pointer hover:bg-slate-50/90 transition-colors' : ''
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${iconConfig.bg}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 leading-snug">
                        {act.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                        <span className={`font-medium ${iconConfig.textColor}`}>
                          {iconConfig.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{act.detail}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {act.amount !== undefined && (
                      <div className="font-mono text-xs font-semibold tabular-nums text-[#1C2942]">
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
