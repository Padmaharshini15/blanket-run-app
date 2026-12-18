import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useApp } from '../context/AppContext';
import { getRoleDashboardPath } from '../utils/formatters';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryHref = currentUser ? getRoleDashboardPath(currentUser.role) : '/register?role=DONOR';
  const primaryLabel = currentUser ? 'Open Dashboard' : 'Donate Now';

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/impact', label: 'Impact' },
    { to: '/contact', label: 'Contact' },
    { to: '/login', label: currentUser ? 'Switch Role' : 'Sign In' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFF] text-[#102A43]">
      <header className="sticky top-0 z-40 border-b border-[#DCE9F8] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#173D5B] whitespace-nowrap shrink-0"
          >
            <BrandMark className="h-7 w-7 shrink-0" />
            <span>Blanket Run</span>
          </Link>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors hover:text-[#173D5B] ${
                    isActive ? 'text-[#173D5B] underline decoration-[#E58B65] decoration-2 underline-offset-8' : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={primaryHref}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#E58B65] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap shrink-0"
            >
              {primaryLabel}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE9F8] text-[#173D5B] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#DCE9F8] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-[#EAF2FB] text-[#173D5B]' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={primaryHref}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#E58B65] px-4 py-2.5 text-sm font-semibold text-white"
              >
                {primaryLabel}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#DCE9F8] bg-[#173D5B] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 font-display text-lg font-bold">
                <BrandMark className="h-7 w-7" />
                <span>Blanket Run</span>
              </div>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#DCE9F8]">
                Small Acts of Kindness. Warmer Lives. Connecting winter essentials donors with
                shelters, NGOs, and community volunteers through transparent local logistics.
              </p>
              <p className="mt-4 text-xs text-[#A5C3DF]">
                Demo application powered by local browser storage. Production builds connect to AWS API Gateway & Cognito.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Platform</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#DCE9F8]">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Our Mission
                  </Link>
                </li>
                <li>
                  <Link to="/impact" className="hover:text-white transition-colors">
                    Impact Analytics
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Coordinators
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Get Involved</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#DCE9F8]">
                <li>
                  <Link to="/register?role=DONOR" className="hover:text-white transition-colors">
                    Donate Winter Essentials
                  </Link>
                </li>
                <li>
                  <Link to="/register?role=SHELTER" className="hover:text-white transition-colors">
                    Register a Shelter
                  </Link>
                </li>
                <li>
                  <Link to="/register?role=VOLUNTEER" className="hover:text-white transition-colors">
                    Volunteer for Pickups
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Demo Portal Sign In
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#A5C3DF] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Blanket Run Humanitarian Coordination. All rights reserved.</p>
            <p>Boston · Chicago · Denver · Minneapolis</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
