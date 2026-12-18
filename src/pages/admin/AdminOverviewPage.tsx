import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Gift,
  HeartHandshake,
  RotateCcw,
  Truck,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DonationTrendsChart, ItemDistributionChart } from '../../components/ImpactCharts';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { useAnalytics } from '../../hooks/useAnalytics';
import { URGENCY_PRIORITY, formatDateTime } from '../../utils/formatters';

export function AdminOverviewPage() {
  const { store, resetDemoData } = useApp();
  const { showToast } = useToast();
  const analytics = useAnalytics();
  const [confirmReset, setConfirmReset] = useState(false);

  const urgentRequests = store.requests
    .filter((r) => r.status !== 'FULFILLED')
    .sort((a, b) => URGENCY_PRIORITY[b.urgency] - URGENCY_PRIORITY[a.urgency])
    .slice(0, 5);

  const handleReset = () => {
    resetDemoData();
    setConfirmReset(false);
    showToast('Demo data reset', 'Restored initial realistic Blanket Run seed state.', 'info');
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B] sm:text-3xl">
              Coordinator Operations Overview
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Live command view across donors, shelter requests, active volunteer routes, and impact metrics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/admin/requests"
              className="rounded-lg bg-[#E58B65] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap"
            >
              Match Urgent Requests
            </Link>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE9F8] bg-white px-3.5 py-2 text-xs font-semibold text-[#173D5B] hover:bg-[#EAF2FB] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>

        {/* 9 Core Admin Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total Registered Users"
            value={analytics.totalUsers}
            detail={`${analytics.totalDonors} Donors · ${analytics.totalShelters} Shelters · ${analytics.totalVolunteers} Volunteers`}
            icon={<Users className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Total Donors"
            value={analytics.totalDonors}
            detail="Registered community contributors"
            icon={<Gift className="h-5 w-5" />}
            accent="warm"
          />
          <StatCard
            label="Total Shelters"
            value={analytics.totalShelters}
            detail="Verified NGOs & warming centers"
            icon={<Building2 className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Total Volunteers"
            value={analytics.totalVolunteers}
            detail={`${analytics.activeVolunteers} currently active`}
            icon={<Truck className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Total Donations"
            value={analytics.totalDonations}
            detail={`${analytics.totalItemsDonated} winter items pledged`}
            icon={<Gift className="h-5 w-5" />}
            accent="warm"
          />
          <StatCard
            label="Total Shelter Requests"
            value={analytics.totalRequests}
            detail="Active and fulfilled requests"
            icon={<HeartHandshake className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Completed Deliveries"
            value={analytics.completedDeliveries}
            detail={`${analytics.totalDeliveredItems} items confirmed delivered`}
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="emerald"
          />
          <StatCard
            label="Pending Volunteer Tasks"
            value={analytics.pendingTasks}
            detail={`${analytics.openTasks} open awaiting claim`}
            icon={<Clock className="h-5 w-5" />}
            accent="warm"
          />
          <StatCard
            label="Emergency Requests"
            value={analytics.emergencyRequests}
            detail="Open high-severity cold alerts"
            icon={<AlertTriangle className="h-5 w-5" />}
            accent="rose"
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <DonationTrendsChart data={analytics.trends} />
          <ItemDistributionChart data={analytics.itemDistribution} />
        </div>

        {/* Urgent Requests & Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#DCE9F8] bg-white lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-[#173D5B]">Priority Shelter Requests</h2>
              <Link
                to="/admin/requests"
                className="text-xs font-semibold text-[#173D5B] hover:text-[#D17149]"
              >
                Manage & Match
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {urgentRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#173D5B]">{req.shelterName}</p>
                      <StatusBadge status={req.urgency} />
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Needs {req.quantityRequired - req.quantityMatched} more {req.itemType}(s) ·{' '}
                      {req.city}
                    </p>
                  </div>
                  <Link
                    to="/admin/requests"
                    className="rounded-md border border-[#DCE9F8] px-3 py-1.5 text-xs font-semibold text-[#173D5B] hover:bg-[#EAF2FB] whitespace-nowrap self-start sm:self-center"
                  >
                    Review Match
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#DCE9F8] bg-white lg:col-span-5">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="text-base font-semibold text-[#173D5B]">Recent Platform Activity</h2>
            </div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {store.activities.slice(0, 8).map((act) => (
                <div key={act.id} className="px-6 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#173D5B]">{act.action}</p>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {formatDateTime(act.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{act.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <ConfirmDialog
          open={confirmReset}
          title="Reset demonstration dataset?"
          description="This will restore all users, donations, shelter requests, volunteer tasks, and inventory back to the initial Blanket Run demo seed data."
          confirmLabel="Reset Demo Data"
          tone="danger"
          onConfirm={handleReset}
          onCancel={() => setConfirmReset(false)}
        />
      </div>
    </DashboardLayout>
  );
}
