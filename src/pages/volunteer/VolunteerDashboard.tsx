import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList, MapPin, Package, Truck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { URGENCY_PRIORITY } from '../../utils/formatters';

export function VolunteerDashboard() {
  const { store, currentUser } = useApp();

  const openTasks = store.tasks
    .filter((t) => t.status === 'OPEN')
    .sort((a, b) => URGENCY_PRIORITY[b.urgency] - URGENCY_PRIORITY[a.urgency]);

  const myActiveTasks = store.tasks.filter(
    (t) =>
      t.volunteerId === currentUser?.id &&
      (t.status === 'ASSIGNED' || t.status === 'PICKED_UP')
  );

  const myCompleted = store.tasks.filter(
    (t) => t.volunteerId === currentUser?.id && t.status === 'DELIVERED'
  );

  const totalItemsDelivered = myCompleted.reduce((sum, t) => sum + t.quantity, 0);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B] sm:text-3xl">
              Volunteer Dispatch · {currentUser?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Claim open pickup routes, update transit milestones, and deliver winter warmth safely.
            </p>
          </div>
          <Link
            to="/volunteer/available"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E58B65] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Browse Available Tasks</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Available Open Tasks"
            value={openTasks.length}
            detail="Ready to claim now"
            icon={<ClipboardList className="h-5 w-5" />}
            accent="warm"
          />
          <StatCard
            label="My Active Routes"
            value={myActiveTasks.length}
            detail="Assigned or in transit"
            icon={<Truck className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Completed Deliveries"
            value={myCompleted.length}
            detail="Verified drop-offs"
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="Items Delivered"
            value={totalItemsDelivered}
            detail="Winter garments & blankets delivered"
            icon={<Package className="h-5 w-5" />}
            accent="navy"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Active Tasks Preview */}
          <div className="rounded-xl border border-[#DCE9F8] bg-white lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-[#173D5B]">My Active Deliveries</h2>
              <Link
                to="/volunteer/my-tasks"
                className="text-xs font-semibold text-[#173D5B] hover:text-[#D17149]"
              >
                Manage Active Tasks
              </Link>
            </div>
            {myActiveTasks.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No active pickup routes"
                  description="Browse open tasks to claim a pickup from a donor near you."
                  action={
                    <Link
                      to="/volunteer/available"
                      className="rounded-lg bg-[#173D5B] px-4 py-2 text-sm font-semibold text-white"
                    >
                      View Available Tasks
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {myActiveTasks.map((task) => (
                  <div key={task.id} className="p-6 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-[#173D5B]">
                        {task.quantity} × {task.itemType} → {task.shelterName}
                      </p>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#E58B65]" />
                      <span>
                        Pickup: {task.pickupAddress}, {task.pickupCity} · Deliver: {task.deliveryAddress}, {task.deliveryCity}
                      </span>
                    </p>
                    <div className="pt-2">
                      <Link
                        to="/volunteer/my-tasks"
                        className="text-xs font-semibold text-[#173D5B] underline decoration-[#E58B65] underline-offset-4"
                      >
                        Update Pickup / Delivery Status
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Open Tasks Preview */}
          <div className="rounded-xl border border-[#DCE9F8] bg-white lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-[#173D5B]">Open Routes Queue</h2>
              <Link
                to="/volunteer/available"
                className="text-xs font-semibold text-[#173D5B] hover:text-[#D17149]"
              >
                See All ({openTasks.length})
              </Link>
            </div>
            {openTasks.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                All matched donations are currently claimed by volunteers.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {openTasks.slice(0, 4).map((task) => (
                  <div key={task.id} className="px-6 py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#173D5B]">
                        {task.quantity} × {task.itemType}
                      </p>
                      <StatusBadge status={task.urgency} />
                    </div>
                    <p className="text-xs text-slate-600">
                      {task.pickupCity} → {task.shelterName} ({task.deliveryCity})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
