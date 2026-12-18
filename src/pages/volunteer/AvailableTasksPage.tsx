import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Truck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { URGENCY_PRIORITY, formatDateTime } from '../../utils/formatters';

export function AvailableTasksPage() {
  const { store, claimTask } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [confirmTaskId, setConfirmTaskId] = useState<string | null>(null);

  const openTasks = store.tasks
    .filter((t) => t.status === 'OPEN' && !t.volunteerId)
    .sort((a, b) => URGENCY_PRIORITY[b.urgency] - URGENCY_PRIORITY[a.urgency]);

  const filtered = openTasks.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.itemType.toLowerCase().includes(q) ||
      t.pickupCity.toLowerCase().includes(q) ||
      t.deliveryCity.toLowerCase().includes(q) ||
      t.shelterName.toLowerCase().includes(q)
    );
  });

  const handleConfirmClaim = () => {
    if (!confirmTaskId) return;
    try {
      claimTask(confirmTaskId);
      showToast('Task claimed', 'Route added to My Active Tasks. Safe driving!');
      setConfirmTaskId(null);
      navigate('/volunteer/my-tasks');
    } catch (err) {
      showToast('Unable to claim task', err instanceof Error ? err.message : 'Error', 'error');
      setConfirmTaskId(null);
    }
  };

  const selectedTask = openTasks.find((t) => t.id === confirmTaskId);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            Available Pickup & Delivery Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Claim a matched winter donation route below. Once claimed, the task is locked exclusively
            to your account to prevent duplicate pickups.
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE9F8] bg-white p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by city, shelter, or item..."
              className="w-full rounded-lg border border-slate-200 bg-[#F7FAFF] py-2 pl-9 pr-3 text-sm text-[#102A43] focus:border-[#173D5B] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No open tasks right now"
            description="New volunteer routes appear automatically as soon as coordinators match donor pledges to shelter requests."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((task) => (
              <div
                key={task.id}
                className="flex flex-col justify-between rounded-xl border border-[#DCE9F8] bg-white p-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#173D5B]">
                        {task.quantity} × {task.itemType}
                      </h2>
                      <p className="font-mono text-xs text-slate-500">
                        Task {task.id} · Posted {formatDateTime(task.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={task.urgency} />
                  </div>

                  <div className="space-y-3 rounded-xl bg-[#F7FAFF] p-4 text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E58B65]" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Pickup From Donor</p>
                        <p className="font-medium text-[#173D5B]">{task.donorName}</p>
                        <p className="text-xs text-slate-600">
                          {task.pickupAddress}, {task.pickupCity} {task.pickupPostalCode}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#DCE9F8] pt-3 flex items-start gap-2.5">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#173D5B]" />
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Deliver To Shelter</p>
                        <p className="font-medium text-[#173D5B]">{task.shelterName}</p>
                        <p className="text-xs text-slate-600">
                          {task.deliveryAddress}, {task.deliveryCity} {task.deliveryPostalCode}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">Status: Open for 1 volunteer</span>
                  <button
                    type="button"
                    onClick={() => setConfirmTaskId(task.id)}
                    className="rounded-lg bg-[#E58B65] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap shrink-0"
                  >
                    Claim Task
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={Boolean(confirmTaskId)}
          title="Claim this pickup & delivery task?"
          description={
            selectedTask
              ? `You will be assigned to pick up ${selectedTask.quantity} ${selectedTask.itemType}(s) from ${selectedTask.pickupAddress} (${selectedTask.pickupCity}) and deliver to ${selectedTask.shelterName}.`
              : ''
          }
          confirmLabel="Claim Route"
          onConfirm={handleConfirmClaim}
          onCancel={() => setConfirmTaskId(null)}
        />
      </div>
    </DashboardLayout>
  );
}
