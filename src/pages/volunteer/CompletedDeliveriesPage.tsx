import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils/formatters';

export function CompletedDeliveriesPage() {
  const { store, currentUser } = useApp();
  const completed = store.tasks.filter(
    (t) => t.volunteerId === currentUser?.id && t.status === 'DELIVERED'
  );
  const totalItems = completed.reduce((sum, t) => sum + t.quantity, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
              Completed Deliveries
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Verified winter essential deliveries you have completed for local shelters.
            </p>
          </div>
          <p className="font-mono text-sm font-semibold text-[#173D5B] tabular-nums">
            {completed.length} routes · {totalItems} items delivered
          </p>
        </div>

        {completed.length === 0 ? (
          <EmptyState
            title="No completed deliveries yet"
            description="Completed routes will appear here once you mark an active pickup as Delivered."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#DCE9F8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Items</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3">Donor Pickup</th>
                    <th className="px-4 py-3">Delivered Shelter</th>
                    <th className="px-4 py-3">Delivered At</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completed.map((task) => (
                    <tr key={task.id} className="hover:bg-[#F7FAFF]">
                      <td className="px-6 py-3.5 font-semibold text-[#173D5B]">{task.itemType}</td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#173D5B] tabular-nums">
                        {task.quantity}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {task.donorName} ({task.pickupCity})
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {task.shelterName} ({task.deliveryCity})
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                        {formatDateTime(task.deliveredAt)}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status="DELIVERED" />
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
