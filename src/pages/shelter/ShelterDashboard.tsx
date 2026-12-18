import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Boxes, CheckCircle2, ClipboardList, Clock, Plus } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { URGENCY_PRIORITY, formatDate } from '../../utils/formatters';

export function ShelterDashboard() {
  const { store, currentUser } = useApp();

  const myRequests = store.requests
    .filter((r) => r.shelterId === currentUser?.id)
    .sort((a, b) => URGENCY_PRIORITY[b.urgency] - URGENCY_PRIORITY[a.urgency]);

  const myInventory = store.inventory.filter((inv) => inv.shelterId === currentUser?.id);
  const incomingDonations = store.donations.filter(
    (d) => d.matchedShelterId === currentUser?.id && d.status !== 'DELIVERED'
  );

  const totalRequests = myRequests.length;
  const pendingRequests = myRequests.filter((r) => r.status !== 'FULFILLED').length;
  const fulfilledRequests = myRequests.filter((r) => r.status === 'FULFILLED').length;
  const availableInventory = myInventory.reduce((sum, i) => sum + i.quantityAvailable, 0);
  const urgentRequirements = myRequests.filter(
    (r) => (r.urgency === 'EMERGENCY' || r.urgency === 'HIGH') && r.status !== 'FULFILLED'
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B] sm:text-3xl">
              {currentUser?.organizationName || currentUser?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor urgent winter supply needs, incoming volunteer deliveries, and shelter stock.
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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total Requests"
            value={totalRequests}
            icon={<ClipboardList className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Pending Requests"
            value={pendingRequests}
            icon={<Clock className="h-5 w-5" />}
            accent="warm"
          />
          <StatCard
            label="Fulfilled Requests"
            value={fulfilledRequests}
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="Available Inventory"
            value={availableInventory}
            detail="Ready for guest distribution"
            icon={<Boxes className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Urgent Requirements"
            value={urgentRequirements.length}
            detail="Emergency & High priority"
            icon={<AlertTriangle className="h-5 w-5" />}
            accent="rose"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Urgent Requirements */}
          <div className="rounded-xl border border-[#DCE9F8] bg-white lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-[#173D5B]">Urgent & Active Requirements</h2>
              <Link
                to="/shelter/requests"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#173D5B] hover:text-[#D17149]"
              >
                <span>All Requests</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {myRequests.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No active requests"
                  description="Create a winter supply request so coordinators can match incoming community donations."
                  action={
                    <Link
                      to="/shelter/create-request"
                      className="rounded-lg bg-[#173D5B] px-4 py-2 text-sm font-semibold text-white"
                    >
                      Create First Request
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {myRequests.slice(0, 5).map((req) => (
                  <div key={req.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-[#173D5B]">
                          {req.quantityRequired} × {req.itemType}
                        </p>
                        <StatusBadge status={req.urgency} />
                        <StatusBadge status={req.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-1">{req.description}</p>
                      <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                        Matched: {req.quantityMatched}/{req.quantityRequired} · Delivered: {req.quantityDelivered}/{req.quantityRequired}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Incoming Matched Donations */}
          <div className="rounded-xl border border-[#DCE9F8] bg-white lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-[#173D5B]">Incoming Matched Donations</h2>
              <Link
                to="/shelter/inventory"
                className="text-xs font-semibold text-[#173D5B] hover:text-[#D17149]"
              >
                Inventory
              </Link>
            </div>
            {incomingDonations.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                No donations currently in transit to your shelter.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {incomingDonations.map((don) => (
                  <div key={don.id} className="px-6 py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#173D5B]">
                        {don.quantity} × {don.itemType}
                      </p>
                      <StatusBadge status={don.status} />
                    </div>
                    <p className="text-xs text-slate-600">
                      Donor: {don.donorName} · Volunteer: {don.volunteerName || 'Awaiting volunteer'}
                    </p>
                    <p className="font-mono text-xs text-slate-500 tabular-nums">
                      Target pickup: {formatDate(don.availablePickupDate)}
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
