import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, Phone, Truck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

export function MyTasksPage() {
  const { store, currentUser, markTaskPickedUp, markTaskDelivered } = useApp();
  const { showToast } = useToast();

  const [pendingAction, setPendingAction] = useState<{
    taskId: string;
    type: 'PICKUP' | 'DELIVER';
  } | null>(null);

  const activeTasks = store.tasks.filter(
    (t) =>
      t.volunteerId === currentUser?.id &&
      (t.status === 'ASSIGNED' || t.status === 'PICKED_UP')
  );

  const selectedTask = activeTasks.find((t) => t.id === pendingAction?.taskId);

  const handleConfirm = () => {
    if (!pendingAction) return;
    try {
      if (pendingAction.type === 'PICKUP') {
        markTaskPickedUp(pendingAction.taskId);
        showToast('Marked as Picked Up', 'Donation is now in transit to the shelter.');
      } else {
        markTaskDelivered(pendingAction.taskId);
        showToast(
          'Delivery Confirmed',
          'Shelter inventory and request fulfillment updated automatically.'
        );
      }
    } catch (err) {
      showToast('Status update failed', err instanceof Error ? err.message : 'Error', 'error');
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
              My Active Tasks
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Confirm pickup when items are loaded and confirm delivery once handed to shelter staff.
            </p>
          </div>
          <Link
            to="/volunteer/available"
            className="rounded-lg border border-[#DCE9F8] bg-white px-4 py-2 text-sm font-semibold text-[#173D5B] hover:bg-[#EAF2FB] whitespace-nowrap shrink-0"
          >
            Browse Open Tasks
          </Link>
        </div>

        {activeTasks.length === 0 ? (
          <EmptyState
            title="You have no active tasks"
            description="Claim an available route from the Available Tasks board to begin a delivery."
            action={
              <Link
                to="/volunteer/available"
                className="rounded-lg bg-[#173D5B] px-4 py-2 text-sm font-semibold text-white"
              >
                Find Open Tasks
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {activeTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-[#DCE9F8] bg-white p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-lg font-bold text-[#173D5B]">
                        {task.quantity} × {task.itemType}
                      </h2>
                      <StatusBadge status={task.status} />
                      <StatusBadge status={task.urgency} />
                    </div>
                    <p className="mt-1 font-mono text-xs text-slate-500">
                      Claimed {formatDateTime(task.assignedAt)}
                      {task.pickedUpAt ? ` · Picked up ${formatDateTime(task.pickedUpAt)}` : ''}
                    </p>
                  </div>

                  <div>
                    {task.status === 'ASSIGNED' && (
                      <button
                        type="button"
                        onClick={() => setPendingAction({ taskId: task.id, type: 'PICKUP' })}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#E58B65] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap"
                      >
                        <Truck className="h-4 w-4" />
                        <span>Mark as Picked Up</span>
                      </button>
                    )}
                    {task.status === 'PICKED_UP' && (
                      <button
                        type="button"
                        onClick={() => setPendingAction({ taskId: task.id, type: 'DELIVER' })}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Mark as Delivered</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-[#F7FAFF] p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500">Step 1 · Pickup from Donor</p>
                    <p className="text-sm font-semibold text-[#173D5B]">{task.donorName}</p>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#E58B65]" />
                      <span>
                        {task.pickupAddress}, {task.pickupCity} {task.pickupPostalCode}
                      </span>
                    </p>
                    <p className="text-xs font-mono text-slate-600 flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{task.donorPhone}</span>
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F7FAFF] p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500">Step 2 · Deliver to Shelter</p>
                    <p className="text-sm font-semibold text-[#173D5B]">{task.shelterName}</p>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#173D5B]" />
                      <span>
                        {task.deliveryAddress}, {task.deliveryCity} {task.deliveryPostalCode}
                      </span>
                    </p>
                    <p className="text-xs font-mono text-slate-600 flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {task.shelterContactPerson} · {task.shelterPhone}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={Boolean(pendingAction)}
          title={
            pendingAction?.type === 'PICKUP'
              ? 'Confirm pickup from donor?'
              : 'Confirm delivery to shelter?'
          }
          description={
            selectedTask
              ? pendingAction?.type === 'PICKUP'
                ? `Mark ${selectedTask.quantity} ${selectedTask.itemType}(s) from ${selectedTask.donorName} as Picked Up.`
                : `Confirm ${selectedTask.quantity} ${selectedTask.itemType}(s) have been handed over to ${selectedTask.shelterName}. This will immediately update shelter inventory and donor tracking.`
              : ''
          }
          confirmLabel={pendingAction?.type === 'PICKUP' ? 'Mark Picked Up' : 'Confirm Delivery'}
          onConfirm={handleConfirm}
          onCancel={() => setPendingAction(null)}
        />
      </div>
    </DashboardLayout>
  );
}
