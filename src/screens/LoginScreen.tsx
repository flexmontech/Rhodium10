import { FormEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import heroFounderImg from '../assets/images/hero_finance_founder_1796307892934.jpg';
import teamReviewImg from '../assets/images/team_receivables_review_1796307893675.jpg';
import ownerPaymentImg from '../assets/images/business_owner_payment_1796307893954.jpg';
import controllerPortraitImg from '../assets/images/controller_client_portrait_1796307894113.jpg';
import { GoogleSignInButton } from '../components/common/GoogleSignInButton';
import { AssistantWidget } from '../components/common/AssistantWidget';
import { CurrencyCode } from '../types/domain';
import { formatCurrency } from '../utils/formatters';

interface LoginScreenProps {
  defaultEmail: string;
  currency: CurrencyCode;
  totalOverdue: number;
  collectionRate: number;
  avgDaysToPay: number;
  peakMonthlyCollected: number;
  onLogin: (email: string) => void;
  onGoogleLogin: () => Promise<void>;
}

interface EditorialPhotoProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
}

function EditorialPhoto({ src, alt, className = '', fallbackLabel }: EditorialPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#1C2942] text-slate-300 p-6 text-center ${className}`}
      >
        <BarChart3 className="h-8 w-8 text-teal-400 mb-2" aria-hidden="true" />
        <p className="text-xs font-medium">{fallbackLabel}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function LoginScreen({
  defaultEmail,
  currency,
  totalOverdue,
  collectionRate,
  avgDaysToPay,
  peakMonthlyCollected,
  onLogin,
  onGoogleLogin,
}: LoginScreenProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);
  const signInCardRef = useRef<HTMLDivElement | null>(null);

  const handleGoogleClick = async () => {
    setError(null);
    setIsGoogleLoading(true);
    try {
      await onGoogleLogin();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in was cancelled or could not complete.';
      setError(msg);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const focusSignIn = () => {
    signInCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      passwordInputRef.current?.focus();
    }, 280);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both an email address and a password.');
      return;
    }
    setError(null);
    onLogin(email.trim());
  };

  return (
    <div className="min-h-screen bg-[#EDF1F6] text-slate-900 flex flex-col">
      {/* Sticky Top Navigation Bar (3 clean zones, single-line links) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-300/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          <a href="#overview" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/favicon.ico"
              alt="RHODIUM10 emblem"
              className="h-9 w-9 object-contain shrink-0"
            />
            <span className="font-display text-lg font-bold tracking-tight text-[#1C2942] whitespace-nowrap">
              RHODIUM10
            </span>
          </a>

          <nav
            aria-label="Primary landing navigation"
            className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-[#1C2942] transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#capabilities"
              className="hover:text-[#1C2942] transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-[#1C2942] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#proof"
              className="hover:text-[#1C2942] transition-colors whitespace-nowrap shrink-0"
            >
              Client Impact
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={focusSignIn}
              className="h-9 px-4 inline-flex items-center gap-2 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <span>Access Workspace</span>
              <ArrowRight className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO & WORKSPACE SIGN-IN SECTION */}
        <section
          id="overview"
          className="border-b border-slate-300/80 bg-gradient-to-b from-[#E2E8F0] via-[#CBD5E1] to-[#BAC7D5]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 lg:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Column: Value Proposition + Real-Life Editorial Photo */}
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                    Accounts Receivable · Invoice Chasing · Payments Intelligence
                  </p>
                  <h1 className="font-display text-[clamp(2.15rem,3.6vw,3.3rem)] font-bold leading-[1.08] tracking-tight text-[#1C2942] text-balance">
                    Stop chasing late invoices manually. Collect every dollar on schedule.
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                    RHODIUM10 gives small and mid-sized businesses live visibility over unpaid
                    balances, tone-calibrated reminder sequences, and customer payment behavior so
                    cash arrives weeks earlier without straining client relationships.
                  </p>
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={focusSignIn}
                    className="h-11 px-5 inline-flex items-center gap-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors shadow-xs"
                  >
                    <span>Sign In to Your Ledger</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#capabilities"
                    className="h-11 px-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1C2942] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors"
                  >
                    <span>Explore Capabilities</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </a>
                </div>

                {/* Real-Life Hero Photograph Frame */}
                <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <EditorialPhoto
                      src={heroFounderImg}
                      alt="Finance director reviewing customer receivables and cash flow projections in a sunlit modern office"
                      className="w-full h-full object-cover object-center"
                      fallbackLabel="Finance director reviewing receivables cash flow"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 bg-white px-5 py-4">
                    <div className="pb-3 sm:pb-0 sm:pr-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Active Overdue Tracked
                      </p>
                      <p className="font-mono tabular-nums text-lg font-semibold text-[#1C2942] mt-0.5">
                        {formatCurrency(totalOverdue, currency)}
                      </p>
                    </div>
                    <div className="py-3 sm:py-0 sm:px-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Cycle Collection Rate
                      </p>
                      <p className="font-mono tabular-nums text-lg font-semibold text-teal-700 mt-0.5">
                        {collectionRate.toFixed(1)}% Collected
                      </p>
                    </div>
                    <div className="pt-3 sm:pt-0 sm:pl-4">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Avg Client Settlement
                      </p>
                      <p className="font-mono tabular-nums text-lg font-semibold text-violet-700 mt-0.5">
                        {avgDaysToPay.toFixed(1)} Days Avg
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Prominent Ceremonial Sign-In Card */}
              <div ref={signInCardRef} className="lg:col-span-5 lg:sticky lg:top-24">
                <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
                  {/* Brand Header */}
                  <div className="bg-[#1C2942] px-7 py-6 border-b border-[#2B3B5B] flex items-center gap-4">
                    <img
                      src="/favicon.ico"
                      alt="RHODIUM10 emblem"
                      className="h-12 w-12 object-contain shrink-0"
                    />
                    <div>
                      <h2 className="font-display text-xl font-bold tracking-tight text-white">
                        RHODIUM10
                      </h2>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Receivables &amp; Payments Intelligence Portal
                      </p>
                    </div>
                  </div>

                  {/* Form Body */}
                  <div className="p-7 space-y-5">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#1C2942]">
                        Sign in to workspace
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Open your live receivables dashboard, overdue escalation queue, and customer
                        payment intelligence ledger.
                      </p>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700"
                      >
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label
                          htmlFor="login-email"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Work Email Address
                        </label>
                        <div className="relative">
                          <Mail
                            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (error) setError(null);
                            }}
                            placeholder="accounts@meridianstudio.co"
                            className="w-full h-11 pl-9 pr-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="login-password"
                            className="block text-xs font-medium text-slate-700"
                          >
                            Password
                          </label>
                          <span className="text-[11px] text-slate-400">
                            Any password accepted for demo
                          </span>
                        </div>
                        <div className="relative">
                          <Lock
                            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            ref={passwordInputRef}
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (error) setError(null);
                            }}
                            placeholder="Enter any password to sign in"
                            className="w-full h-11 pl-9 pr-10 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 rounded"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="pt-1 space-y-3">
                        <button
                          type="submit"
                          className="w-full h-11 inline-flex items-center justify-center gap-2 px-4 text-sm font-semibold text-white bg-[#1C2942] hover:bg-[#253759] active:bg-[#162035] rounded-lg transition-colors shadow-xs"
                        >
                          <span>Sign In</span>
                          <ArrowRight className="h-4 w-4 text-teal-300" aria-hidden="true" />
                        </button>

                        <div className="relative flex items-center py-0.5">
                          <div className="flex-grow border-t border-slate-200" />
                          <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400">
                            or live Gmail testing
                          </span>
                          <div className="flex-grow border-t border-slate-200" />
                        </div>

                        <GoogleSignInButton
                          label={
                            isGoogleLoading
                              ? 'Connecting Google Account...'
                              : 'Sign in with Google'
                          }
                          disabled={isGoogleLoading}
                          onClick={handleGoogleClick}
                        />
                      </div>
                    </form>

                    {/* Grounded Workspace Highlights Inside Card */}
                    <div className="pt-4 border-t border-slate-100 space-y-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Included in Meridian Studio workspace
                      </p>
                      <ul className="space-y-2 text-xs text-slate-600">
                        <li className="flex items-start gap-2">
                          <CheckCircle2
                            className="h-4 w-4 text-teal-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>Live 12-month collected, pending, and overdue cash charts</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2
                            className="h-4 w-4 text-teal-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>Friendly, overdue, and final reminder templates per invoice</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2
                            className="h-4 w-4 text-teal-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>
                            Ready for Phase 2 sync with QuickBooks, Xero, Stripe, and company ERPs
                          </span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Meridian Operations Ltd</span>
                      <span>Demo session · Instant access</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITIES SHOWCASE WITH REAL-LIFE B2B PHOTOGRAPHY */}
        <section id="capabilities" className="py-16 lg:py-20 bg-[#CBD5E1] border-b border-slate-300/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                Built for Commercial Finance Teams
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C2942] text-balance">
                Turn scattered invoice follow-ups into predictable weekly cash flow.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Designed for studios, agencies, logistics providers, and B2B service firms managing
                high-value client retainers and milestone billing.
              </p>
            </div>

            {/* Asymmetric Bento Grid with Photography */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Feature 01 (Wide) */}
              <article className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col shadow-xs">
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 border-b border-slate-200/80">
                  <EditorialPhoto
                    src={teamReviewImg}
                    alt="Two business partners collaborating at an oak table reviewing client invoices and receivables schedules"
                    className="w-full h-full object-cover object-center"
                    fallbackLabel="B2B finance partners reviewing receivables"
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="font-mono text-xs font-semibold text-teal-700">
                      01 · Graduated Reminder Cadence
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#1C2942]">
                      Polite nudges early. Clear escalation when invoices age.
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Match follow-up tone to each stage of the payment cycle: courteous Day +3
                      friendly check-ins, Day +7 overdue reminders with PO references, and firm Day
                      +21 final notices logged directly against the invoice timeline.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-200/80 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <BellRing className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                      Friendly · Overdue · Final stages
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
                      Synced to 1st &amp; 15th AP payment runs
                    </span>
                  </div>
                </div>
              </article>

              {/* Feature 02 (Tall / Companion) */}
              <article className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col shadow-xs">
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200/80">
                  <EditorialPhoto
                    src={ownerPaymentImg}
                    alt="Independent studio founder smiling while verifying a cleared client payment notification on her phone"
                    className="w-full h-full object-cover object-center"
                    fallbackLabel="Studio owner checking payment confirmation"
                  />
                </div>
                <div className="p-6 sm:p-7 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="font-mono text-xs font-semibold text-violet-700">
                      02 · Payments Intelligence
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#1C2942]">
                      Know which customers pay fast and who needs a timely call.
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Every customer record tracks real settlement speed against agreed Net 14, Net
                      30, or Net 45 terms—surfacing chronic late-payment patterns before working
                      capital gets squeezed.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Customer DSO &amp; aging telemetry</span>
                    <button
                      type="button"
                      onClick={focusSignIn}
                      className="font-semibold text-[#1C2942] hover:text-teal-700 inline-flex items-center gap-1"
                    >
                      <span>View live ledger</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </div>

            {/* Secondary Capability Strip (03, 04, 05) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="p-6 rounded-2xl border border-slate-200/90 bg-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-teal-700">03</span>
                  <FileSpreadsheet className="h-4 w-4 text-teal-600" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#1C2942]">
                  Line-Item Invoice Drawer
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Inspect deliverables, issue dates, payment status, and reminder history side by
                  side without leaving the ledger.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200/90 bg-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-violet-700">04</span>
                  <Users className="h-4 w-4 text-violet-600" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#1C2942]">
                  AP Contact &amp; Terms Directory
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Keep CFO, controller, and accounts-payable emails, PO rules, and billing notes
                  attached to each client profile.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200/90 bg-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-emerald-700">05</span>
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-bold text-[#1C2942]">
                  Collection Performance Cohort
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Compare collected revenue against pending and overdue exposure across a rolling
                  12-month treasury horizon.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* WORKFLOW SECTION (Deep Navy Contrast Band) */}
        <section id="workflow" className="py-16 lg:py-20 bg-[#1C2942] text-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-300">
                  Operational Cadence
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
                  Three steps from issued invoice to cleared funds.
                </h2>
              </div>
              <button
                type="button"
                onClick={focusSignIn}
                className="h-10 px-4 inline-flex items-center gap-2 text-xs font-semibold text-[#1C2942] bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors self-start lg:self-auto shrink-0"
              >
                <span>Open Interactive Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#243452] border border-[#34486E] space-y-3">
                <span className="font-mono text-xs font-semibold text-teal-300">Step 01</span>
                <h3 className="font-display text-lg font-semibold text-white">
                  Prioritize Aging Exposure
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Surface upcoming Net 14 and Net 30 deadlines alongside overdue balances ranked by
                  dollar impact so nothing slips past quarter end.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#243452] border border-[#34486E] space-y-3">
                <span className="font-mono text-xs font-semibold text-teal-300">Step 02</span>
                <h3 className="font-display text-lg font-semibold text-white">
                  Send Tone-Matched Follow-Ups
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Dispatch friendly check-ins, overdue reminders, or final notices directly to AP
                  controllers while tracking opens and next scheduled actions.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#243452] border border-[#34486E] space-y-3">
                <span className="font-mono text-xs font-semibold text-teal-300">Step 03</span>
                <h3 className="font-display text-lg font-semibold text-white">
                  Reconcile &amp; Forecast Cash
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Mark ACH wires or checks paid in one click and immediately update collection
                  efficiency metrics across the entire business.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CLIENT PROOF & METRICS SECTION */}
        <section id="proof" className="py-16 lg:py-20 bg-[#CBD5E1]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xs">
              {/* Portrait Column */}
              <div className="lg:col-span-5 aspect-square lg:aspect-auto bg-slate-100 border-b lg:border-b-0 lg:border-r border-slate-200/80 overflow-hidden">
                <EditorialPhoto
                  src={controllerPortraitImg}
                  alt="Clara Vance, Finance Operations lead at Meridian Studio, standing beside office windows"
                  className="w-full h-full object-cover object-top"
                  fallbackLabel="Finance Operations Lead Portrait"
                />
              </div>

              {/* Quote + Quantified Proof */}
              <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                    Customer Proof · Meridian Operations Ltd
                  </p>
                  <blockquote className="font-display text-xl sm:text-2xl font-semibold text-[#1C2942] leading-snug">
                    “Before RHODIUM10, overdue follow-ups lived in scattered spreadsheets and awkward
                    Friday emails. Now every account follows a structured cadence, clients get clear
                    PO references, and cash clears predictably.”
                  </blockquote>
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-[#1C2942]">Clara Vance</span> · Finance
                    Operations, Meridian Studio (San Francisco)
                  </p>
                </div>

                {/* Quantified Metrics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200/80">
                  <div>
                    <p className="font-mono tabular-nums text-2xl font-bold text-[#1C2942]">
                      -14 Days
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Average DSO reduction across B2B retainers in 90 days
                    </p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-2xl font-bold text-teal-700">
                      94.2%
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Invoices settled before reaching final notice escalation
                    </p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-2xl font-bold text-violet-700">
                      {formatCurrency(peakMonthlyCollected, currency, { decimals: 0 })}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Peak monthly receivables recovered in one studio ledger
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM CONVERSION CALLOUT */}
        <section className="pb-16 bg-[#CBD5E1]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <div className="bg-white border border-slate-200/90 rounded-2xl px-7 py-8 sm:px-10 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
              <div className="space-y-1.5 max-w-xl">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1C2942]">
                  Ready to review unpaid invoices and overdue follow-ups?
                </h2>
                <p className="text-sm text-slate-600">
                  Sign in above with your workspace email and any demo password to inspect the live
                  RHODIUM10 receivables console.
                </p>
              </div>
              <button
                type="button"
                onClick={focusSignIn}
                className="h-11 px-6 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#1C2942] hover:bg-[#253759] rounded-xl transition-colors shrink-0 shadow-xs"
              >
                <span>Go to Sign In</span>
                <ArrowRight className="h-4 w-4 text-teal-300" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-300/80 py-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.ico"
              alt="RHODIUM10 emblem"
              className="h-6 w-6 object-contain shrink-0"
            />
            <span className="font-display font-semibold text-[#1C2942]">RHODIUM10</span>
            <span>· Accounts Receivable &amp; Payments Intelligence</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#overview" className="hover:text-[#1C2942] transition-colors">
              Overview
            </a>
            <a href="#capabilities" className="hover:text-[#1C2942] transition-colors">
              Capabilities
            </a>
            <a href="#workflow" className="hover:text-[#1C2942] transition-colors">
              Workflow
            </a>
            <a href="#proof" className="hover:text-[#1C2942] transition-colors">
              Client Impact
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Public Assistant Widget for Guests */}
      <AssistantWidget
        onNavigateToInvoices={() => {
          focusSignIn();
        }}
        onNavigateToReminders={() => {
          focusSignIn();
        }}
        onNavigateToSettings={() => {
          focusSignIn();
        }}
        onOpenNewInvoice={() => {
          focusSignIn();
        }}
      />
    </div>
  );
}
