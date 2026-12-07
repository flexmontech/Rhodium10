import { FormEvent, useEffect, useState } from 'react';
import { Mail, Send, ShieldAlert, X } from 'lucide-react';
import { GoogleSignInButton } from '../common/GoogleSignInButton';

export interface PendingEmailDraft {
  invoiceId: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  tone: 'friendly' | 'overdue' | 'final';
  existingReminderId?: string;
  subject: string;
  body: string;
}

interface SendEmailConfirmModalProps {
  draft: PendingEmailDraft | null;
  connectedEmail: string | null;
  defaultTestRecipient: string;
  isSending: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirmSend: (payload: { toEmail: string; subject: string; body: string }) => void;
  onConnectGoogle: () => void;
}

export function SendEmailConfirmModal({
  draft,
  connectedEmail,
  defaultTestRecipient,
  isSending,
  errorMessage,
  onCancel,
  onConfirmSend,
  onConnectGoogle,
}: SendEmailConfirmModalProps) {
  const [toEmail, setToEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (!draft) return;
    setToEmail(defaultTestRecipient.trim() || draft.customerEmail);
    setSubject(draft.subject);
    setBody(draft.body);
  }, [draft, defaultTestRecipient]);

  if (!draft) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!toEmail.trim() || !subject.trim() || !body.trim()) return;
    onConfirmSend({
      toEmail: toEmail.trim(),
      subject: subject.trim(),
      body: body.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm sending payment reminder email"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-[#1C2942] text-white border-b border-[#2B3B5B] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-teal-300 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold">Confirm Live Gmail Dispatch</h2>
              <p className="text-[11px] text-slate-300">
                {draft.invoiceNumber} · {draft.customerName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg transition-colors"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!connectedEmail ? (
          <div className="p-6 space-y-4">
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">Connect Gmail to send real emails</p>
                <p className="text-amber-800 leading-relaxed">
                  Sign in with your test Gmail account (for example{' '}
                  <span className="font-mono font-medium">flexmontest@gmail.com</span>) to send
                  this reminder directly via Gmail.
                </p>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMessage}
              </div>
            )}

            <div className="space-y-2.5">
              <GoogleSignInButton
                label="Sign in with Google to Send"
                onClick={onConnectGoogle}
              />
              <button
                type="button"
                onClick={onCancel}
                className="w-full h-10 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-teal-50/70 border border-teal-200/80 rounded-lg px-3 py-2">
              <span className="text-teal-900">
                Sending from: <span className="font-mono font-semibold">{connectedEmail}</span>
              </span>
              <span className="text-[11px] font-medium text-teal-700">Gmail Connected</span>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMessage}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="confirm-email-to" className="text-xs font-medium text-slate-700">
                  Recipient Email (To)
                </label>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setToEmail('flexmontest@gmail.com')}
                    className="text-teal-700 hover:text-teal-800 font-medium"
                  >
                    Use flexmontest@gmail.com
                  </button>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={() => setToEmail(draft.customerEmail)}
                    className="text-slate-500 hover:text-slate-800"
                  >
                    Use client email
                  </button>
                </div>
              </div>
              <input
                id="confirm-email-to"
                type="email"
                required
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
              {toEmail !== draft.customerEmail && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Test override active (client record email is {draft.customerEmail}).
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-email-subject"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Email Subject
              </label>
              <input
                id="confirm-email-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-email-body"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Message Body
              </label>
              <textarea
                id="confirm-email-body"
                rows={5}
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full p-3 text-xs leading-relaxed bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={isSending}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] disabled:opacity-60 rounded-lg transition-colors"
              >
                <Send className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                <span>{isSending ? 'Sending via Gmail...' : 'Confirm & Send Email'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
