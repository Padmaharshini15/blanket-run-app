import { useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { User, UserRole } from '../../types';
import { formatDate } from '../../utils/formatters';

export function UserManagementPage() {
  const { store, currentUser, toggleUserActive } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [targetUser, setTargetUser] = useState<User | null>(null);

  const filtered = store.users.filter((u) => {
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.city || '').toLowerCase().includes(q) ||
      (u.organizationName || '').toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const handleToggle = () => {
    if (!targetUser) return;
    try {
      toggleUserActive(targetUser.id);
      showToast(
        targetUser.active ? 'Account deactivated' : 'Account activated',
        `${targetUser.name}'s account status was updated.`
      );
    } catch (err) {
      showToast('Action blocked', err instanceof Error ? err.message : 'Error', 'error');
    } finally {
      setTargetUser(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#173D5B]">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search registered donors, shelters, volunteers, and coordinators or manage account access.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-[#DCE9F8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, shelter, city..."
              className="w-full rounded-lg border border-slate-200 bg-[#F7FAFF] py-2 pl-9 pr-3 text-sm text-[#102A43] focus:border-[#173D5B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAF2FB] p-1">
            {(['ALL', 'DONOR', 'SHELTER', 'VOLUNTEER', 'ADMIN'] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  roleFilter === role
                    ? 'bg-white text-[#173D5B] shadow-sm'
                    : 'text-slate-600 hover:text-[#173D5B]'
                }`}
              >
                {role === 'ALL' ? 'All Roles' : role.charAt(0) + role.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Try clearing your search query or switching role filters."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#DCE9F8] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-[#F7FAFF] text-xs font-medium text-slate-500">
                    <th className="px-6 py-3">User / Organization</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Account State</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((user) => (
                    <tr key={user.id} className="hover:bg-[#F7FAFF]">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-[#173D5B]">
                          {user.organizationName ? `${user.organizationName} (${user.name})` : user.name}
                        </p>
                        <p className="font-mono text-xs text-slate-500">
                          {user.email} · {user.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                        {user.role}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{user.city || '—'}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                            user.active
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-rose-200 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {user.active ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={user.id === currentUser?.id}
                          onClick={() => setTargetUser(user)}
                          className="rounded-md border border-[#DCE9F8] px-3 py-1.5 text-xs font-semibold text-[#173D5B] hover:bg-[#EAF2FB] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                        >
                          {user.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={Boolean(targetUser)}
          title={targetUser?.active ? 'Deactivate user account?' : 'Reactivate user account?'}
          description={
            targetUser
              ? targetUser.active
                ? `${targetUser.name} will no longer be able to sign in until reactivated.`
                : `Restore platform access for ${targetUser.name}.`
              : ''
          }
          confirmLabel={targetUser?.active ? 'Deactivate' : 'Activate'}
          tone={targetUser?.active ? 'danger' : 'primary'}
          onConfirm={handleToggle}
          onCancel={() => setTargetUser(null)}
        />
      </div>
    </DashboardLayout>
  );
}
