import { AlertCircle, CheckCircle2, Clock, Eye, MailCheck, Send } from 'lucide-react';
import { InvoiceStatus, ReminderFollowUpStatus, ReminderTone } from '../../types/domain';

export function InvoiceStatusText({ status }: { status: InvoiceStatus }) {
  if (status === 'paid') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Paid</span>
      </span>
    );
  }
  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 text-red-600 shrink-0" aria-hidden="true" />
        <span>Overdue</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
      <span>Pending</span>
    </span>
  );
}

export function ReminderToneText({ tone }: { tone: ReminderTone }) {
  if (tone === 'final') {
    return (
      <span className="text-xs font-medium text-red-700 whitespace-nowrap">
        Final Notice
      </span>
    );
  }
  if (tone === 'overdue') {
    return (
      <span className="text-xs font-medium text-amber-700 whitespace-nowrap">
        Overdue Follow-up
      </span>
    );
  }
  return (
    <span className="text-xs font-medium text-blue-700 whitespace-nowrap">
      Friendly Reminder
    </span>
  );
}

export function ReminderFollowUpText({ status }: { status: ReminderFollowUpStatus }) {
  if (status === 'opened') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <Eye className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Opened</span>
      </span>
    );
  }
  if (status === 'sent') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 whitespace-nowrap">
        <MailCheck className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
        <span>Sent</span>
      </span>
    );
  }
  if (status === 'action_required') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 text-red-600 shrink-0" aria-hidden="true" />
        <span>Needs Escalation</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
      <Send className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
      <span>Scheduled</span>
    </span>
  );
}
