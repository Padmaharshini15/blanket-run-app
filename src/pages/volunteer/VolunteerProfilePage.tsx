import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { validatePhone } from '../../utils/formatters';

export function VolunteerProfilePage() {
  const { currentUser, updateProfile } = useApp();
  const { showToast } = useToast();

  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [vehicleInfo, setVehicleInfo] = useState(currentUser?.vehicleInfo || '');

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
      vehicleInfo: vehicleInfo.trim(),
    });
    showToast('Profile saved', 'Your volunteer profile has been updated.');
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#173D5B]">Volunteer Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Update your dispatch city, contact number, and cargo vehicle details.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#DCE9F8] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="vp-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="vp-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="vp-email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="vp-email"
                type="email"
                value={currentUser?.email || ''}
                disabled
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="vp-phone" className="block text-sm font-medium text-slate-700">
                Mobile Phone
              </label>
              <input
                id="vp-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="vp-city" className="block text-sm font-medium text-slate-700">
                Operating City
              </label>
              <input
                id="vp-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="vp-vehicle" className="block text-sm font-medium text-slate-700">
              Vehicle / Cargo Capacity
            </label>
            <input
              id="vp-vehicle"
              type="text"
              value={vehicleInfo}
              onChange={(e) => setVehicleInfo(e.target.value)}
              placeholder="e.g., Hatchback SUV — up to 4 large bins"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
            />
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
