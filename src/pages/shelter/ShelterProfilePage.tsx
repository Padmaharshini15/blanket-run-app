import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { validatePhone } from '../../utils/formatters';

export function ShelterProfilePage() {
  const { currentUser, updateProfile } = useApp();
  const { showToast } = useToast();

  const [organizationName, setOrganizationName] = useState(currentUser?.organizationName || '');
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [postalCode, setPostalCode] = useState(currentUser?.postalCode || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (organizationName.trim().length < 2 || name.trim().length < 2) {
      showToast('Missing details', 'Shelter name and contact person are required.', 'error');
      return;
    }
    if (!validatePhone(phone)) {
      showToast('Invalid phone', 'Please enter a valid phone number.', 'error');
      return;
    }
    updateProfile({
      organizationName: organizationName.trim(),
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
    });
    showToast('Shelter profile updated', 'Your organization details have been saved.');
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#173D5B]">Shelter / NGO Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Maintain accurate intake location and coordinator contact information for volunteer deliveries.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#DCE9F8] bg-white p-6 sm:p-8 space-y-5"
        >
          <div>
            <label htmlFor="sp-org" className="block text-sm font-medium text-slate-700">
              Shelter / NGO Name
            </label>
            <input
              id="sp-org"
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="sp-name" className="block text-sm font-medium text-slate-700">
                Primary Contact Person
              </label>
              <input
                id="sp-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="sp-phone" className="block text-sm font-medium text-slate-700">
                Intake Phone
              </label>
              <input
                id="sp-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label htmlFor="sp-addr" className="block text-sm font-medium text-slate-700">
                Delivery Street Address
              </label>
              <input
                id="sp-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sp-city" className="block text-sm font-medium text-slate-700">
                City
              </label>
              <input
                id="sp-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="sp-zip" className="block text-sm font-medium text-slate-700">
                Postal Code
              </label>
              <input
                id="sp-zip"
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
              Save Shelter Profile
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
