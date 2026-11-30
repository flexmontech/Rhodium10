import { FormEvent, useEffect, useState } from 'react';
import { Check, FileDown, RotateCcw } from 'lucide-react';
import {
  BusinessProfile,
  CurrencyCode,
  DateFormatStyle,
  PaymentTerms,
} from '../types/domain';
import { downloadClientSummaryDocx } from '../utils/downloadClientSummary';
import { CURRENCY_OPTIONS } from '../utils/formatters';

interface SettingsScreenProps {
  profile: BusinessProfile;
  onUpdateProfile: (updates: Partial<BusinessProfile>) => void;
  onResetDemoData: () => void;
}

export function SettingsScreen({
  profile,
  onUpdateProfile,
  onResetDemoData,
}: SettingsScreenProps) {
  const [formState, setFormState] = useState<BusinessProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFormState(profile);
  }, [profile]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formState);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-2xl font-semibold text-[#1C2942] tracking-tight">
            Workspace Settings
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Configure your business profile, currency formatting, and reminder schedule defaults.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => void downloadClientSummaryDocx()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-teal-900 bg-teal-50/80 border border-teal-200 hover:bg-teal-100/80 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileDown className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            <span>Client Summary (.docx)</span>
          </button>

          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Business Profile */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">Business Profile</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Appears on outgoing payment reminders and client billing summaries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-biz-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                Display Business Name
              </label>
              <input
                id="set-biz-name"
                type="text"
                value={formState.businessName}
                onChange={(e) => setFormState({ ...formState, businessName: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="set-legal-entity" className="block text-xs font-medium text-slate-700 mb-1.5">
                Legal Entity Name
              </label>
              <input
                id="set-legal-entity"
                type="text"
                value={formState.legalEntity}
                onChange={(e) => setFormState({ ...formState, legalEntity: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="set-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                Accounts Receivable Email
              </label>
              <input
                id="set-email"
                type="email"
                value={formState.billingEmail}
                onChange={(e) => setFormState({ ...formState, billingEmail: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="set-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                Billing Phone
              </label>
              <input
                id="set-phone"
                type="text"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="set-reg" className="block text-xs font-medium text-slate-700 mb-1.5">
                Registration / Tax ID
              </label>
              <input
                id="set-reg"
                type="text"
                value={formState.registrationNumber}
                onChange={(e) =>
                  setFormState({ ...formState, registrationNumber: e.target.value })
                }
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="set-address" className="block text-xs font-medium text-slate-700 mb-1.5">
                Registered Business Address
              </label>
              <input
                id="set-address"
                type="text"
                value={formState.address}
                onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Currency & Formatting Preferences */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">
              Currency &amp; Formatting Preferences
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes immediately update all invoice totals, charts, and customer balances.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="set-currency" className="block text-xs font-medium text-slate-700 mb-1.5">
                Primary Currency
              </label>
              <select
                id="set-currency"
                value={formState.currency}
                onChange={(e) => {
                  const nextCurrency = e.target.value as CurrencyCode;
                  setFormState({ ...formState, currency: nextCurrency });
                  onUpdateProfile({ currency: nextCurrency });
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="set-date-format" className="block text-xs font-medium text-slate-700 mb-1.5">
                Date Display Format
              </label>
              <select
                id="set-date-format"
                value={formState.dateFormat}
                onChange={(e) => {
                  const nextDateFormat = e.target.value as DateFormatStyle;
                  setFormState({ ...formState, dateFormat: nextDateFormat });
                  onUpdateProfile({ dateFormat: nextDateFormat });
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="DD MMM YYYY">29 Nov 2026</option>
                <option value="MM/DD/YYYY">11/29/2026</option>
                <option value="YYYY-MM-DD">2026-11-29</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-terms" className="block text-xs font-medium text-slate-700 mb-1.5">
                Default Payment Terms
              </label>
              <select
                id="set-terms"
                value={formState.defaultPaymentTerms}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    defaultPaymentTerms: e.target.value as PaymentTerms,
                  })
                }
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="Due on Receipt">Due on Receipt</option>
                <option value="Net 14">Net 14</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 45">Net 45</option>
              </select>
            </div>
          </div>
        </section>

        {/* Section 3: Reminder Cadence */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-semibold text-slate-900">Reminder Cadence Defaults</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Define sender attribution and standard escalation intervals after an invoice due date.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="set-sender" className="block text-xs font-medium text-slate-700 mb-1.5">
                Sender Signature Name
              </label>
              <input
                id="set-sender"
                type="text"
                value={formState.senderName}
                onChange={(e) => setFormState({ ...formState, senderName: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="set-friendly-days" className="block text-xs font-medium text-slate-700 mb-1.5">
                Friendly (Days Past Due)
              </label>
              <input
                id="set-friendly-days"
                type="number"
                min={1}
                max={30}
                value={formState.friendlyReminderDays}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    friendlyReminderDays: Math.max(1, Number(e.target.value) || 3),
                  })
                }
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="set-final-days" className="block text-xs font-medium text-slate-700 mb-1.5">
                Final Notice (Days Past Due)
              </label>
              <input
                id="set-final-days"
                type="number"
                min={7}
                max={90}
                value={formState.finalReminderDays}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    finalReminderDays: Math.max(7, Number(e.target.value) || 21),
                  })
                }
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </section>

        {/* Save Bar */}
        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
            {savedNotice && (
              <>
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>Workspace preferences saved.</span>
              </>
            )}
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] rounded-lg transition-colors whitespace-nowrap"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
