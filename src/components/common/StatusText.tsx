import { AlertCircle, CheckCircle2, Clock, Eye, MailCheck, Send } from 'lucide-react';
import { InvoiceStatus, ReminderFollowUpStatus, ReminderTone } from '../../types/domain';

export function InvoiceStatusText({ status }: { status: InvoiceStatus }) {
  if (status === 'paid') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Paid</span>
      </span>
    );
  }
  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200/80 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" aria-hidden="true" />
        <span>Overdue</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
      <span>Pending</span>
    </span>
  );
}

export function ReminderToneText({ tone }: { tone: ReminderTone }) {
  if (tone === 'final') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200/80 whitespace-nowrap">
        Final Notice
      </span>
    );
  }
  if (tone === 'overdue') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80 whitespace-nowrap">
        Overdue Follow-up
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200/80 whitespace-nowrap">
      Friendly Reminder
    </span>
  );
}

export function ReminderFollowUpText({ status }: { status: ReminderFollowUpStatus }) {
  if (status === 'opened') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
        <Eye className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>Opened</span>
      </span>
    );
  }
  if (status === 'sent') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200/80 whitespace-nowrap">
        <MailCheck className="h-3.5 w-3.5 text-violet-600 shrink-0" aria-hidden="true" />
        <span>Sent</span>
      </span>
    );
  }
  if (status === 'action_required') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200/80 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" aria-hidden="true" />
        <span>Needs Escalation</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
      <Send className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
      <span>Scheduled</span>
    </span>
  );
}
