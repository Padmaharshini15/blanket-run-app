import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, Phone, Truck, User } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { formatDate, formatDateTime } from '../../utils/formatters';

export function DonationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { store, currentUser } = useApp();

  const donation = store.donations.find(
    (d) => d.id === id && (currentUser?.role === 'ADMIN' || d.donorId === currentUser?.id)
  );
  const task = donation?.taskId ? store.tasks.find((t) => t.id === donation.taskId) : undefined;

  if (!donation) {
    return (
      <DashboardLayout>
        <EmptyState
          title="Donation not found"
          description="We could not locate that donation record in your account."
          action={
            <Link
              to="/donor/donations"
              className="rounded-lg bg-[#173D5B] px-4 py-2 text-sm font-semibold text-white"
            >
              Back to My Donations
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  const steps = [
    {
      label: 'Pledge Created',
      done: true,
      time: formatDateTime(donation.createdAt),
      detail: `${donation.quantity} ${donation.itemType}(s) listed as Available.`,
    },
    {
      label: 'Matched to Shelter',
      done: Boolean(donation.matchedRequestId),
      time: task ? formatDateTime(task.createdAt) : 'Pending',
      detail: donation.matchedShelterName
        ? `Assigned to ${donation.matchedShelterName}.`
        : 'Waiting for coordinator to pair with a shelter request.',
    },
    {
      label: 'Volunteer Assigned',
      done: Boolean(task?.volunteerId),
      time: task?.assignedAt ? formatDateTime(task.assignedAt) : 'Pending',
      detail: task?.volunteerName
        ? `${task.volunteerName} claimed this pickup route.`
        : 'Open in the Volunteer Tasks board.',
    },
    {
      label: 'Picked Up',
      done: donation.status === 'PICKED_UP' || donation.status === 'DELIVERED',
      time: task?.pickedUpAt ? formatDateTime(task.pickedUpAt) : 'Pending',
      detail:
        donation.status === 'PICKED_UP' || donation.status === 'DELIVERED'
          ? 'Items collected from pickup address.'
          : 'Volunteer will collect items on route.',
    },
    {
      label: 'Delivered to Shelter',
      done: donation.status === 'DELIVERED',
      time: task?.deliveredAt ? formatDateTime(task.deliveredAt) : 'Pending',
      detail:
        donation.status === 'DELIVERED'
          ? `Successfully received by ${donation.matchedShelterName} and logged into inventory.`
          : 'Awaiting final drop-off confirmation.',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/donor/donations"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE9F8] bg-white text-[#173D5B] hover:bg-[#EAF2FB]"
              aria-label="Back to My Donations"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-display text-2xl font-bold text-[#173D5B]">
                  {donation.quantity} × {donation.itemType}
                </h1>
                <StatusBadge status={donation.status} />
              </div>
              <p className="mt-0.5 font-mono text-xs text-slate-500">
                ID: {donation.id} · Condition: {donation.condition}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Timeline */}
          <div className="rounded-xl border border-[#DCE9F8] bg-white p-6 lg:col-span-7">
            <h2 className="text-base font-semibold text-[#173D5B]">Delivery Tracking Timeline</h2>
            <ol className="mt-6 space-y-6">
              {steps.map((step, index) => (
                <li key={step.label} className="relative flex items-start gap-4">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      step.done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {step.done ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className={`text-sm font-semibold ${step.done ? 'text-[#173D5B]' : 'text-slate-500'}`}>
                        {step.label}
                      </p>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {step.time}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Logistics Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#DCE9F8] bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#173D5B]">Donation Details</h2>
              <p className="text-sm leading-relaxed text-slate-600">{donation.description}</p>

              <div className="border-t border-slate-100 pt-4 space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E58B65]" />
                  <div>
                    <p className="font-medium text-[#173D5B]">Pickup Address</p>
                    <p className="text-slate-600">
                      {donation.pickupAddress}, {donation.city} {donation.postalCode}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#E58B65]" />
                  <div>
                    <p className="font-medium text-[#173D5B]">Contact & Pickup Window</p>
                    <p className="text-slate-600">
                      {donation.contactNumber} · Available {formatDate(donation.availablePickupDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#DCE9F8] bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#173D5B]">Assignment Details</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#173D5B]" />
                  <div>
                    <p className="font-medium text-[#173D5B]">Destination Shelter</p>
                    <p className="text-slate-600">
                      {donation.matchedShelterName || 'Not yet matched to a shelter request'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#173D5B]" />
                  <div>
                    <p className="font-medium text-[#173D5B]">Assigned Volunteer</p>
                    <p className="text-slate-600">
                      {donation.volunteerName || 'Awaiting volunteer claim'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
