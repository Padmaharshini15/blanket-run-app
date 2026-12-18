import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { ItemType, UrgencyLevel } from '../../types';
import { validatePhone } from '../../utils/formatters';

export function CreateRequestPage() {
  const { currentUser, createShelterRequest } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [itemType, setItemType] = useState<ItemType>('Blanket');
  const [quantityRequired, setQuantityRequired] = useState('5');
  const [urgency, setUrgency] = useState<UrgencyLevel>('HIGH');
  const [shelterName, setShelterName] = useState(
    currentUser?.organizationName || currentUser?.name || ''
  );
  const [address, setAddress] = useState(currentUser?.address || '440 Harrison Ave');
  const [city, setCity] = useState(currentUser?.city || 'Boston');
  const [postalCode, setPostalCode] = useState(currentUser?.postalCode || '02118');
  const [contactPerson, setContactPerson] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    const qty = Number(quantityRequired);
    if (!Number.isInteger(qty) || qty <= 0) {
      next.quantityRequired = 'Quantity required must be a positive whole number.';
    }
    if (shelterName.trim().length < 2) next.shelterName = 'Shelter name is required.';
    if (address.trim().length < 4) next.address = 'Delivery street address is required.';
    if (city.trim().length < 2) next.city = 'City is required.';
    if (postalCode.trim().length < 3) next.postalCode = 'Postal code is required.';
    if (contactPerson.trim().length < 2) next.contactPerson = 'Contact person is required.';
    if (!validatePhone(phone)) next.phone = 'Enter a valid phone number.';
    if (description.trim().length < 5) next.description = 'Please describe the shelter need.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const req = createShelterRequest({
        itemType,
        quantityRequired: Number(quantityRequired),
        urgency,
        shelterName,
        address,
        city,
        postalCode,
        contactPerson,
        phone,
        description,
      });
      showToast(
        'Shelter request published',
        `${req.quantityRequired} ${req.itemType}(s) flagged as ${req.urgency}.`
      );
      navigate('/shelter/requests');
    } catch (err) {
      showToast('Could not create request', err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            Create Shelter Supply Request
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Specify exact winter essentials and urgency level so coordinators can match donations quickly.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-[#DCE9F8] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="req-type" className="block text-sm font-medium text-slate-700">
                Item Type *
              </label>
              <select
                id="req-type"
                value={itemType}
                onChange={(e) => setItemType(e.target.value as ItemType)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              >
                <option value="Blanket">Blanket</option>
                <option value="Jacket">Jacket</option>
                <option value="Sweater">Sweater</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="req-qty" className="block text-sm font-medium text-slate-700">
                Quantity Required *
              </label>
              <input
                id="req-qty"
                type="number"
                min={1}
                step={1}
                value={quantityRequired}
                onChange={(e) => setQuantityRequired(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-[#102A43] tabular-nums focus:border-[#173D5B] focus:outline-none"
              />
              {errors.quantityRequired && (
                <p className="mt-1 text-xs text-rose-600">{errors.quantityRequired}</p>
              )}
            </div>

            <div>
              <label htmlFor="req-urgency" className="block text-sm font-medium text-slate-700">
                Urgency Level *
              </label>
              <select
                id="req-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="EMERGENCY">EMERGENCY</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="req-desc" className="block text-sm font-medium text-slate-700">
              Need Description *
            </label>
            <textarea
              id="req-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Urgent overnight cots need thermal blankets before Friday cold snap."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
            />
            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-5">
            <h2 className="text-sm font-semibold text-[#173D5B]">Shelter Delivery Contact</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="req-shelter" className="block text-sm font-medium text-slate-700">
                  Shelter / NGO Name *
                </label>
                <input
                  id="req-shelter"
                  type="text"
                  value={shelterName}
                  onChange={(e) => setShelterName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
                />
                {errors.shelterName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.shelterName}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-person" className="block text-sm font-medium text-slate-700">
                  Contact Person *
                </label>
                <input
                  id="req-person"
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
                />
                {errors.contactPerson && (
                  <p className="mt-1 text-xs text-rose-600">{errors.contactPerson}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="req-addr" className="block text-sm font-medium text-slate-700">
                Delivery Street Address *
              </label>
              <input
                id="req-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
              />
              {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor="req-city" className="block text-sm font-medium text-slate-700">
                  City *
                </label>
                <input
                  id="req-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
                />
                {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="req-zip" className="block text-sm font-medium text-slate-700">
                  Postal Code *
                </label>
                <input
                  id="req-zip"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
                />
                {errors.postalCode && (
                  <p className="mt-1 text-xs text-rose-600">{errors.postalCode}</p>
                )}
              </div>

              <div>
                <label htmlFor="req-phone" className="block text-sm font-medium text-slate-700">
                  Phone *
                </label>
                <input
                  id="req-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => navigate('/shelter')}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#E58B65] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors"
            >
              Publish Shelter Request
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
