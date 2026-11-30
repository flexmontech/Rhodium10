import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, EyeOff, FileDown, Lock, Mail } from 'lucide-react';
import { downloadClientSummaryDocx } from '../utils/downloadClientSummary';

interface LoginScreenProps {
  defaultEmail: string;
  onLogin: (email: string) => void;
  onExploreDemo: () => void;
}

export function LoginScreen({ defaultEmail, onLogin, onExploreDemo }: LoginScreenProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter your email and password, or use Explore Demo Workspace.');
      return;
    }
    setError(null);
    onLogin(email.trim());
  };

  return (
    <div className="min-h-screen bg-[#F3F6FB] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
        {/* Brand Header */}
        <div className="bg-[#1C2942] px-8 py-7 text-center border-b border-[#2B3B5B]">
          <div className="flex justify-center mb-3.5">
            <img
              src="/favicon.ico"
              alt="RHODIUM10 emblem"
              className="h-14 w-14 object-contain shrink-0"
            />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            RHODIUM10
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Receivables &amp; Invoice Management
          </p>
        </div>

        {/* Form Body */}
        <div className="p-7 sm:p-8 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#1C2942]">
              Sign in to workspace
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Access your receivables dashboard, overdue alerts, and reminder queue.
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
                Email Address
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
                  className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter demo password"
                  className="w-full h-10 pl-9 pr-10 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded"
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

            <div className="pt-1 space-y-2.5">
              <button
                type="submit"
                className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 text-xs font-semibold text-white bg-[#1C2942] hover:bg-[#253759] active:bg-[#162035] rounded-lg transition-colors shadow-xs"
              >
                <span>Sign In</span>
                <ArrowRight className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreDemo}
                className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 text-xs font-semibold text-teal-900 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200 rounded-lg transition-colors"
              >
                <span>Explore Demo Workspace</span>
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-slate-100 flex flex-col items-center gap-2 text-center">
            <span className="text-[11px] text-slate-500">
              Demo workspace · No live credentials or backend required
            </span>
            <button
              type="button"
              onClick={() => void downloadClientSummaryDocx()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline transition-colors"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Client Summary (.docx)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
