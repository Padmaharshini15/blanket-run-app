import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { getRoleDashboardPath, validateEmail } from '../../utils/formatters';

const DEMO_ACCOUNTS = [
  {
    role: 'Donor',
    email: 'donor@blanketrun.com',
    pass: 'Donor@123',
    summary: 'Create donations, track pickups & view delivery receipts',
  },
  {
    role: 'Shelter',
    email: 'shelter@blanketrun.com',
    pass: 'Shelter@123',
    summary: 'Post winter supply requests & manage shelter inventory',
  },
  {
    role: 'Volunteer',
    email: 'volunteer@blanketrun.com',
    pass: 'Volunteer@123',
    summary: 'Claim open routes, mark pickups & confirm deliveries',
  },
  {
    role: 'Admin',
    email: 'admin@blanketrun.com',
    pass: 'Admin@123',
    summary: 'Match donations to requests, manage users & monitor tasks',
  },
];

export function LoginPage() {
  const { login } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const completeSignIn = (targetEmail: string, targetPass: string) => {
    setError('');
    if (!validateEmail(targetEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!targetPass) {
      setError('Please enter your password.');
      return;
    }
    try {
      const user = login(targetEmail, targetPass);
      showToast(`Welcome back, ${user.name}`, `Signed in as ${user.role.toLowerCase()}.`);
      const intended = (location.state as { from?: string } | null)?.from;
      const roleHome = getRoleDashboardPath(user.role);
      if (intended && intended.startsWith(roleHome)) {
        navigate(intended, { replace: true });
      } else {
        navigate(roleHome, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeSignIn(email, password);
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Sign In Form */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#DCE9F8] bg-white p-6 sm:p-8">
              <p className="text-sm font-medium text-[#D17149]">Blanket Run Portal</p>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
                Sign in to your account
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Access your donor, shelter, volunteer, or coordinator workspace.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div>
                  <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.org"
                    autoComplete="email"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-[#173D5B] hover:text-[#D17149]"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#173D5B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
                >
                  Sign In
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600">
                New to Blanket Run?{' '}
                <Link to="/register" className="font-semibold text-[#173D5B] hover:text-[#D17149]">
                  Create an account
                </Link>
              </p>
            </div>
          </div>

          {/* Seeded Demo Credentials Panel */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-[#DCE9F8] bg-white p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#E58B65]" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#173D5B]">
                    Interactive Demo Credentials
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    These accounts are provided strictly for local browser demonstration using
                    LocalStorage. Production deployments enforce AWS Cognito / IAM token verification
                    and salted password hashing.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((acct) => (
                  <div
                    key={acct.email}
                    className="flex flex-col justify-between rounded-xl border border-[#DCE9F8] bg-[#F7FAFF] p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#173D5B]">{acct.role} Account</p>
                      <p className="mt-1 text-xs text-slate-600">{acct.summary}</p>
                      <div className="mt-3 space-y-0.5 font-mono text-[11px] text-slate-700">
                        <p className="truncate">{acct.email}</p>
                        <p>{acct.pass}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(acct.email);
                        setPassword(acct.pass);
                        completeSignIn(acct.email, acct.pass);
                      }}
                      className="mt-4 w-full rounded-lg border border-[#173D5B]/20 bg-white px-3 py-2 text-xs font-semibold text-[#173D5B] hover:bg-[#173D5B] hover:text-white transition-colors"
                    >
                      Sign In as {acct.role}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
