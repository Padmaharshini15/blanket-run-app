import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { UrgencyLevel } from '../../types';
import { formatDate } from '../../utils/formatters';

export function MyRequestsPage() {
  const { store, currentUser } = useApp();
  const [search, setSearch] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | UrgencyLevel>('ALL');

  const myRequests = store.requests.filter((r) => r.shelterId === currentUser?.id);

  const filtered = myRequests.filter((r) => {
    const matchesUrgency = urgencyFilter === 'ALL' || r.urgency === urgencyFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.itemType.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.shelterName.toLowerCase().includes(q);
    return matchesUrgency && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
              My Shelter Requests
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track fulfillment progress, matched donor pledges, and completed volunteer deliveries.
            </p>
          </div>
          <Link
            to="/shelter/create-request"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E58B65] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Create Request</span>
          </Link>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item type or description..."
              className="w-full rounded-lg border border-slate-200 bg-[#F7FAFF] py-2 pl-9 pr-3 text-sm text-[#102A43] focus:border-[#173D5B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAF2FB] p-1">
            {(['ALL', 'EMERGENCY', 'HIGH', 'MEDIUM', 'LOW'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setUrgencyFilter(level)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  urgencyFilter === level
                    ? 'bg-white text-[#173D5B] shadow-sm'
                    : 'text-slate-600 hover:text-[#173D5B]'
                }`}
              >
                {level === 'ALL' ? 'All Urgencies' : level}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No shelter requests match your filter"
            description="Adjust your filters or publish a new supply request."
            action={
              <Link
                to="/shelter/create-request"
                className="rounded-lg bg-[#173D5B] px-4 py-2 text-sm font-semibold text-white"
              >
                Create Request
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((req) => {
              const matchedDonations = store.donations.filter(
                (d) => d.matchedRequestId === req.id
              );
              const pctDelivered = Math.round(
                (req.quantityDelivered / Math.max(req.quantityRequired, 1)) * 100
              );
              return (
                <div
                  key={req.id}
                  className="rounded-xl border border-[#DCE9F8] bg-white p-6 space-y-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-lg font-bold text-[#173D5B]">
                          {req.quantityRequired} × {req.itemType}
                        </h2>
                        <StatusBadge status={req.urgency} />
                        <StatusBadge status={req.status} />
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600">{req.description}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Requested {formatDate(req.createdAt)} · {req.address}, {req.city}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="font-mono text-sm font-semibold text-[#173D5B] tabular-nums">
                        {req.quantityDelivered} / {req.quantityRequired} Delivered
                      </p>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {req.quantityMatched} Matched
                      </p>
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAF2FB]">
                    <div
                      style={{ width: `${Math.min(100, pctDelivered)}%` }}
                      className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    />
                  </div>

                  {matchedDonations.length > 0 && (
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-xs font-semibold text-slate-500">
                        Matched & Received Donations
                      </p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {matchedDonations.map((don) => (
                          <div
                            key={don.id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-[#F7FAFF] px-3.5 py-2.5 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[#173D5B]">
                                {don.quantity} × {don.itemType} from {don.donorName}
                              </p>
                              <p className="text-slate-500">
                                Volunteer: {don.volunteerName || 'Awaiting volunteer'}
                              </p>
                            </div>
                            <StatusBadge status={don.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
