import { useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { MatchDonationModal } from '../../components/MatchDonationModal';
import { useApp } from '../../context/AppContext';
import { ShelterRequest, UrgencyLevel } from '../../types';
import { URGENCY_PRIORITY, formatDate } from '../../utils/formatters';

export function ShelterRequestsPage() {
  const { store } = useApp();
  const [search, setSearch] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | UrgencyLevel>('ALL');
  const [matchingRequest, setMatchingRequest] = useState<ShelterRequest | null>(null);

  const sorted = [...store.requests].sort((a, b) => {
    if (a.status === 'FULFILLED' && b.status !== 'FULFILLED') return 1;
    if (a.status !== 'FULFILLED' && b.status === 'FULFILLED') return -1;
    return URGENCY_PRIORITY[b.urgency] - URGENCY_PRIORITY[a.urgency];
  });

  const filtered = sorted.filter((r) => {
    const matchesUrgency = urgencyFilter === 'ALL' || r.urgency === urgencyFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.shelterName.toLowerCase().includes(q) ||
      r.itemType.toLowerCase().includes(q) ||
      r.city.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q);
    return matchesUrgency && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            Shelter Requests & Matching
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Emergency requests are prioritized at the top. Match compatible available donations to
            create volunteer delivery tasks.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shelter, item, or city..."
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
            title="No shelter requests found"
            description="No requests match your active search or urgency filter."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#DCE9F8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Shelter</th>
                    <th className="px-4 py-3">Item Needed</th>
                    <th className="px-4 py-3">Urgency</th>
                    <th className="px-4 py-3 text-right">Fulfillment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Match Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((req) => {
                    const remaining = req.quantityRequired - req.quantityMatched;
                    const compatibleCount = store.donations.filter(
                      (d) =>
                        d.status === 'AVAILABLE' &&
                        d.itemType === req.itemType &&
                        d.quantity <= remaining
                    ).length;

                    return (
                      <tr key={req.id} className="hover:bg-[#F7FAFF]">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-[#173D5B]">{req.shelterName}</p>
                          <p className="text-xs text-slate-500">
                            {req.city} · {formatDate(req.createdAt)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-800">
                            {req.quantityRequired} × {req.itemType}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                            {req.description}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={req.urgency} />
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                          <div>{req.quantityMatched}/{req.quantityRequired} matched</div>
                          <div className="text-emerald-700">{req.quantityDelivered} delivered</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={req.status} />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          {remaining > 0 ? (
                            <button
                              type="button"
                              onClick={() => setMatchingRequest(req)}
                              className="rounded-md bg-[#173D5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F4F75] whitespace-nowrap"
                            >
                              Match ({compatibleCount})
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">Fully Matched</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <MatchDonationModal
          mode="BY_REQUEST"
          request={matchingRequest}
          onClose={() => setMatchingRequest(null)}
        />
      </div>
    </DashboardLayout>
  );
}
