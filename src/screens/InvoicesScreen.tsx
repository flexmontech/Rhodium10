import { useMemo, useState } from 'react';
import { ArrowUpDown, Check, Download, Mail, Search } from 'lucide-react';
import { InvoiceStatusText } from '../components/common/StatusText';
import { REFERENCE_TODAY } from '../data/seedData';
import {
  CurrencyCode,
  Customer,
  DateFormatStyle,
  Invoice,
  InvoiceStatus,
  ReminderTone,
} from '../types/domain';
import { formatCurrency, formatDate, formatDueVariance } from '../utils/formatters';

interface InvoicesScreenProps {
  invoices: Invoice[];
  customerMap: Map<string, Customer>;
  currency: CurrencyCode;
  dateFormat: DateFormatStyle;
  initialStatusFilter?: InvoiceStatus | 'all';
  onSelectInvoice: (invoice: Invoice) => void;
  onMarkPaid: (invoiceId: string) => void;
  onSendReminder: (invoiceId: string, tone: ReminderTone) => void;
  onOpenNewInvoice: () => void;
}

type SortField = 'dueDate' | 'amount' | 'issueDate';

export function InvoicesScreen({
  invoices,
  customerMap,
  currency,
  dateFormat,
  initialStatusFilter = 'all',
  onSelectInvoice,
  onMarkPaid,
  onSendReminder,
  onOpenNewInvoice,
}: InvoicesScreenProps) {
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>(initialStatusFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('dueDate');
  const [sortAsc, setSortAsc] = useState(true);

  const counts = useMemo(() => {
    return {
      all: invoices.length,
      paid: invoices.filter((i) => i.status === 'paid').length,
      pending: invoices.filter((i) => i.status === 'pending').length,
      overdue: invoices.filter((i) => i.status === 'overdue').length,
    };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices
      .filter((inv) => {
        if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
        if (!q) return true;
        const customerName = customerMap.get(inv.customerId)?.businessName.toLowerCase() ?? '';
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.reference.toLowerCase().includes(q) ||
          customerName.includes(q)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'amount') {
          cmp = a.amount - b.amount;
        } else if (sortBy === 'issueDate') {
          cmp = a.issueDate.localeCompare(b.issueDate);
        } else {
          cmp = a.dueDate.localeCompare(b.dueDate);
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [invoices, statusFilter, searchQuery, sortBy, sortAsc, customerMap]);

  const filteredTotal = useMemo(
    () => filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0),
    [filteredInvoices]
  );

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(field);
      setSortAsc(field === 'dueDate');
    }
  };

  const handleExportCsv = () => {
    const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const headers = [
      'Invoice Number',
      'Customer',
      'Reference',
      'Issue Date',
      'Due Date',
      'Paid Date',
      'Currency',
      'Amount',
      'Status',
    ];
    const rows = filteredInvoices.map((inv) => {
      const customerName = customerMap.get(inv.customerId)?.businessName ?? 'Customer';
      return [
        inv.invoiceNumber,
        customerName,
        inv.reference,
        inv.issueDate,
        inv.dueDate,
        inv.paidDate ?? '',
        currency,
        inv.amount.toFixed(2),
        inv.status,
      ]
        .map((cell) => escapeCsv(String(cell)))
        .join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rhodium10-invoices-${statusFilter}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-2xl font-semibold text-[#1C2942] tracking-tight">Invoices Ledger</h2>
          <p className="text-sm text-slate-500 mt-1">
            Track issued invoices, monitor overdue accounts, and settle outstanding balances.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <div className="text-xs text-slate-600 font-mono tabular-nums bg-white px-3.5 py-2 rounded-lg border border-slate-200/90 shadow-2xs">
            Showing {filteredInvoices.length} {filteredInvoices.length === 1 ? 'record' : 'records'} ·{' '}
            <span className="font-semibold text-[#1C2942]">
              {formatCurrency(filteredTotal, currency)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredInvoices.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C2942] bg-white border border-slate-200/90 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-2xs transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Segmented Status Filter */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'overdue', label: `Overdue (${counts.overdue})` },
              { id: 'pending', label: `Pending (${counts.pending})` },
              { id: 'paid', label: `Paid (${counts.paid})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-[#1C2942] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoice #, customer, reference..."
              aria-label="Search invoices"
              className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="invoice-sort" className="text-xs text-slate-500 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="invoice-sort"
              value={sortBy}
              onChange={(e) => toggleSort(e.target.value as SortField)}
              className="h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
              <option value="dueDate">Due Date</option>
              <option value="amount">Amount</option>
              <option value="issueDate">Issue Date</option>
            </select>
            <button
              type="button"
              onClick={() => setSortAsc((prev) => !prev)}
              className="h-9 px-2.5 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
              title={sortAsc ? 'Ascending order' : 'Descending order'}
              aria-label="Toggle sort direction"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        {filteredInvoices.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-semibold text-[#1C2942]">No matching invoices found</p>
            <p className="text-xs text-slate-500 mt-1">
              Adjust your search terms or status filter, or issue a new invoice.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onOpenNewInvoice}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1C2942] hover:bg-[#253759] rounded-lg transition-colors"
              >
                New Invoice
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 tracking-wide">
                  <th className="py-3.5 px-5 whitespace-nowrap">Invoice #</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Customer &amp; Reference</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Issue Date</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Due Date</th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-right">Amount</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-5 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredInvoices.map((inv) => {
                  const customer = customerMap.get(inv.customerId);
                  const dueNote = formatDueVariance(inv.dueDate, REFERENCE_TODAY, inv.status);

                  return (
                    <tr
                      key={inv.id}
                      onClick={() => onSelectInvoice(inv)}
                      className="hover:bg-slate-50/90 transition-colors duration-150 cursor-pointer group"
                    >
                      <td className="py-4 px-5 font-mono text-xs font-semibold text-[#1C2942] group-hover:text-teal-700 whitespace-nowrap tabular-nums">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-4 px-4 min-w-[220px]">
                        <div className="font-semibold text-slate-900 text-sm">
                          {customer?.businessName ?? 'Customer'}
                        </div>
                        <div className="text-xs text-slate-500 truncate max-w-[280px] mt-0.5">
                          {inv.reference}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {formatDate(inv.issueDate, dateFormat)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                          {formatDate(inv.dueDate, dateFormat)}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            inv.status === 'overdue'
                              ? 'text-rose-600 font-medium'
                              : inv.status === 'paid'
                                ? 'text-slate-400'
                                : 'text-amber-700'
                          }`}
                        >
                          {inv.status === 'paid' && inv.paidDate
                            ? `Paid ${formatDate(inv.paidDate, dateFormat)}`
                            : dueNote}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono text-sm font-semibold text-[#1C2942] whitespace-nowrap tabular-nums">
                        {formatCurrency(inv.amount, currency)}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <InvoiceStatusText status={inv.status} />
                      </td>
                      <td
                        className="py-4 px-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {inv.status !== 'paid' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onSendReminder(
                                  inv.id,
                                  inv.status === 'overdue' ? 'overdue' : 'friendly'
                                )
                              }
                              className="px-2.5 py-1.5 text-xs font-medium text-violet-700 bg-violet-50/70 border border-violet-200/80 hover:bg-violet-100/80 rounded-lg transition-colors inline-flex items-center gap-1"
                            >
                              <Mail className="h-3 w-3" aria-hidden="true" />
                              <span>Chase</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onMarkPaid(inv.id)}
                              className="px-2.5 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50/80 border border-emerald-200/80 hover:bg-emerald-100/80 rounded-lg transition-colors inline-flex items-center gap-1"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Mark Paid</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectInvoice(inv)}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#1C2942] hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            View Receipt
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
