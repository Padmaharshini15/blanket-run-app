import { useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { MatchDonationModal } from '../../components/MatchDonationModal';
import { useApp } from '../../context/AppContext';
import { Donation, DonationStatus } from '../../types';
import { formatDate } from '../../utils/formatters';

export function DonationManagementPage() {
  const { store } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DonationStatus>('ALL');
  const [matchingDonation, setMatchingDonation] = useState<Donation | null>(null);
  const [inspectingDonation, setInspectingDonation] = useState<Donation | null>(null);

  const filtered = store.donations.filter((d) => {
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      d.donorName.toLowerCase().includes(q) ||
      d.itemType.toLowerCase().includes(q) ||
      d.city.toLowerCase().includes(q) ||
      (d.matchedShelterName || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            Donation Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor all donor pledges across cities and assign Available donations to open shelter requests.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search donor, item, city, shelter..."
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
            title="No donations match your filters"
            description="Try adjusting your search or status filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#DCE9F8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Donor</th>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Matched Shelter</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((don) => (
                    <tr key={don.id} className="hover:bg-[#F7FAFF]">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#173D5B]">{don.donorName}</p>
                        <p className="font-mono text-xs text-slate-500">
                          Pickup: {formatDate(don.availablePickupDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{don.itemType}</p>
                        <p className="text-xs text-slate-500">{don.condition}</p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#173D5B] tabular-nums">
                        {don.quantity}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{don.city}</td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {don.matchedShelterName || 'Unmatched'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={don.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectingDonation(don)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Details</span>
                          </button>
                          {don.status === 'AVAILABLE' && (
                            <button
                              type="button"
                              onClick={() => setMatchingDonation(don)}
                              className="rounded-md bg-[#E58B65] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#D17149] whitespace-nowrap"
                            >
                              Match Request
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <MatchDonationModal
          mode="BY_DONATION"
          donation={matchingDonation}
          onClose={() => setMatchingDonation(null)}
        />

        {/* Donation Detail Inspector Modal */}
        {inspectingDonation && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2639]/50 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-lg rounded-2xl border border-[#DCE9F8] bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#173D5B]">
                    {inspectingDonation.quantity} × {inspectingDonation.itemType}
                  </h2>
                  <p className="font-mono text-xs text-slate-500">ID: {inspectingDonation.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectingDonation(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <StatusBadge status={inspectingDonation.status} />
              <p className="text-sm text-slate-600">{inspectingDonation.description}</p>
              <div className="rounded-xl bg-[#F7FAFF] p-4 text-xs space-y-1.5 text-slate-700">
                <p>
                  <span className="font-semibold">Donor:</span> {inspectingDonation.donorName} ({inspectingDonation.contactNumber})
                </p>
                <p>
                  <span className="font-semibold">Pickup:</span> {inspectingDonation.pickupAddress},{' '}
                  {inspectingDonation.city} {inspectingDonation.postalCode}
                </p>
                <p>
                  <span className="font-semibold">Matched Shelter:</span>{' '}
                  {inspectingDonation.matchedShelterName || 'None yet'}
                </p>
                <p>
                  <span className="font-semibold">Assigned Volunteer:</span>{' '}
                  {inspectingDonation.volunteerName || 'Unassigned'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
