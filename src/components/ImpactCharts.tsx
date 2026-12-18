import { ItemType } from '../types';

interface TrendPoint {
  month: string;
  donated: number;
  delivered: number;
}

interface ItemDistRow {
  type: ItemType;
  donated: number;
  delivered: number;
  percentage: number;
}

interface CityImpactRow {
  city: string;
  donatedItems: number;
  deliveredItems: number;
  activeRequests: number;
}

export function DonationTrendsChart({ data }: { data: TrendPoint[] }) {
  const maxVal = Math.max(...data.map((d) => Math.max(d.donated, d.delivered)), 10);

  return (
    <div className="rounded-xl border border-[#DCE9F8] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-[#173D5B]">Seasonal Donation & Delivery Trends</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Items pledged vs. verified deliveries across active winter months
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#173D5B]" />
            Pledged
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#E58B65]" />
            Delivered
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-5 items-end gap-3 sm:gap-5 pt-4 h-56 border-b border-slate-100">
        {data.map((point) => {
          const donatedHeight = Math.max(8, Math.round((point.donated / maxVal) * 100));
          const deliveredHeight = Math.max(4, Math.round((point.delivered / maxVal) * 100));
          return (
            <div key={point.month} className="flex h-full flex-col items-center justify-end gap-2">
              <div className="flex w-full max-w-[68px] flex-1 items-end justify-center gap-1.5">
                <div className="group relative flex h-full w-1/2 items-end">
                  <div
                    style={{ height: `${donatedHeight}%` }}
                    className="w-full rounded-t-md bg-[#173D5B] transition-all duration-200 hover:bg-[#1F4F75]"
                    title={`${point.month} Pledged: ${point.donated}`}
                  />
                </div>
                <div className="group relative flex h-full w-1/2 items-end">
                  <div
                    style={{ height: `${deliveredHeight}%` }}
                    className="w-full rounded-t-md bg-[#E58B65] transition-all duration-200 hover:bg-[#D17149]"
                    title={`${point.month} Delivered: ${point.delivered}`}
                  />
                </div>
              </div>
              <div className="text-center pb-2">
                <span className="block text-xs font-medium text-slate-700">{point.month}</span>
                <span className="block font-mono text-[11px] text-slate-500 tabular-nums">
                  {point.donated}/{point.delivered}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const ITEM_BAR_COLORS: Record<ItemType, string> = {
  Blanket: 'bg-[#173D5B]',
  Jacket: 'bg-[#E58B65]',
  Sweater: 'bg-[#2B6592]',
  Other: 'bg-[#739EC6]',
};

export function ItemDistributionChart({ data }: { data: ItemDistRow[] }) {
  return (
    <div className="rounded-xl border border-[#DCE9F8] bg-white p-6">
      <div>
        <h3 className="text-base font-semibold text-[#173D5B]">Essential Item Distribution</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Share of pledged winter essentials by category (live shared store)
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {data.map((row) => (
          <div key={row.type}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-800">{row.type}s</span>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {row.donated} items · {row.delivered} delivered ({row.percentage}%)
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EAF2FB]">
              <div
                style={{ width: `${Math.max(row.percentage, row.donated > 0 ? 4 : 0)}%` }}
                className={`h-full rounded-full transition-all duration-300 ${ITEM_BAR_COLORS[row.type]}`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CityImpactTable({ data }: { data: CityImpactRow[] }) {
  const maxItems = Math.max(...data.map((d) => d.donatedItems), 1);

  return (
    <div className="rounded-xl border border-[#DCE9F8] bg-white p-6">
      <div>
        <h3 className="text-base font-semibold text-[#173D5B]">City-Wise Relief Coverage</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Regional coordination volume across active cities
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
              <th className="pb-3 pr-4">City</th>
              <th className="pb-3 pr-4">Share</th>
              <th className="pb-3 pr-4 text-right">Pledged</th>
              <th className="pb-3 pr-4 text-right">Delivered</th>
              <th className="pb-3 text-right">Open Needs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((row) => {
              const pct = Math.round((row.donatedItems / maxItems) * 100);
              return (
                <tr key={row.city} className="hover:bg-[#F7FAFF] transition-colors">
                  <td className="py-3 pr-4 font-medium text-[#173D5B]">{row.city}</td>
                  <td className="py-3 pr-4 w-44">
                    <div className="h-2 w-full rounded-full bg-[#EAF2FB]">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#E58B65]"
                      />
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-slate-700 tabular-nums">
                    {row.donatedItems}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-emerald-700 tabular-nums">
                    {row.deliveredItems}
                  </td>
                  <td className="py-3 text-right font-mono text-slate-700 tabular-nums">
                    {row.activeRequests}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
