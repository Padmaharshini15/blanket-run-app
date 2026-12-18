import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { validateEmail } from '../../utils/formatters';

export function ForgotPasswordPage() {
  const { resetPasswordDemo } = useApp();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Please enter a valid registered email address.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    try {
      resetPasswordDemo(email, newPassword);
      setDone(true);
      showToast('Demo password updated', 'You can now sign in with your new password.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-[#DCE9F8] bg-white p-6 sm:p-8">
          {done ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-[#173D5B]">
                Password reset complete
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Your demo password for <span className="font-medium text-[#173D5B]">{email}</span> has
                been updated in local storage.
              </p>
              <Link
                to="/login"
                className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-[#173D5B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-[#D17149]">Account Recovery</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#173D5B]">
                Reset demo password
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Enter your registered demo email to set a new local password. (Production uses
                verified email links via AWS Cognito.)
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

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label htmlFor="fp-email" className="block text-sm font-medium text-slate-700">
                    Registered Email
                  </label>
                  <input
                    id="fp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="donor@blanketrun.com"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                  />
                </div>

                <div>
                  <label htmlFor="fp-password" className="block text-sm font-medium text-slate-700">
                    New Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="fp-password"
                      type={showPass ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((prev) => !prev)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#173D5B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
                >
                  Update Password
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600">
                Remembered your password?{' '}
                <Link to="/login" className="font-semibold text-[#173D5B] hover:text-[#D17149]">
                  Back to Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
