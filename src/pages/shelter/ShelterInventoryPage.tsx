import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { ItemType } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export function ShelterInventoryPage() {
  const { store, currentUser, adjustShelterInventory } = useApp();
  const { showToast } = useToast();

  const [itemType, setItemType] = useState<ItemType>('Blanket');
  const [quantity, setQuantity] = useState('1');
  const [mode, setMode] = useState<'ADD' | 'DISTRIBUTE'>('DISTRIBUTE');

  const myInventory = store.inventory.filter((inv) => inv.shelterId === currentUser?.id);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      showToast('Invalid quantity', 'Please enter a positive whole number.', 'error');
      return;
    }

    try {
      if (mode === 'DISTRIBUTE') {
        adjustShelterInventory(itemType, -qty, qty);
        showToast('Distribution logged', `Distributed ${qty} ${itemType}(s) to shelter guests.`);
      } else {
        adjustShelterInventory(itemType, qty, 0);
        showToast('Inventory updated', `Added ${qty} ${itemType}(s) to shelter stock.`);
      }
    } catch (err) {
      showToast('Adjustment blocked', err instanceof Error ? err.message : 'Error', 'error');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            Shelter Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inventory automatically increases when volunteers complete deliveries. Record outgoing
            distributions below to keep stock counts accurate.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {myInventory.length === 0 ? (
              <EmptyState
                title="No inventory logged yet"
                description="Completed volunteer deliveries or manual stock additions will appear here."
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#DCE9F8] bg-white">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                      <th className="px-6 py-3">Item Category</th>
                      <th className="px-4 py-3 text-right">Available</th>
                      <th className="px-4 py-3 text-right">Distributed</th>
                      <th className="px-6 py-3 text-right">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myInventory.map((row) => (
                      <tr key={row.id} className="hover:bg-[#F7FAFF]">
                        <td className="px-6 py-4 font-semibold text-[#173D5B]">{row.itemType}s</td>
                        <td className="px-4 py-4 text-right font-mono font-bold text-[#173D5B] tabular-nums">
                          {row.quantityAvailable}
                        </td>
                        <td className="px-4 py-4 text-right font-mono text-slate-600 tabular-nums">
                          {row.distributedCount}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-xs text-slate-500 tabular-nums">
                          {formatDateTime(row.lastUpdated)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleAdjust}
              className="rounded-xl border border-[#DCE9F8] bg-white p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-[#173D5B]">Update Stock or Distribution</h2>

              <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#EAF2FB] p-1">
                <button
                  type="button"
                  onClick={() => setMode('DISTRIBUTE')}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                    mode === 'DISTRIBUTE' ? 'bg-white text-[#173D5B] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <Minus className="h-3.5 w-3.5" />
                  <span>Record Distribution</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('ADD')}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                    mode === 'ADD' ? 'bg-white text-[#173D5B] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Walk-In Stock</span>
                </button>
              </div>

              <div>
                <label htmlFor="inv-type" className="block text-sm font-medium text-slate-700">
                  Item Category
                </label>
                <select
                  id="inv-type"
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
                <label htmlFor="inv-qty" className="block text-sm font-medium text-slate-700">
                  Quantity
                </label>
                <input
                  id="inv-qty"
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-[#102A43] tabular-nums focus:border-[#173D5B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#173D5B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
              >
                {mode === 'DISTRIBUTE' ? 'Confirm Distribution' : 'Add to Inventory'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
