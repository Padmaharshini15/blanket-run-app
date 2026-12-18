import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../context/AppContext';
import { getRoleDashboardPath } from '../../utils/formatters';

export function NotFoundPage() {
  const { currentUser } = useApp();

  return (
    <PublicLayout>
      <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FB] text-[#173D5B]">
          <Compass className="h-8 w-8" />
        </div>
        <p className="mt-6 font-mono text-sm font-semibold text-[#D17149]">404 · Page Not Found</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#173D5B] sm:text-4xl">
          We couldn’t find that relief route
        </h1>
        <p className="mt-3 text-base text-slate-600">
          The page you requested may have moved or the URL may be incomplete. Let’s get you back on
          track.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#173D5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          {currentUser && (
            <Link
              to={getRoleDashboardPath(currentUser.role)}
              className="rounded-lg border border-[#DCE9F8] bg-white px-5 py-2.5 text-sm font-semibold text-[#173D5B] hover:bg-[#EAF2FB] transition-colors"
            >
              Go to My Dashboard
            </Link>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
