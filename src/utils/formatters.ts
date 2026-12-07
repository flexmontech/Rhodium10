import { CurrencyCode, DateFormatStyle } from '../types/domain';

const CURRENCY_CONFIG: Record<CurrencyCode, { locale: string; symbol: string; label: string }> = {
  USD: { locale: 'en-US', symbol: '$', label: 'US Dollar (USD)' },
  GBP: { locale: 'en-GB', symbol: '£', label: 'British Pound (GBP)' },
  EUR: { locale: 'de-DE', symbol: '€', label: 'Euro (EUR)' },
  CAD: { locale: 'en-CA', symbol: 'C$', label: 'Canadian Dollar (CAD)' },
  AUD: { locale: 'en-AU', symbol: 'A$', label: 'Australian Dollar (AUD)' },
};

export const CURRENCY_OPTIONS = (Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => ({
  code,
  label: CURRENCY_CONFIG[code].label,
  symbol: CURRENCY_CONFIG[code].symbol,
}));

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; decimals?: number }
): string {
  const { locale } = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.USD;
  if (options?.compact && Math.abs(amount) >= 1000) {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  }
  const decimals = options?.decimals ?? 2;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(isoDate: string, style: DateFormatStyle = 'DD MMM YYYY'): string {
  if (!isoDate) return '—';
  const [yearStr, monthStr, dayStr] = isoDate.slice(0, 10).split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  if (!year || !month || !day) return isoDate;

  if (style === 'YYYY-MM-DD') {
    return `${yearStr}-${monthStr.padStart(2, '0')}-${dayStr.padStart(2, '0')}`;
  }
  if (style === 'MM/DD/YYYY') {
    return `${monthStr.padStart(2, '0')}/${dayStr.padStart(2, '0')}/${yearStr}`;
  }
  return `${String(day).padStart(2, '0')} ${MONTH_ABBR[month - 1]} ${yearStr}`;
}

export function getDayDifference(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso.slice(0, 10)}T00:00:00Z`).getTime();
  const to = new Date(`${toIso.slice(0, 10)}T00:00:00Z`).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function formatDueVariance(dueIso: string, referenceIso: string, status: 'paid' | 'pending' | 'overdue'): string {
  if (status === 'paid') return 'Settled';
  const diff = getDayDifference(referenceIso, dueIso);
  if (diff < 0) {
    const overdueDays = Math.abs(diff);
    return `${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} overdue`;
  }
  if (diff === 0) return 'Due today';
  return `Due in ${diff} ${diff === 1 ? 'day' : 'days'}`;
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/&/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'R1';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getPaymentTermsDays(
  terms: 'Due on Receipt' | 'Net 14' | 'Net 30' | 'Net 45'
): number {
  if (terms === 'Due on Receipt') return 0;
  if (terms === 'Net 14') return 14;
  if (terms === 'Net 45') return 45;
  return 30;
}

export function addDaysToIso(isoDate: string, days: number): string {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatReminderText(
  text: string,
  amount: number,
  currency: CurrencyCode
): string {
  if (currency === 'USD') return text;
  const formatted = formatCurrency(amount, currency);
  return text.replace(/\$[\d,]+(?:\.\d{2})?/g, formatted);
}
