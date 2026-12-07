import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_WORKSPACE_STATE, REFERENCE_TODAY } from '../data/seedData';
import {
  ActivityEvent,
  BusinessProfile,
  Customer,
  Invoice,
  InvoiceStatus,
  MonthlyReceivablePoint,
  ReminderEvent,
  ReminderTone,
  WorkspaceState,
} from '../types/domain';
import { formatCurrency } from '../utils/formatters';

const STORAGE_KEY = 'rhodium10_workspace_v1';

/**
 * Future Supabase integration boundary:
 * Replace loadWorkspace/saveWorkspace with async queries against
 * `businesses`, `customers`, `invoices`, and `reminder_events` tables.
 */
export interface ReceivablesRepository {
  load(): WorkspaceState;
  save(state: WorkspaceState): void;
  reset(): WorkspaceState;
}

const localReceivablesRepository: ReceivablesRepository = {
  load(): WorkspaceState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_WORKSPACE_STATE;
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (!parsed || !parsed.profile || !Array.isArray(parsed.invoices)) {
        return INITIAL_WORKSPACE_STATE;
      }
      return parsed;
    } catch {
      return INITIAL_WORKSPACE_STATE;
    }
  },
  save(state: WorkspaceState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  },
  reset(): WorkspaceState {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    return INITIAL_WORKSPACE_STATE;
  },
};

export interface CreateInvoiceInput {
  customerId: string;
  reference: string;
  issueDate: string;
  dueDate: string;
  description: string;
  amount: number;
}

export function useReceivablesWorkspace() {
  const [state, setState] = useState<WorkspaceState>(() => localReceivablesRepository.load());

  useEffect(() => {
    localReceivablesRepository.save(state);
  }, [state]);

  const customerMap = useMemo(() => {
    const map = new Map<string, Customer>();
    state.customers.forEach((c) => map.set(c.id, c));
    return map;
  }, [state.customers]);

  const metrics = useMemo(() => {
    const paidInvoices = state.invoices.filter((inv) => inv.status === 'paid');
    const pendingInvoices = state.invoices.filter((inv) => inv.status === 'pending');
    const overdueInvoices = state.invoices.filter((inv) => inv.status === 'overdue');

    const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalPending = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalOutstanding = totalOverdue + totalPending;
    const paymentsReceived = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalBilled = paymentsReceived + totalOutstanding;
    const collectionRate = totalBilled > 0 ? (paymentsReceived / totalBilled) * 100 : 0;

    // Weighted average days to pay across customers with paid invoices
    const avgDays =
      state.customers.length > 0
        ? state.customers.reduce((sum, c) => sum + c.averageDaysToPay, 0) / state.customers.length
        : 0;

    return {
      totalOutstanding,
      totalPending,
      totalOverdue,
      paymentsReceived,
      collectionRate,
      avgDaysToPay: avgDays,
      paidCount: paidInvoices.length,
      pendingCount: pendingInvoices.length,
      overdueCount: overdueInvoices.length,
      outstandingCount: pendingInvoices.length + overdueInvoices.length,
      totalCount: state.invoices.length,
    };
  }, [state.invoices, state.customers]);

  const monthlySeries: MonthlyReceivablePoint[] = useMemo(() => {
    const base = state.historicalMonths.map((item) => ({ ...item }));
    const lastIdx = base.length - 1;
    if (lastIdx >= 0) {
      // Keep the latest month synchronized with live invoice actions
      const novPaid = state.invoices
        .filter((i) => i.status === 'paid' && (i.paidDate?.startsWith('2026-11') ?? false))
        .reduce((sum, i) => sum + i.amount, 0);
      base[lastIdx] = {
        ...base[lastIdx],
        collected: novPaid,
        outstanding: metrics.totalPending,
        overdue: metrics.totalOverdue,
      };
    }
    return base;
  }, [state.historicalMonths, state.invoices, metrics]);

  const customerSummaries = useMemo(() => {
    return state.customers.map((customer) => {
      const custInvoices = state.invoices.filter((inv) => inv.customerId === customer.id);
      const totalInvoiced = custInvoices.reduce((s, i) => s + i.amount, 0);
      const paidAmount = custInvoices
        .filter((i) => i.status === 'paid')
        .reduce((s, i) => s + i.amount, 0);
      const overdueAmount = custInvoices
        .filter((i) => i.status === 'overdue')
        .reduce((s, i) => s + i.amount, 0);
      const pendingAmount = custInvoices
        .filter((i) => i.status === 'pending')
        .reduce((s, i) => s + i.amount, 0);
      const outstandingBalance = overdueAmount + pendingAmount;

      return {
        customer,
        invoices: custInvoices,
        totalInvoiced,
        paidAmount,
        overdueAmount,
        pendingAmount,
        outstandingBalance,
      };
    });
  }, [state.customers, state.invoices]);

  const updateInvoiceStatus = useCallback((invoiceId: string, nextStatus: InvoiceStatus) => {
    setState((prev) => {
      const target = prev.invoices.find((i) => i.id === invoiceId);
      if (!target || target.status === nextStatus) return prev;
      const customer = prev.customers.find((c) => c.id === target.customerId);
      const customerName = customer?.businessName ?? 'Customer';

      const updatedInvoices = prev.invoices.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        return {
          ...inv,
          status: nextStatus,
          paidDate: nextStatus === 'paid' ? REFERENCE_TODAY : undefined,
        };
      });

      const newActivity: ActivityEvent = {
        id: `act_${Date.now()}`,
        type: nextStatus === 'paid' ? 'payment_received' : nextStatus === 'overdue' ? 'marked_overdue' : 'invoice_issued',
        title:
          nextStatus === 'paid'
            ? `Payment settled by ${customerName}`
            : nextStatus === 'overdue'
              ? `${target.invoiceNumber} marked overdue`
              : `${target.invoiceNumber} reopened as pending`,
        detail: `${target.invoiceNumber} · ${target.reference}`,
        amount: target.amount,
        timestamp: `${REFERENCE_TODAY} 10:15`,
        invoiceId: target.id,
      };

      // If marked paid, clear scheduled reminders for this invoice
      const updatedReminders =
        nextStatus === 'paid'
          ? prev.reminders.filter((r) => !(r.invoiceId === invoiceId && r.followUpStatus === 'scheduled'))
          : prev.reminders;

      return {
        ...prev,
        invoices: updatedInvoices,
        reminders: updatedReminders,
        activities: [newActivity, ...prev.activities].slice(0, 20),
      };
    });
  }, []);

  const createInvoice = useCallback(
    (input: CreateInvoiceInput): Invoice => {
      const highestSuffix = state.invoices.reduce((max, inv) => {
        const match = inv.invoiceNumber.match(/(\d+)$/);
        const parsed = match ? Number(match[1]) : 0;
        return Number.isFinite(parsed) && parsed > max ? parsed : max;
      }, 1055);
      const nextNum = highestSuffix + 1;
      const id = `inv_${Date.now()}`;
      const invoiceNumber = `INV-2026-${nextNum}`;
      const isOverdue = input.dueDate < REFERENCE_TODAY;
      const status: InvoiceStatus = isOverdue ? 'overdue' : 'pending';

      const newInvoice: Invoice = {
        id,
        invoiceNumber,
        customerId: input.customerId,
        reference: input.reference.trim() || 'Consulting Services',
        issueDate: input.issueDate,
        dueDate: input.dueDate,
        amount: input.amount,
        status,
        lineItems: [
          {
            id: `li_${Date.now()}`,
            description: input.description.trim() || input.reference.trim() || 'Professional Services',
            quantity: 1,
            unitPrice: input.amount,
          },
        ],
      };

      setState((prev) => {
        const customer = prev.customers.find((c) => c.id === input.customerId);
        const newActivity: ActivityEvent = {
          id: `act_${Date.now()}`,
          type: 'invoice_issued',
          title: `Issued ${invoiceNumber} to ${customer?.businessName ?? 'Customer'}`,
          detail: `${newInvoice.reference} · Due ${input.dueDate}`,
          amount: input.amount,
          timestamp: `${REFERENCE_TODAY} 10:45`,
          invoiceId: id,
        };

        return {
          ...prev,
          invoices: [newInvoice, ...prev.invoices],
          activities: [newActivity, ...prev.activities].slice(0, 20),
        };
      });

      return newInvoice;
    },
    [state.invoices]
  );

  const sendReminder = useCallback(
    (
      invoiceId: string,
      tone: ReminderTone,
      existingReminderId?: string,
      overrides?: { recipientEmail?: string; subject?: string; previewBody?: string }
    ) => {
      setState((prev) => {
        const invoice = prev.invoices.find((i) => i.id === invoiceId);
        if (!invoice) return prev;
        const customer = prev.customers.find((c) => c.id === invoice.customerId);
        if (!customer) return prev;

        const formattedAmt = formatCurrency(invoice.amount, prev.profile.currency);
        const toneSubjectMap: Record<ReminderTone, string> = {
          friendly: `Gentle Reminder: Invoice ${invoice.invoiceNumber} (${formattedAmt})`,
          overdue: `Overdue Follow-up: Invoice ${invoice.invoiceNumber} (${formattedAmt})`,
          final: `Final Notice: Invoice ${invoice.invoiceNumber} (${formattedAmt})`,
        };

        const toneBodyMap: Record<ReminderTone, string> = {
          friendly: `Hi ${customer.contactName.split(' ')[0]}, hope you're well. Just a quick reminder regarding ${invoice.invoiceNumber} for ${formattedAmt} (${invoice.reference}). Please let us know if you need another copy.`,
          overdue: `Hi ${customer.contactName.split(' ')[0]}, following up on ${invoice.invoiceNumber} (${formattedAmt}), which is now past its due date. Could you confirm when settlement is scheduled in your AP run?`,
          final: `Hi ${customer.contactName.split(' ')[0]}, this is a final notice for overdue invoice ${invoice.invoiceNumber} (${formattedAmt}). Please confirm payment dispatch by end of week so we can keep your account current.`,
        };

        const finalRecipient = overrides?.recipientEmail?.trim() || customer.email;
        const finalSubject = overrides?.subject?.trim() || toneSubjectMap[tone];
        const finalBody = overrides?.previewBody?.trim() || toneBodyMap[tone];

        let updatedReminders: ReminderEvent[];
        if (existingReminderId) {
          updatedReminders = prev.reminders.map((rem) =>
            rem.id === existingReminderId
              ? {
                  ...rem,
                  tone,
                  followUpStatus: 'sent',
                  scheduledOrSentDate: REFERENCE_TODAY,
                  subject: finalSubject,
                  previewBody: finalBody,
                  recipientEmail: finalRecipient,
                }
              : rem
          );
        } else {
          const newReminder: ReminderEvent = {
            id: `rem_${Date.now()}`,
            invoiceId: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            customerId: customer.id,
            customerName: customer.businessName,
            amount: invoice.amount,
            tone,
            followUpStatus: 'sent',
            scheduledOrSentDate: REFERENCE_TODAY,
            subject: finalSubject,
            previewBody: finalBody,
            recipientEmail: finalRecipient,
            channel: 'Email',
          };
          updatedReminders = [newReminder, ...prev.reminders];
        }

        const updatedInvoices = prev.invoices.map((inv) =>
          inv.id === invoice.id
            ? {
                ...inv,
                lastReminderAt: REFERENCE_TODAY,
                lastReminderTone: tone,
              }
            : inv
        );

        const newActivity: ActivityEvent = {
          id: `act_${Date.now()}`,
          type: 'reminder_sent',
          title: `${tone.charAt(0).toUpperCase() + tone.slice(1)} reminder sent to ${customer.businessName}`,
          detail: `${invoice.invoiceNumber} · Sent to ${finalRecipient}`,
          amount: invoice.amount,
          timestamp: `${REFERENCE_TODAY} 11:02`,
          invoiceId: invoice.id,
        };

        return {
          ...prev,
          invoices: updatedInvoices,
          reminders: updatedReminders,
          activities: [newActivity, ...prev.activities].slice(0, 20),
        };
      });
    },
    []
  );

  const updateProfile = useCallback((updates: Partial<BusinessProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
      },
    }));
  }, []);

  const resetWorkspace = useCallback(() => {
    const fresh = localReceivablesRepository.reset();
    setState(fresh);
  }, []);

  return {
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
  };
}
