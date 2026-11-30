import { useMemo, useState } from 'react';
import { Mail, MapPin, Phone, Search } from 'lucide-react';
import { InvoiceStatusText } from '../components/common/StatusText';
import {
  CurrencyCode,
  Customer,
  DateFormatStyle,
  Invoice,
} from '../types/domain';
import { formatCurrency, formatDate, getInitials } from '../utils/formatters';

interface CustomerSummary {
  customer: Customer;
  invoices: Invoice[];
  totalInvoiced: number;
  paidAmount: number;
  overdueAmount: number;
  pendingAmount: number;
  outstandingBalance: number;
}

interface CustomersScreenProps {
  summaries: CustomerSummary[];
  currency: CurrencyCode;
  dateFormat: DateFormatStyle;
  onSelectInvoice: (invoice: Invoice) => void;
}

export function CustomersScreen({
  summaries,
  currency,
  dateFormat,
  onSelectInvoice,
}: CustomersScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [balanceFilter, setBalanceFilter] = useState<'all' | 'outstanding' | 'overdue'>('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    summaries[0]?.customer.id ?? ''
  );

  const filteredSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summaries.filter((item) => {
      if (balanceFilter === 'outstanding' && item.outstandingBalance <= 0) return false;
      if (balanceFilter === 'overdue' && item.overdueAmount <= 0) return false;
      if (!q) return true;
      return (
        item.customer.businessName.toLowerCase().includes(q) ||
        item.customer.contactName.toLowerCase().includes(q) ||
        item.customer.email.toLowerCase().includes(q) ||
        item.customer.industry.toLowerCase().includes(q)
      );
    });
  }, [summaries, searchQuery, balanceFilter]);

  const activeSummary =
    filteredSummaries.find((s) => s.customer.id === selectedCustomerId) ??
    filteredSummaries[0] ??
    null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-2xl font-semibold text-[#1C2942] tracking-tight">Customer Directory</h2>
          <p className="text-sm text-slate-500 mt-1">
            Monitor client receivables exposure, billing contacts, and payment behavior.
          </p>
        </div>
        <div className="text-xs text-slate-600 font-mono tabular-nums bg-white px-3.5 py-2 rounded-lg border border-slate-200/90 shadow-2xs self-start sm:self-auto">
          {summaries.length} active B2B accounts
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          {(
            [
              { id: 'all', label: 'All Accounts' },
              { id: 'outstanding', label: 'With Open Balance' },
              { id: 'overdue', label: 'With Overdue' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBalanceFilter(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                balanceFilter === tab.id
                  ? 'bg-[#1C2942] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search business, contact, industry..."
            aria-label="Search customers"
            className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
          />
        </div>
      </div>

      {/* Directory Split View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Customer Directory Table */}
        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
          {filteredSummaries.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="text-sm font-medium text-[#1C2942]">No customers match this filter</p>
              <button
                type="button"
                onClick={() => {
                  setBalanceFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Show All Customers
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-3.5 px-5 whitespace-nowrap">Business</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Primary Contact</th>
                    <th className="py-3.5 px-4 whitespace-nowrap text-right">Outstanding</th>
                    <th className="py-3.5 px-5 whitespace-nowrap text-right">Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredSummaries.map((item) => {
                    const isSelected = activeSummary?.customer.id === item.customer.id;
                    return (
                      <tr
                        key={item.customer.id}
                        onClick={() => setSelectedCustomerId(item.customer.id)}
                        className={`cursor-pointer transition-colors duration-150 ${
                          isSelected ? 'bg-teal-50/55' : 'hover:bg-slate-50/90'
                        }`}
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#1C2942] text-teal-300'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {getInitials(item.customer.businessName)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                {item.customer.businessName}
                              </div>
                              <div className="text-xs text-slate-500 truncate">
                                {item.customer.industry} · {item.customer.paymentTerms}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-xs font-medium text-slate-900">
                            {item.customer.contactName}
                          </div>
                          <div className="text-xs text-slate-500 truncate max-w-[180px]">
                            {item.customer.email}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-sm font-semibold text-[#1C2942] whitespace-nowrap tabular-nums">
                          {formatCurrency(item.outstandingBalance, currency)}
                        </td>
                        <td className="py-4 px-5 text-right font-mono text-xs font-semibold whitespace-nowrap tabular-nums">
                          <span className={item.overdueAmount > 0 ? 'text-rose-600' : 'text-slate-400'}>
                            {formatCurrency(item.overdueAmount, currency)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Customer Profile Inspector */}
        {activeSummary && (
          <section className="xl:col-span-5 bg-white border border-slate-200/90 rounded-2xl shadow-xs p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-11 w-11 rounded-xl bg-[#1C2942] text-teal-300 flex items-center justify-center text-sm font-semibold shrink-0">
                  {getInitials(activeSummary.customer.businessName)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[#1C2942] truncate">
                    {activeSummary.customer.businessName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeSummary.customer.industry} · Client since{' '}
                    {formatDate(activeSummary.customer.createdAt, dateFormat)}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md whitespace-nowrap">
                {activeSummary.customer.paymentTerms}
              </span>
            </div>

            {/* Balance Breakdown */}
            <div className="grid grid-cols-3 gap-3 pb-5 border-b border-slate-100">
              <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-200/70">
                <div className="text-[11px] font-medium text-teal-800">Outstanding</div>
                <div className="text-sm font-bold font-mono tabular-nums text-[#1C2942] mt-1">
                  {formatCurrency(activeSummary.outstandingBalance, currency)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200/70">
                <div className="text-[11px] font-medium text-rose-700">Overdue</div>
                <div
                  className={`text-sm font-bold font-mono tabular-nums mt-1 ${
                    activeSummary.overdueAmount > 0 ? 'text-rose-700' : 'text-slate-400'
                  }`}
                >
                  {formatCurrency(activeSummary.overdueAmount, currency)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-violet-50/60 border border-violet-200/70">
                <div className="text-[11px] font-medium text-violet-800">Avg Settlement</div>
                <div className="text-sm font-bold font-mono tabular-nums text-[#1C2942] mt-1">
                  {activeSummary.customer.averageDaysToPay} days
                </div>
              </div>
            </div>

            {/* Contact Details */}
            <div className="space-y-2.5 pb-5 border-b border-slate-100 text-xs">
              <div className="font-semibold text-[#1C2942]">
                {activeSummary.customer.contactName} ·{' '}
                <span className="font-normal text-slate-500">{activeSummary.customer.contactRole}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-3.5 w-3.5 text-teal-600 shrink-0" aria-hidden="true" />
                <span>{activeSummary.customer.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="h-3.5 w-3.5 text-violet-600 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{activeSummary.customer.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>{activeSummary.customer.city}</span>
              </div>
              <p className="pt-1.5 text-slate-500 leading-relaxed">
                {activeSummary.customer.notes}
              </p>
            </div>

            {/* Customer Invoices */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-[#1C2942]">
                  Account Invoices ({activeSummary.invoices.length})
                </h4>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  Lifetime: {formatCurrency(activeSummary.totalInvoiced, currency)}
                </span>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200/90 rounded-xl overflow-hidden">
                {activeSummary.invoices.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    onClick={() => onSelectInvoice(inv)}
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#1C2942] tabular-nums">
                          {inv.invoiceNumber}
                        </span>
                        <InvoiceStatusText status={inv.status} />
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-1">
                        Due {formatDate(inv.dueDate, dateFormat)} · {inv.reference}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#1C2942] tabular-nums shrink-0">
                      {formatCurrency(inv.amount, currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
