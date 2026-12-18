import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { validatePhone } from '../../utils/formatters';

export function DonorProfilePage() {
  const { currentUser, updateProfile } = useApp();
  const { showToast } = useToast();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [postalCode, setPostalCode] = useState(currentUser?.postalCode || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Invalid name', 'Name must be at least 2 characters.', 'error');
      return;
    }
    if (!validatePhone(phone)) {
      showToast('Invalid phone', 'Please enter a valid phone number.', 'error');
      return;
    }
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
    });
    showToast('Profile saved', 'Your default donor pickup information has been updated.');
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#173D5B]">Donor Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Save your default pickup address and phone number to pre-fill future donation pledges.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#DCE9F8] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={currentUser?.email || ''}
                disabled
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-phone" className="block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-city" className="block text-sm font-medium text-slate-700">
                City
              </label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="prof-addr" className="block text-sm font-medium text-slate-700">
                Default Pickup Address
              </label>
              <input
                id="prof-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prof-zip" className="block text-sm font-medium text-slate-700">
                Postal Code
              </label>
              <input
                id="prof-zip"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-lg bg-[#173D5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
