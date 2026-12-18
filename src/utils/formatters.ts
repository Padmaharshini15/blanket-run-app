import { DonationStatus, RequestStatus, TaskStatus, UrgencyLevel, UserRole } from '../types';

export function formatDate(isoString?: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(isoString?: string): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function getRoleDashboardPath(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'DONOR':
      return '/donor';
    case 'SHELTER':
      return '/shelter';
    case 'VOLUNTEER':
      return '/volunteer';
  }
}

export function getDonationStatusLabel(status: DonationStatus): string {
  switch (status) {
    case 'AVAILABLE':
      return 'Available';
    case 'ASSIGNED':
      return 'Assigned';
    case 'PICKED_UP':
      return 'Picked Up';
    case 'DELIVERED':
      return 'Delivered';
  }
}

export function getTaskStatusLabel(status: TaskStatus): string {
  switch (status) {
    case 'OPEN':
      return 'Open Task';
    case 'ASSIGNED':
      return 'Assigned';
    case 'PICKED_UP':
      return 'Picked Up';
    case 'DELIVERED':
      return 'Delivered';
  }
}

export function getRequestStatusLabel(status: RequestStatus): string {
  switch (status) {
    case 'OPEN':
      return 'Open';
    case 'PARTIALLY_MATCHED':
      return 'Partially Matched';
    case 'MATCHED':
      return 'Matched';
    case 'FULFILLED':
      return 'Fulfilled';
  }
}

export function getUrgencyLabel(urgency: UrgencyLevel): string {
  switch (urgency) {
    case 'LOW':
      return 'Low';
    case 'MEDIUM':
      return 'Medium';
    case 'HIGH':
      return 'High';
    case 'EMERGENCY':
      return 'Emergency';
  }
}

export const URGENCY_PRIORITY: Record<UrgencyLevel, number> = {
  EMERGENCY: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};
