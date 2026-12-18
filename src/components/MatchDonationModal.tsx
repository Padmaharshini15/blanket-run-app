import { useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from './StatusBadge';
import { Donation, ShelterRequest } from '../types';

interface MatchDonationModalProps {
  mode: 'BY_REQUEST' | 'BY_DONATION';
  request?: ShelterRequest | null;
  donation?: Donation | null;
  onClose: () => void;
}

export function MatchDonationModal({
  mode,
  request,
  donation,
  onClose,
}: MatchDonationModalProps) {
  const { store, matchDonationToRequest } = useApp();
  const { showToast } = useToast();
  const [error, setError] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  if (mode === 'BY_REQUEST' && !request) return null;
  if (mode === 'BY_DONATION' && !donation) return null;

  const remainingForReq = request ? request.quantityRequired - request.quantityMatched : 0;

  const candidateDonations = request
    ? store.donations.filter(
        (d) => d.status === 'AVAILABLE' && d.itemType === request.itemType
      )
    : [];

  const candidateRequests = donation
    ? store.requests.filter(
        (r) =>
          r.status !== 'FULFILLED' &&
          r.itemType === donation.itemType &&
          r.quantityRequired - r.quantityMatched > 0
      )
    : [];

  const handleMatch = async (donationId: string, requestId: string) => {
    setError('');
    setSubmittingId(mode === 'BY_REQUEST' ? donationId : requestId);
    try {
      const { usedBackend } = await matchDonationToRequest(donationId, requestId);
      showToast(
        usedBackend ? 'Donation matched via AWS Lambda API' : 'Donation matched (LocalStorage fallback)',
        'An open delivery task is now available for volunteers to claim.'
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to match donation.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2639]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#DCE9F8] bg-white shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#173D5B]">
              {mode === 'BY_REQUEST'
                ? `Match Donations to ${request?.shelterName}`
                : `Assign ${donation?.quantity} × ${donation?.itemType} to Shelter Request`}
            </h2>
            {mode === 'BY_REQUEST' && request && (
              <p className="mt-1 text-xs text-slate-600">
                Requesting {request.quantityRequired} × {request.itemType} · Remaining needed:{' '}
                <span className="font-mono font-semibold text-[#173D5B] tabular-nums">
                  {remainingForReq}
                </span>
              </p>
            )}
            {mode === 'BY_DONATION' && donation && (
              <p className="mt-1 text-xs text-slate-600">
                Donor: {donation.donorName} ({donation.city}) · Available quantity:{' '}
                <span className="font-mono font-semibold text-[#173D5B] tabular-nums">
                  {donation.quantity}
                </span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'BY_REQUEST' && request && (
            <>
              {candidateDonations.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No available {request.itemType} donations found in the pool right now.
                </p>
              ) : (
                <div className="space-y-3">
                  {candidateDonations.map((don) => {
                    const wouldOverFulfill = don.quantity > remainingForReq;
                    return (
                      <div
                        key={don.id}
                        className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-[#F7FAFF] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-[#173D5B]">
                              {don.quantity} × {don.itemType} ({don.condition})
                            </p>
                            {don.city.toLowerCase() === request.city.toLowerCase() && (
                              <span className="text-xs font-medium text-emerald-700">
                                · Same city ({don.city})
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            Donor: {don.donorName} · Pickup: {don.pickupAddress}, {don.city}
                          </p>
                          {wouldOverFulfill && (
                            <p className="mt-1 text-xs text-amber-700">
                              Exceeds remaining shelter need ({remainingForReq}) — blocked to prevent over-fulfillment.
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={wouldOverFulfill || submittingId !== null}
                          onClick={() => handleMatch(don.id, request.id)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#173D5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F4F75] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{submittingId === don.id ? 'Matching...' : 'Match & Create Task'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {mode === 'BY_DONATION' && donation && (
            <>
              {candidateRequests.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No open shelter requests currently need {donation.itemType}s.
                </p>
              ) : (
                <div className="space-y-3">
                  {candidateRequests.map((req) => {
                    const remaining = req.quantityRequired - req.quantityMatched;
                    const wouldOverFulfill = donation.quantity > remaining;
                    return (
                      <div
                        key={req.id}
                        className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-[#F7FAFF] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[#173D5B]">{req.shelterName}</p>
                            <StatusBadge status={req.urgency} />
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            Needs {remaining} more {req.itemType}(s) · {req.city}
                          </p>
                          {wouldOverFulfill && (
                            <p className="mt-1 text-xs text-amber-700">
                              Donation ({donation.quantity}) exceeds remaining need ({remaining}).
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={wouldOverFulfill || submittingId !== null}
                          onClick={() => handleMatch(donation.id, req.id)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#173D5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F4F75] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{submittingId === req.id ? 'Matching...' : 'Match & Create Task'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
