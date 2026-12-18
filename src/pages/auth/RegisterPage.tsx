import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { UserRole } from '../../types';
import { getRoleDashboardPath, validateEmail, validatePhone } from '../../utils/formatters';

type RegistrationRole = Exclude<UserRole, 'ADMIN'>;

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRoleParam = searchParams.get('role')?.toUpperCase();
  const initialRole: RegistrationRole =
    initialRoleParam === 'SHELTER' || initialRoleParam === 'VOLUNTEER'
      ? initialRoleParam
      : 'DONOR';

  const { register } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<RegistrationRole>(initialRole);
  const [name, setName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Boston');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Full name must be at least 2 characters.';
    if (role === 'SHELTER' && organizationName.trim().length < 2) {
      next.organizationName = 'Please enter your shelter or NGO name.';
    }
    if (!validateEmail(email)) next.email = 'Please enter a valid email address.';
    if (!validatePhone(phone)) next.phone = 'Please enter a valid phone number (7–15 digits).';
    if (password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (confirmPassword !== password) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      const user = register({
        name,
        email,
        phone,
        password,
        role,
        organizationName: role === 'SHELTER' ? organizationName : undefined,
        city,
      });
      showToast('Account created', `Welcome to Blanket Run, ${user.name}.`);
      navigate(getRoleDashboardPath(user.role), { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#DCE9F8] bg-white p-6 sm:p-8">
          <p className="text-sm font-medium text-[#D17149]">Join the Relief Network</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
            Create your Blanket Run account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select how you want to participate. Demo accounts are stored locally in your browser.
          </p>

          {submitError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {/* Role Selection */}
            <div>
              <span className="block text-sm font-medium text-slate-700">Account Role *</span>
              <div className="mt-2 grid grid-cols-3 gap-2 rounded-xl bg-[#EAF2FB] p-1">
                {(
                  [
                    { value: 'DONOR', label: 'Donor' },
                    { value: 'SHELTER', label: 'Shelter / NGO' },
                    { value: 'VOLUNTEER', label: 'Volunteer' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      role === opt.value
                        ? 'bg-[#173D5B] text-white shadow-sm'
                        : 'text-[#173D5B] hover:bg-white/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
                  Full Name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Rivera"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="reg-city" className="block text-sm font-medium text-slate-700">
                  City
                </label>
                <input
                  id="reg-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Boston"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
              </div>
            </div>

            {role === 'SHELTER' && (
              <div>
                <label htmlFor="reg-org" className="block text-sm font-medium text-slate-700">
                  Shelter / NGO Name *
                </label>
                <input
                  id="reg-org"
                  type="text"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="Beacon Hill Warming Shelter"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.organizationName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.organizationName}</p>
                )}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
                  Email Address *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@example.org"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700">
                  Phone Number *
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(617) 555-0199"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
                  Password *
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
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
                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-700">
                  Confirm Password *
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#E58B65] px-4 py-3 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors"
            >
              Create Account & Continue
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#173D5B] hover:text-[#D17149]">
              Sign in here
            </Link>
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}
