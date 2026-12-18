import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Gift, Package, Plus } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../utils/formatters';

export function DonorDashboard() {
  const { store, currentUser } = useApp();
  const myDonations = store.donations.filter((d) => d.donorId === currentUser?.id);

  const totalDonations = myDonations.length;
  const itemsDonated = myDonations.reduce((sum, d) => sum + d.quantity, 0);
  const pendingPickups = myDonations.filter(
    (d) => d.status === 'AVAILABLE' || d.status === 'ASSIGNED'
  ).length;
  const successfulDeliveries = myDonations.filter((d) => d.status === 'DELIVERED').length;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B] sm:text-3xl">
              Welcome back, {currentUser?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track your winter essential pledges from pickup scheduling through verified shelter delivery.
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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Donations"
            value={totalDonations}
            detail="Pledges submitted"
            icon={<Gift className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Items Donated"
            value={itemsDonated}
            detail="Total winter garments & blankets"
            icon={<Package className="h-5 w-5" />}
            accent="warm"
          />
          <StatCard
            label="Pending Pickups"
            value={pendingPickups}
            detail="Available or awaiting volunteer pickup"
            icon={<Clock className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Successful Deliveries"
            value={successfulDeliveries}
            detail="Confirmed received by shelters"
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
          />
        </div>

        <div className="rounded-xl border border-[#DCE9F8] bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-[#173D5B]">Recent Donations</h2>
            <Link
              to="/donor/donations"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#173D5B] hover:text-[#D17149]"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {myDonations.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No donations pledged yet"
                description="Create your first winter essentials donation so coordinators can match it to a shelter in need."
                action={
                  <Link
                    to="/donor/add"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#173D5B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1F4F75]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add First Donation</span>
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">Item</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3">Pickup Date</th>
                    <th className="px-4 py-3">Matched Shelter</th>
                    <th className="px-4 py-3">Volunteer</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myDonations.slice(0, 6).map((donation) => (
                    <tr key={donation.id} className="hover:bg-[#F7FAFF] transition-colors">
                      <td className="px-6 py-3.5">
                        <p className="font-medium text-[#173D5B]">{donation.itemType}</p>
                        <p className="text-xs text-slate-500">{donation.condition}</p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-medium text-[#173D5B] tabular-nums">
                        {donation.quantity}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                        {formatDate(donation.availablePickupDate)}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {donation.matchedShelterName || 'Awaiting match'}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {donation.volunteerName || 'Unassigned'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={donation.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to={`/donor/donations/${donation.id}`}
                          className="text-xs font-semibold text-[#173D5B] hover:text-[#D17149]"
                        >
                          Track
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
