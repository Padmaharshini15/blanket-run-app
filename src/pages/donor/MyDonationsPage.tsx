import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { DonationStatus } from '../../types';
import { formatDate } from '../../utils/formatters';

export function MyDonationsPage() {
  const { store, currentUser } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DonationStatus>('ALL');

  const myDonations = store.donations.filter((d) => d.donorId === currentUser?.id);

  const filtered = myDonations.filter((d) => {
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      d.itemType.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      (d.matchedShelterName || '').toLowerCase().includes(q) ||
      d.city.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
              My Donations
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Filter your donation history and inspect pickup assignments or delivery confirmation.
            </p>
          </div>
          <Link
            to="/donor/add"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E58B65] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Donation</span>
          </Link>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items, shelter, city..."
              className="w-full rounded-lg border border-slate-200 bg-[#F7FAFF] py-2 pl-9 pr-3 text-sm text-[#102A43] focus:border-[#173D5B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAF2FB] p-1">
            {(['ALL', 'AVAILABLE', 'ASSIGNED', 'PICKED_UP', 'DELIVERED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-white text-[#173D5B] shadow-sm'
                    : 'text-slate-600 hover:text-[#173D5B]'
                }`}
              >
                {status === 'ALL'
                  ? 'All'
                  : status === 'PICKED_UP'
                  ? 'Picked Up'
                  : status.charAt(0) + status.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching donations"
            description="Adjust your search filter or create a new winter essentials donation pledge."
            action={
              <Link
                to="/donor/add"
                className="inline-flex items-center gap-2 rounded-lg bg-[#173D5B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1F4F75]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Donation</span>
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#DCE9F8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Item & Condition</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3">Pickup Location</th>
                    <th className="px-4 py-3">Pickup Date</th>
                    <th className="px-4 py-3">Matched Shelter</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((don) => (
                    <tr key={don.id} className="hover:bg-[#F7FAFF] transition-colors">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#173D5B]">{don.itemType}</p>
                        <p className="text-xs text-slate-500">{don.condition}</p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#173D5B] tabular-nums">
                        {don.quantity}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-slate-700">{don.city}</p>
                        <p className="font-mono text-xs text-slate-500">{don.postalCode}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                        {formatDate(don.availablePickupDate)}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {don.matchedShelterName || 'Pending coordinator match'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={don.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to={`/donor/donations/${don.id}`}
                          className="rounded-md border border-[#DCE9F8] px-3 py-1.5 text-xs font-semibold text-[#173D5B] hover:bg-[#EAF2FB] transition-colors whitespace-nowrap"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
