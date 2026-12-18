import { DonationStatus, ItemType, RequestStatus } from '../types';

export const AWS_BACKEND_CONFIG = {
  endpoints: {
    match: '/match',
  },
};

export interface MatchLambdaRequest {
  donationId: string;
  requestId: string;
  itemType: ItemType;
  requestItemType: ItemType;
  donationQuantity: number;
  requestQuantityRequired: number;
  requestQuantityMatched: number;
  donationStatus: DonationStatus;
  requestStatus: RequestStatus;
}

export interface MatchLambdaSuccessPayload {
  success: true;
  source: 'AWS_LAMBDA';
  match: {
    taskId: string;
    donationId: string;
    requestId: string;
    itemType: ItemType;
    matchedQuantity: number;
    newDonationStatus: 'ASSIGNED';
    newRequestStatus: 'MATCHED' | 'PARTIALLY_MATCHED';
    newRequestQuantityMatched: number;
    remainingNeeded: number;
    matchedAt: string;
  };
}

export interface MatchLambdaErrorPayload {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type MatchApiOutcome =
  | { status: 'MATCHED'; data: MatchLambdaSuccessPayload }
  | { status: 'REJECTED'; message: string; httpStatus: number }
  | { status: 'UNAVAILABLE' };

export function getMatchApiUrl(): string | null {
  const raw = import.meta.env.VITE_MATCH_API_URL;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isBackendConfigured(): boolean {
  return getMatchApiUrl() !== null;
}

/**
 * Calls the AWS SAM / API Gateway Python Lambda endpoint for donation-to-shelter matching.
 * Returns:
 * - MATCHED when the Lambda validates and computes the match (HTTP 200)
 * - REJECTED when the Lambda rejects invalid quantities or business rules (HTTP 4xx)
 * - UNAVAILABLE when no endpoint is configured or SAM local / API Gateway is unreachable,
 *   allowing the frontend to fall back transparently to LocalStorage.
 */
export async function matchDonationViaLambdaApi(
  payload: MatchLambdaRequest
): Promise<MatchApiOutcome> {
  const endpointUrl = getMatchApiUrl();
  if (!endpointUrl) {
    return { status: 'UNAVAILABLE' };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (response.ok) {
      const json = (await response.json()) as MatchLambdaSuccessPayload;
      if (json && json.success && json.match) {
        return { status: 'MATCHED', data: json };
      }
      return { status: 'UNAVAILABLE' };
    }

    if (response.status >= 400 && response.status < 500) {
      let message = `Backend rejected match request (HTTP ${response.status}).`;
      try {
        const errJson = (await response.json()) as MatchLambdaErrorPayload;
        if (errJson?.error?.message) {
          message = errJson.error.message;
        }
      } catch {
        // Keep default status message
      }
      return { status: 'REJECTED', message, httpStatus: response.status };
    }

    return { status: 'UNAVAILABLE' };
  } catch {
    return { status: 'UNAVAILABLE' };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
