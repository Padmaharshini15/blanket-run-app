import React from 'react';

interface StatCardProps {
  label: string;
  value: number | string;
  detail?: string;
  icon?: React.ReactNode;
  accent?: 'navy' | 'warm' | 'emerald' | 'rose';
}

export function StatCard({ label, value, detail, icon, accent = 'navy' }: StatCardProps) {
  const iconBg =
    accent === 'warm'
      ? 'bg-[#FBF0EB] text-[#D17149]'
      : accent === 'emerald'
      ? 'bg-emerald-50 text-emerald-700'
      : accent === 'rose'
      ? 'bg-rose-50 text-rose-700'
      : 'bg-[#EAF2FB] text-[#173D5B]';

  return (
    <div className="rounded-xl border border-[#DCE9F8] bg-white p-5 transition-colors hover:border-[#BED6F2]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#173D5B] tabular-nums">
            {value}
          </p>
        </div>
        {icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
            {icon}
          </div>
        )}
      </div>
      {detail && <p className="mt-2 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}
