/**
 * AWS-Ready API Client Abstraction
 *
 * In the local demo mode, data operations execute synchronously against the
 * browser LocalStorage repository (`storageService.ts`).
 *
 * When migrating to an AWS production backend:
 * 1. Set `VITE_API_BASE_URL` to your Amazon API Gateway endpoint.
 * 2. Attach AWS Cognito JWT tokens in `getAuthHeaders()`.
 * 3. Swap the repository implementation behind `IDataClient` without modifying UI pages.
 */

export const AWS_BACKEND_CONFIG = {
  mode: 'LOCAL_STORAGE_DEMO' as const,
  apiGatewayBaseUrl: import.meta.env.VITE_API_BASE_URL || 'https://api.blanketrun.example.aws/v1',
  endpoints: {
    auth: '/auth/cognito-session',
    donations: '/donations',
    requests: '/shelter-requests',
    tasks: '/volunteer-tasks',
    inventory: '/shelter-inventory',
    users: '/admin/users',
    analytics: '/impact/analytics',
  },
};

export function isDemoMode(): boolean {
  return AWS_BACKEND_CONFIG.mode === 'LOCAL_STORAGE_DEMO';
}
