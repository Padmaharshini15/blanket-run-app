import { useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { TaskStatus } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export function TaskManagementPage() {
  const { store } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');

  const filtered = store.tasks.filter((t) => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.donorName.toLowerCase().includes(q) ||
      t.shelterName.toLowerCase().includes(q) ||
      (t.volunteerName || '').toLowerCase().includes(q) ||
      t.itemType.toLowerCase().includes(q) ||
      t.pickupCity.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            Volunteer Task Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track every pickup-to-delivery route across open, assigned, in-transit, and delivered stages.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search donor, shelter, volunteer, city..."
              className="w-full rounded-lg border border-slate-200 bg-[#F7FAFF] py-2 pl-9 pr-3 text-sm text-[#102A43] focus:border-[#173D5B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAF2FB] p-1">
            {(['ALL', 'OPEN', 'ASSIGNED', 'PICKED_UP', 'DELIVERED'] as const).map((status) => (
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
            title="No tasks match your filter"
            description="Matched donations appear here as volunteer tasks."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#DCE9F8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Item & Qty</th>
                    <th className="px-4 py-3">Route (Pickup → Delivery)</th>
                    <th className="px-4 py-3">Volunteer</th>
                    <th className="px-4 py-3">Urgency</th>
                    <th className="px-4 py-3">Timeline</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((task) => (
                    <tr key={task.id} className="hover:bg-[#F7FAFF]">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#173D5B]">
                          {task.quantity} × {task.itemType}
                        </p>
                        <p className="font-mono text-xs text-slate-500">{task.id}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        <p className="font-medium text-[#173D5B]">
                          {task.donorName} ({task.pickupCity}) → {task.shelterName} ({task.deliveryCity})
                        </p>
                        <p className="text-slate-500">
                          {task.pickupAddress} → {task.deliveryAddress}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {task.volunteerName || 'Unclaimed (Open)'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={task.urgency} />
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                        {task.deliveredAt
                          ? `Delivered ${formatDateTime(task.deliveredAt)}`
                          : task.pickedUpAt
                          ? `Picked up ${formatDateTime(task.pickedUpAt)}`
                          : task.assignedAt
                          ? `Claimed ${formatDateTime(task.assignedAt)}`
                          : `Posted ${formatDateTime(task.createdAt)}`}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={task.status} />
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
