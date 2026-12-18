import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { ItemCondition, ItemType } from '../../types';
import { validatePhone } from '../../utils/formatters';

export function AddDonationPage() {
  const { currentUser, createDonation } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [itemType, setItemType] = useState<ItemType>('Blanket');
  const [quantity, setQuantity] = useState('5');
  const [condition, setCondition] = useState<ItemCondition>('New');
  const [description, setDescription] = useState('');
  const [pickupAddress, setPickupAddress] = useState(currentUser?.address || '');
  const [city, setCity] = useState(currentUser?.city || 'Boston');
  const [postalCode, setPostalCode] = useState(currentUser?.postalCode || '');
  const [availablePickupDate, setAvailablePickupDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [contactNumber, setContactNumber] = useState(currentUser?.phone || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    const qtyNum = Number(quantity);
    if (!Number.isInteger(qtyNum) || qtyNum <= 0) {
      next.quantity = 'Quantity must be a positive whole number.';
    }
    if (description.trim().length < 5) {
      next.description = 'Please describe the items (e.g., sizes, material, packaging).';
    }
    if (pickupAddress.trim().length < 4) next.pickupAddress = 'Please enter a valid pickup street address.';
    if (city.trim().length < 2) next.city = 'City is required.';
    if (postalCode.trim().length < 3) next.postalCode = 'Postal code is required.';
    if (!availablePickupDate) next.availablePickupDate = 'Select an available pickup date.';
    if (!validatePhone(contactNumber)) next.contactNumber = 'Enter a valid contact phone number.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const donation = createDonation({
        itemType,
        quantity: Number(quantity),
        condition,
        description,
        pickupAddress,
        city,
        postalCode,
        availablePickupDate,
        contactNumber,
      });
      showToast(
        'Donation pledge created',
        `${donation.quantity} ${donation.itemType}(s) listed as Available for coordinator matching.`
      );
      navigate(`/donor/donations/${donation.id}`);
    } catch (err) {
      showToast('Unable to create donation', err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            Add Winter Donation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            List clean winter essentials for pickup. Coordinators match your pledge directly with
            shelters requesting those items.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-[#DCE9F8] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="don-type" className="block text-sm font-medium text-slate-700">
                Item Type *
              </label>
              <select
                id="don-type"
                value={itemType}
                onChange={(e) => setItemType(e.target.value as ItemType)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
              >
                <option value="Blanket">Blanket</option>
                <option value="Jacket">Jacket</option>
                <option value="Sweater">Sweater</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="don-qty" className="block text-sm font-medium text-slate-700">
                Quantity *
              </label>
              <input
                id="don-qty"
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#102A43] tabular-nums focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
              />
              {errors.quantity && <p className="mt-1 text-xs text-rose-600">{errors.quantity}</p>}
            </div>

            <div>
              <label htmlFor="don-condition" className="block text-sm font-medium text-slate-700">
                Condition *
              </label>
              <select
                id="don-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Gently Used">Gently Used</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="don-desc" className="block text-sm font-medium text-slate-700">
              Item Description *
            </label>
            <textarea
              id="don-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., 5 thick thermal wool blankets, freshly washed and sealed in a waterproof bag."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
            />
            {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-5">
            <h2 className="text-sm font-semibold text-[#173D5B]">Pickup Logistics</h2>

            <div>
              <label htmlFor="don-addr" className="block text-sm font-medium text-slate-700">
                Pickup Street Address *
              </label>
              <input
                id="don-addr"
                type="text"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="214 Beacon Street, Apt 3B"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
              />
              {errors.pickupAddress && (
                <p className="mt-1 text-xs text-rose-600">{errors.pickupAddress}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="don-city" className="block text-sm font-medium text-slate-700">
                  City *
                </label>
                <input
                  id="don-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Boston"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="don-zip" className="block text-sm font-medium text-slate-700">
                  Postal Code *
                </label>
                <input
                  id="don-zip"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="02116"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.postalCode && <p className="mt-1 text-xs text-rose-600">{errors.postalCode}</p>}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="don-date" className="block text-sm font-medium text-slate-700">
                  Available Pickup Date *
                </label>
                <input
                  id="don-date"
                  type="date"
                  value={availablePickupDate}
                  onChange={(e) => setAvailablePickupDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.availablePickupDate && (
                  <p className="mt-1 text-xs text-rose-600">{errors.availablePickupDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="don-phone" className="block text-sm font-medium text-slate-700">
                  Contact Number *
                </label>
                <input
                  id="don-phone"
                  type="tel"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="(617) 555-0142"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                />
                {errors.contactNumber && (
                  <p className="mt-1 text-xs text-rose-600">{errors.contactNumber}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => navigate('/donor')}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#E58B65] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors"
            >
              Submit Donation Pledge
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
