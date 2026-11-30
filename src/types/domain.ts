export type NavView = 'dashboard' | 'invoices' | 'customers' | 'reminders' | 'settings';

export type CurrencyCode = 'USD' | 'GBP' | 'EUR' | 'CAD' | 'AUD';

export type DateFormatStyle = 'DD MMM YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export type PaymentTerms = 'Due on Receipt' | 'Net 14' | 'Net 30' | 'Net 45';

export type InvoiceStatus = 'paid' | 'pending' | 'overdue';

export type ReminderTone = 'friendly' | 'overdue' | 'final';

export type ReminderFollowUpStatus = 'sent' | 'opened' | 'scheduled' | 'action_required';

export interface BusinessProfile {
  id: string;
  businessName: string;
  legalEntity: string;
  registrationNumber: string;
  billingEmail: string;
  phone: string;
  address: string;
  currency: CurrencyCode;
  dateFormat: DateFormatStyle;
  defaultPaymentTerms: PaymentTerms;
  senderName: string;
  friendlyReminderDays: number;
  overdueReminderDays: number;
  finalReminderDays: number;
}

export interface Customer {
  id: string;
  businessName: string;
  industry: string;
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  city: string;
  paymentTerms: PaymentTerms;
  averageDaysToPay: number;
  notes: string;
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  reference: string;
  issueDate: string; // ISO YYYY-MM-DD
  dueDate: string;   // ISO YYYY-MM-DD
  paidDate?: string; // ISO YYYY-MM-DD
  amount: number;
  status: InvoiceStatus;
  lineItems: InvoiceLineItem[];
  lastReminderAt?: string;
  lastReminderTone?: ReminderTone;
}

export interface ReminderEvent {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  tone: ReminderTone;
  followUpStatus: ReminderFollowUpStatus;
  scheduledOrSentDate: string; // ISO YYYY-MM-DD
  subject: string;
  previewBody: string;
  recipientEmail: string;
  channel: 'Email';
}

export interface ActivityEvent {
  id: string;
  type: 'payment_received' | 'invoice_issued' | 'reminder_sent' | 'marked_overdue';
  title: string;
  detail: string;
  amount?: number;
  timestamp: string; // ISO timestamp or YYYY-MM-DD HH:mm
  invoiceId?: string;
}

export interface MonthlyReceivablePoint {
  monthKey: string;
  label: string;
  collected: number;
  outstanding: number;
  overdue: number;
}

export interface WorkspaceState {
  profile: BusinessProfile;
  customers: Customer[];
  invoices: Invoice[];
  reminders: ReminderEvent[];
  activities: ActivityEvent[];
  historicalMonths: MonthlyReceivablePoint[];
}
