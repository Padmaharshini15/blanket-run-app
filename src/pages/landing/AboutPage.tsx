import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cloud, Compass, Layers } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';

export function AboutPage() {
  const [imgFailed, setImgFailed] = useState(false);

  const problemsSolved = [
    {
      title: 'Donors lack clear drop-off visibility',
      detail: 'Instead of guessing where coats or blankets are needed, donors submit pickup-ready pledges matched to verified local shelters.',
    },
    {
      title: 'Shelters struggle to broadcast urgent deficits',
      detail: 'Emergency and High-urgency requests surface immediately to coordinators so cold-weather surges are met before nightfall.',
    },
    {
      title: 'NGOs face fragmented coordination',
      detail: 'Centralized matching prevents duplicate assignments, blocks over-fulfillment, and keeps every stakeholder aligned on one ledger.',
    },
    {
      title: 'Volunteers need organized routing',
      detail: 'Single-claim locking guarantees two volunteers never drive to the same pickup, with clear addresses and contact numbers.',
    },
    {
      title: 'Donations require transparent tracking',
      detail: 'Every pledge transitions through auditable states: Available, Assigned, Picked Up, and Delivered into shelter inventory.',
    },
  ];

  return (
    <PublicLayout>
      <section className="border-b border-[#DCE9F8] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#D17149]">About Blanket Run</p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#173D5B]">
              Humanitarian coordination designed for winter urgency
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">
              Blanket Run is a civic logistics platform built around a straightforward promise:
              connect surplus community warmth with frontline shelters through accountable, local
              volunteer action.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[#DCE9F8] bg-[#173D5B] aspect-[16/7]">
            {!imgFailed ? (
              <img
                src="/src/assets/images/about_winter_solidarity_1797579355232.jpg"
                alt="Warmly lit neighborhood community center glowing in snowy winter twilight"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-white">
                <Compass className="h-12 w-12 text-[#E58B65]" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#D17149]">Mission & Vision</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
              Zero neighbors left without winter protection
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Our vision is a city-by-city relief network where every shelter communicates real-time
              cold-weather needs and neighbors fulfill them within hours rather than weeks.
            </p>
            <div className="mt-6 rounded-xl border border-[#DCE9F8] bg-white p-6">
              <div className="flex items-center gap-3">
                <Cloud className="h-5 w-5 text-[#173D5B]" />
                <h3 className="font-display text-base font-semibold text-[#173D5B]">
                  AWS-Ready Service Architecture
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                This local demonstration runs entirely in your browser via a centralized LocalStorage
                repository (`storageService.ts`). Its clean service abstraction (`apiClient.ts`) is
                structured for direct migration to Amazon API Gateway, AWS Lambda, DynamoDB, and
                Amazon Cognito.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#DCE9F8] bg-white p-8">
              <div className="flex items-center gap-2.5 text-[#173D5B]">
                <Layers className="h-5 w-5 text-[#E58B65]" />
                <h2 className="font-display text-xl font-bold">Five Problems We Solve</h2>
              </div>
              <div className="mt-6 divide-y divide-slate-100">
                {problemsSolved.map((item) => (
                  <div key={item.title} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E58B65]" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#173D5B]">{item.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE9F8] bg-[#173D5B] p-8 text-white">
          <div>
            <h2 className="font-display text-2xl font-bold">Want to partner or test the workflow?</h2>
            <p className="mt-1 text-sm text-[#DCE9F8]">
              Explore live community impact metrics or sign in with any of the four seeded demo roles.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/impact"
              className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              View Impact
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-[#E58B65] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
