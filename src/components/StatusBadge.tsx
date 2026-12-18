import { AlertTriangle, CheckCircle2, Clock, Package, Truck } from 'lucide-react';
import { DonationStatus, RequestStatus, TaskStatus, UrgencyLevel } from '../types';

type BadgeVariant = DonationStatus | RequestStatus | TaskStatus | UrgencyLevel;

const BADGE_STYLES: Record<BadgeVariant, { className: string; label: string; icon: 'clock' | 'truck' | 'package' | 'check' | 'alert' }> = {
  AVAILABLE: {
    className: 'bg-[#EAF2FB] text-[#173D5B] border-[#C6DCF5]',
    label: 'Available',
    icon: 'package',
  },
  OPEN: {
    className: 'bg-[#EAF2FB] text-[#173D5B] border-[#C6DCF5]',
    label: 'Open',
    icon: 'clock',
  },
  PARTIALLY_MATCHED: {
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'Partially Matched',
    icon: 'clock',
  },
  MATCHED: {
    className: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    label: 'Matched',
    icon: 'package',
  },
  ASSIGNED: {
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'Assigned',
    icon: 'clock',
  },
  PICKED_UP: {
    className: 'bg-[#FBF0EB] text-[#B85028] border-[#F0C8B6]',
    label: 'Picked Up',
    icon: 'truck',
  },
  DELIVERED: {
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    label: 'Delivered',
    icon: 'check',
  },
  FULFILLED: {
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    label: 'Fulfilled',
    icon: 'check',
  },
  LOW: {
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    label: 'Low',
    icon: 'clock',
  },
  MEDIUM: {
    className: 'bg-[#EAF2FB] text-[#173D5B] border-[#C6DCF5]',
    label: 'Medium',
    icon: 'clock',
  },
  HIGH: {
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    label: 'High',
    icon: 'alert',
  },
  EMERGENCY: {
    className: 'bg-rose-50 text-rose-800 border-rose-200',
    label: 'Emergency',
    icon: 'alert',
  },
};

export function StatusBadge({
  status,
  customLabel,
}: {
  status: BadgeVariant;
  customLabel?: string;
}) {
  const config = BADGE_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${config.className}`}
    >
      {config.icon === 'clock' && <Clock className="h-3.5 w-3.5 shrink-0" />}
      {config.icon === 'truck' && <Truck className="h-3.5 w-3.5 shrink-0" />}
      {config.icon === 'package' && <Package className="h-3.5 w-3.5 shrink-0" />}
      {config.icon === 'check' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
      {config.icon === 'alert' && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
      <span>{customLabel ?? config.label}</span>
    </span>
  );
}
