import { Building2, CheckCircle2, Gift, Users } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { StatCard } from '../../components/StatCard';
import {
  CityImpactTable,
  DonationTrendsChart,
  ItemDistributionChart,
} from '../../components/ImpactCharts';
import { useAnalytics } from '../../hooks/useAnalytics';

export function ImpactContent({ showHeaderBanner = true }: { showHeaderBanner?: boolean }) {
  const analytics = useAnalytics();

  return (
    <div className="space-y-8">
      {showHeaderBanner && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[#D17149]">Transparent Relief Metrics</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
              Winter Impact Analytics
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Real-time totals calculated directly from the shared Blanket Run demonstration store,
              updating instantaneously as donations are pledged, matched, and delivered.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500">
            Demonstration Data · Synced with LocalStorage
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Winter Essentials Pledged"
          value={analytics.totalItemsDonated}
          detail={`Across ${analytics.totalDonations} donor pledges in live cycle`}
          icon={<Gift className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Shelters Supported"
          value={analytics.sheltersSupported}
          detail="Active warming centers & NGOs"
          icon={<Building2 className="h-5 w-5" />}
          accent="warm"
        />
        <StatCard
          label="Successful Deliveries"
          value={analytics.completedDeliveries}
          detail={`${analytics.totalDeliveredItems} total items verified delivered`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Active Volunteers"
          value={analytics.activeVolunteers}
          detail={`${analytics.pendingTasks} tasks currently active or open`}
          icon={<Users className="h-5 w-5" />}
          accent="navy"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DonationTrendsChart data={analytics.trends} />
        <ItemDistributionChart data={analytics.itemDistribution} />
      </div>

      <CityImpactTable data={analytics.cityImpact} />
    </div>
  );
}

export function ImpactPage() {
  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ImpactContent />
      </section>
    </PublicLayout>
  );
}
