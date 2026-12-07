import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { REFERENCE_TODAY } from '../../data/seedData';
import { CreateInvoiceInput } from '../../services/receivablesStore';
import { CurrencyCode, Customer } from '../../types/domain';
import { addDaysToIso, getPaymentTermsDays } from '../../utils/formatters';

interface NewInvoiceModalProps {
  open: boolean;
  customers: Customer[];
  currency: CurrencyCode;
  onClose: () => void;
  onCreate: (input: CreateInvoiceInput) => void;
}

export function NewInvoiceModal({
  open,
  customers,
  currency,
  onClose,
  onCreate,
}: NewInvoiceModalProps) {
  const defaultCustomer = customers[0];
  const initialDue = addDaysToIso(
    REFERENCE_TODAY,
    defaultCustomer ? getPaymentTermsDays(defaultCustomer.paymentTerms) : 30
  );

  const [customerId, setCustomerId] = useState(defaultCustomer?.id ?? '');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [amountStr, setAmountStr] = useState('4500');
  const [issueDate, setIssueDate] = useState(REFERENCE_TODAY);
  const [dueDate, setDueDate] = useState(initialDue);
  const [dueDateManuallyEdited, setDueDateManuallyEdited] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || dueDateManuallyEdited) return;
    const selected = customers.find((c) => c.id === customerId);
    const termDays = selected ? getPaymentTermsDays(selected.paymentTerms) : 30;
    setDueDate(addDaysToIso(issueDate, termDays));
  }, [open, customerId, issueDate, customers, dueDateManuallyEdited]);

  if (!open) return null;

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerId(nextCustomerId);
    setDueDateManuallyEdited(false);
    const selected = customers.find((c) => c.id === nextCustomerId);
    const termDays = selected ? getPaymentTermsDays(selected.paymentTerms) : 30;
    setDueDate(addDaysToIso(issueDate, termDays));
  };

  const handleIssueDateChange = (nextIssueDate: string) => {
    setIssueDate(nextIssueDate);
    if (!dueDateManuallyEdited) {
      const selected = customers.find((c) => c.id === customerId);
      const termDays = selected ? getPaymentTermsDays(selected.paymentTerms) : 30;
      setDueDate(addDaysToIso(nextIssueDate, termDays));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amountStr);
    if (!customerId) {
      setError('Select a customer for this invoice.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid invoice amount greater than zero.');
      return;
    }
    if (!dueDate) {
      setError('Specify a payment due date.');
      return;
    }

    onCreate({
      customerId,
      reference: reference || 'Monthly Service Retainer',
      description: description || reference || 'Professional Services',
      amount: Math.round(parsedAmount * 100) / 100,
      issueDate,
      dueDate,
    });

    const resetCustomer = customers[0];
    setCustomerId(resetCustomer?.id ?? '');
    setReference('');
    setDescription('');
    setAmountStr('4500');
    setIssueDate(REFERENCE_TODAY);
    setDueDate(
      addDaysToIso(
        REFERENCE_TODAY,
        resetCustomer ? getPaymentTermsDays(resetCustomer.paymentTerms) : 30
      )
    );
    setDueDateManuallyEdited(false);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create new invoice"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#1C2942]">Create Invoice</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Issue a new receivable record in {currency}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="new-inv-customer" className="block text-xs font-medium text-slate-700 mb-1.5">
              Customer
            </label>
            <select
              id="new-inv-customer"
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.businessName} ({c.paymentTerms})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="new-inv-ref" className="block text-xs font-medium text-slate-700 mb-1.5">
              Project or Reference Title
            </label>
            <input
              id="new-inv-ref"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. Q4 Infrastructure Audit"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          <div>
            <label htmlFor="new-inv-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
              Line Item Description
            </label>
            <input
              id="new-inv-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Architecture review & milestone delivery"
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="new-inv-amount" className="block text-xs font-medium text-slate-700 mb-1.5">
                Amount ({currency})
              </label>
              <input
                id="new-inv-amount"
                type="number"
                min="1"
                step="0.01"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
            <div>
              <label htmlFor="new-inv-issue" className="block text-xs font-medium text-slate-700 mb-1.5">
                Issue Date
              </label>
              <input
                id="new-inv-issue"
                type="date"
                value={issueDate}
                onChange={(e) => handleIssueDateChange(e.target.value)}
                className="w-full h-10 px-2.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
            <div>
              <label htmlFor="new-inv-due" className="block text-xs font-medium text-slate-700 mb-1.5">
                Due Date
              </label>
              <input
                id="new-inv-due"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setDueDateManuallyEdited(true);
                }}
                className="w-full h-10 px-2.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] rounded-lg transition-colors"
            >
              Issue Invoice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
