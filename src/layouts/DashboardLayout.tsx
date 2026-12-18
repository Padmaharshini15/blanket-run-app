import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  ExternalLink,
  Gift,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  PlusCircle,
  Truck,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

const ROLE_NAVIGATION: Record<UserRole, { title: string; items: NavItem[] }> = {
  DONOR: {
    title: 'Donor Portal',
    items: [
      { to: '/donor', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
      { to: '/donor/add', label: 'Add Donation', icon: <PackagePlus className="h-4 w-4" /> },
      { to: '/donor/donations', label: 'My Donations', icon: <Gift className="h-4 w-4" /> },
      { to: '/donor/profile', label: 'Profile', icon: <UserIcon className="h-4 w-4" /> },
    ],
  },
  SHELTER: {
    title: 'Shelter / NGO Portal',
    items: [
      { to: '/shelter', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
      { to: '/shelter/create-request', label: 'Create Request', icon: <PlusCircle className="h-4 w-4" /> },
      { to: '/shelter/requests', label: 'My Requests', icon: <ClipboardList className="h-4 w-4" /> },
      { to: '/shelter/inventory', label: 'Inventory', icon: <Boxes className="h-4 w-4" /> },
      { to: '/shelter/profile', label: 'Profile', icon: <UserIcon className="h-4 w-4" /> },
    ],
  },
  VOLUNTEER: {
    title: 'Volunteer Portal',
    items: [
      { to: '/volunteer', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
      { to: '/volunteer/available', label: 'Available Tasks', icon: <ClipboardList className="h-4 w-4" /> },
      { to: '/volunteer/my-tasks', label: 'My Active Tasks', icon: <Truck className="h-4 w-4" /> },
      { to: '/volunteer/completed', label: 'Completed Deliveries', icon: <ClipboardCheck className="h-4 w-4" /> },
      { to: '/volunteer/profile', label: 'Profile', icon: <UserIcon className="h-4 w-4" /> },
    ],
  },
  ADMIN: {
    title: 'Admin Coordination',
    items: [
      { to: '/admin', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
      { to: '/admin/users', label: 'User Management', icon: <Users className="h-4 w-4" /> },
      { to: '/admin/donations', label: 'Donation Management', icon: <Gift className="h-4 w-4" /> },
      { to: '/admin/requests', label: 'Shelter Requests', icon: <HeartHandshake className="h-4 w-4" /> },
      { to: '/admin/tasks', label: 'Task Management', icon: <Truck className="h-4 w-4" /> },
      { to: '/admin/analytics', label: 'Impact Analytics', icon: <BarChart3 className="h-4 w-4" /> },
    ],
  },
};

const SEGMENT_LABELS: Record<string, string> = {
  donor: 'Donor Portal',
  shelter: 'Shelter Portal',
  volunteer: 'Volunteer Portal',
  admin: 'Admin Console',
  add: 'Add Donation',
  donations: 'My Donations',
  'create-request': 'Create Request',
  requests: 'Shelter Requests',
  inventory: 'Inventory',
  available: 'Available Tasks',
  'my-tasks': 'My Tasks',
  completed: 'Completed Deliveries',
  users: 'User Management',
  tasks: 'Task Management',
  analytics: 'Impact Analytics',
  profile: 'Profile',
};

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const navConfig = ROLE_NAVIGATION[currentUser.role];
  const segments = location.pathname.split('/').filter(Boolean);

  const handleLogout = () => {
    logout();
    showToast('Signed out', 'Your demo session has ended.', 'info');
    navigate('/login');
  };

  const profileRoute =
    currentUser.role === 'ADMIN' ? '/admin/analytics' : `/${currentUser.role.toLowerCase()}/profile`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#173D5B] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <BrandMark className="h-7 w-7" />
          <span>Blanket Run</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 pt-5 pb-2">
        <p className="text-xs font-medium text-[#A5C3DF]">{navConfig.title}</p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {navConfig.items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#E58B65] text-white'
                  : 'text-[#DCE9F8] hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <Link
          to="/impact"
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#DCE9F8] hover:bg-white/10 hover:text-white transition-colors"
        >
          <span>Public Impact Page</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#F5C5B2] hover:bg-white/10 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7FAFF] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0E2639]/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#DCE9F8] bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE9F8] text-[#173D5B] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500 min-w-0">
              <Link to="/" className="hover:text-[#173D5B] whitespace-nowrap hidden sm:inline">
                Blanket Run
              </Link>
              {segments.map((seg, idx) => {
                const path = `/${segments.slice(0, idx + 1).join('/')}`;
                const label = SEGMENT_LABELS[seg] || (seg.startsWith('don_') ? 'Donation Details' : seg);
                const isLast = idx === segments.length - 1;
                return (
                  <React.Fragment key={path}>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 hidden sm:inline" />
                    {isLast ? (
                      <span className="truncate font-semibold text-[#173D5B]">{label}</span>
                    ) : (
                      <Link to={path} className="truncate hover:text-[#173D5B] whitespace-nowrap">
                        {label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          {/* Profile Dropdown */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-lg border border-[#DCE9F8] bg-[#F7FAFF] px-3 py-1.5 text-left hover:bg-[#EAF2FB] transition-colors"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#173D5B] text-xs font-bold text-white">
                {currentUser.name
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-[#173D5B] leading-tight whitespace-nowrap">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-slate-500 leading-tight whitespace-nowrap">
                  {currentUser.role.charAt(0) + currentUser.role.slice(1).toLowerCase()}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>

            {profileMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setProfileMenuOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-[#DCE9F8] bg-white p-1.5 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-xs font-semibold text-[#173D5B] truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                  </div>
                  <Link
                    to={profileRoute}
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-[#F7FAFF]"
                  >
                    <UserIcon className="h-4 w-4 text-slate-500" />
                    <span>{currentUser.role === 'ADMIN' ? 'Impact Analytics' : 'Account Profile'}</span>
                  </Link>
                  <Link
                    to="/"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-[#F7FAFF]"
                  >
                    <ExternalLink className="h-4 w-4 text-slate-500" />
                    <span>Public Website</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
