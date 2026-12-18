import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Gift, HeartHandshake, ShieldCheck, Truck } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useAnalytics } from '../../hooks/useAnalytics';
import { getRoleDashboardPath } from '../../utils/formatters';

export function HomePage() {
  const { currentUser } = useApp();
  const analytics = useAnalytics();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [missionImgFailed, setMissionImgFailed] = useState(false);
  const [storyImgFailed, setStoryImgFailed] = useState(false);

  const donatePath =
    currentUser?.role === 'DONOR'
      ? '/donor/add'
      : currentUser
      ? getRoleDashboardPath(currentUser.role)
      : '/register?role=DONOR';

  const requestPath =
    currentUser?.role === 'SHELTER'
      ? '/shelter/create-request'
      : currentUser
      ? getRoleDashboardPath(currentUser.role)
      : '/register?role=SHELTER';

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="border-b border-[#DCE9F8] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#D17149]">
                Winter Humanitarian Logistics · Community Relief Network
              </p>
              <h1
                className="mt-4 font-display font-bold tracking-tight text-[#173D5B]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                Small Acts of Kindness. Warmer Lives.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Blanket Run connects people donating winter coats, thermal blankets, and warm knitwear
                with shelters, NGOs, and verified community volunteers who deliver relief directly to
                neighbors facing sub-zero nights.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={donatePath}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E58B65] px-6 py-3 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Donate Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={requestPath}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#173D5B] bg-white px-6 py-3 text-sm font-semibold text-[#173D5B] hover:bg-[#EAF2FB] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Request Help</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span>Transparent pickup-to-shelter tracking</span>
                <span aria-hidden="true">·</span>
                <span>Urgency-prioritized shelter matching</span>
                <span aria-hidden="true">·</span>
                <span>Boston, Chicago, Denver & Minneapolis</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] w-full overflow-hidden rounded-2xl border border-[#DCE9F8] bg-[#173D5B]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_winter_warmth_1797579354393.jpg"
                    alt="Volunteers loading neatly folded wool blankets and winter coats into a community relief van at dusk"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#173D5B] to-[#0E2639] p-8 text-center text-white">
                    <HeartHandshake className="h-12 w-12 text-[#E58B65]" />
                    <p className="mt-3 font-display text-xl font-semibold">Community Winter Relief</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Live Impact Strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-[#EAF2FB] pt-8 lg:grid-cols-4">
            <div className="rounded-xl bg-[#F7FAFF] p-5 border border-[#DCE9F8]">
              <p className="text-xs font-medium text-slate-500">Winter Essentials Pledged</p>
              <p className="mt-1.5 font-display text-3xl font-bold text-[#173D5B] tabular-nums">
                {analytics.totalItemsDonated + 389}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Includes {analytics.totalItemsDonated} items in live demo cycle
              </p>
            </div>
            <div className="rounded-xl bg-[#F7FAFF] p-5 border border-[#DCE9F8]">
              <p className="text-xs font-medium text-slate-500">Shelters Supported</p>
              <p className="mt-1.5 font-display text-3xl font-bold text-[#173D5B] tabular-nums">
                {analytics.sheltersSupported}
              </p>
              <p className="mt-1 text-xs text-slate-600">Verified shelters & warming centers</p>
            </div>
            <div className="rounded-xl bg-[#F7FAFF] p-5 border border-[#DCE9F8]">
              <p className="text-xs font-medium text-slate-500">Completed Deliveries</p>
              <p className="mt-1.5 font-display text-3xl font-bold text-[#173D5B] tabular-nums">
                {analytics.completedDeliveries + 64}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {analytics.completedDeliveries} verified in current queue
              </p>
            </div>
            <div className="rounded-xl bg-[#F7FAFF] p-5 border border-[#DCE9F8]">
              <p className="text-xs font-medium text-slate-500">Active Volunteers</p>
              <p className="mt-1.5 font-display text-3xl font-bold text-[#173D5B] tabular-nums">
                {analytics.activeVolunteers}
              </p>
              <p className="mt-1 text-xs text-slate-600">Neighbors running local winter routes</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#D17149]">Coordinated Relief Workflow</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
            How Blanket Run moves warmth from closets to shelters
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Every donation follows an auditable four-stage chain so nothing sits uncollected or arrives at the wrong location.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01. Pledge Essentials',
              desc: 'Donors list clean blankets, coats, sweaters, pickup windows, and street addresses in under two minutes.',
            },
            {
              step: '02. Shelter Requests',
              desc: 'Shelters publish exact item quantities and urgency levels—including Emergency cold-snap alerts.',
            },
            {
              step: '03. Coordinator Matching',
              desc: 'Admins pair available donations with high-priority shelter requests without over-fulfillment.',
            },
            {
              step: '04. Volunteer Delivery',
              desc: 'Volunteers claim open routes, confirm pickup, and update shelter inventory upon verified drop-off.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl border border-[#DCE9F8] bg-white p-6">
              <h3 className="font-display text-base font-bold text-[#173D5B]">{item.step}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Donor, Shelter, Volunteer Feature Cards (Asymmetric Bento Layout) */}
      <section className="border-y border-[#DCE9F8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-[#D17149]">Built for Every Participant</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
                Dedicated workspaces for donors, shelters, and volunteers
              </h2>
            </div>
            <Link
              to="/login"
              className="text-sm font-semibold text-[#173D5B] underline decoration-[#E58B65] decoration-2 underline-offset-4 hover:text-[#1F4F75] whitespace-nowrap shrink-0"
            >
              Try Demo Portals
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#DCE9F8] bg-[#F7FAFF] p-8 lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#173D5B] text-white">
                  <Gift className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#173D5B]">For Donors</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Stop guessing which drop-off bin is open. Schedule a home pickup, track volunteer
                  assignment in real time, and see the exact shelter that received your winter gear.
                </p>
              </div>
              <div className="mt-6 pt-6 border-t border-[#DCE9F8]">
                <Link
                  to="/register?role=DONOR"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#173D5B] hover:text-[#D17149] transition-colors"
                >
                  <span>Start Donating</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE9F8] bg-[#F7FAFF] p-8 lg:col-span-4 flex flex-col justify-between">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E58B65] text-white">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#173D5B]">For Shelters & NGOs</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Broadcast exact item counts with Emergency, High, Medium, or Low urgency. Receive
                  matched deliveries directly into your live shelter inventory ledger.
                </p>
              </div>
              <div className="mt-6 pt-6 border-t border-[#DCE9F8]">
                <Link
                  to="/register?role=SHELTER"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#173D5B] hover:text-[#D17149] transition-colors"
                >
                  <span>Post Shelter Needs</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE9F8] bg-[#173D5B] p-8 text-white lg:col-span-3 flex flex-col justify-between">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-[#E58B65]">
                  <Truck className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold">For Volunteers</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#DCE9F8]">
                  Claim verified local pickup-to-shelter tasks with one click. No duplicate claims,
                  clear addresses, and instant status updates.
                </p>
              </div>
              <div className="mt-6 pt-6 border-t border-white/15">
                <Link
                  to="/register?role=VOLUNTEER"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#EDA485] hover:text-white transition-colors"
                >
                  <span>Join Volunteer Fleet</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Mission */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#DCE9F8] bg-[#EAF2FB] aspect-[4/3]">
              {!missionImgFailed ? (
                <img
                  src="/src/assets/images/mission_shelter_warmth_1797579355719.jpg"
                  alt="Neatly organized community shelter supply shelves stocked with warm wool blankets and winter parkas"
                  referrerPolicy="no-referrer"
                  onError={() => setMissionImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-8 text-[#173D5B]">
                  <ShieldCheck className="h-12 w-12" />
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#D17149]">Our Mission</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
              Closing the last-mile gap in winter humanitarian aid
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Every winter, thousands of clean coats and heavy blankets sit unused in neighborhood
              closets while nearby warming centers run short during sudden temperature drops. The
              bottleneck is rarely generosity—it is coordination.
            </p>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Blanket Run replaces scattered spreadsheets and unanswered phone lines with a single
              shared coordination ledger across donors, shelters, volunteers, and regional coordinators.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCE9F8] bg-white px-5 py-2.5 text-sm font-semibold text-[#173D5B] hover:border-[#173D5B] transition-colors"
              >
                <span>Read Our Story</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/impact"
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-[#173D5B] hover:text-[#D17149] transition-colors"
              >
                <span>Explore Live Impact Analytics</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="border-t border-[#DCE9F8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#D17149]">Field Impact Stories</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#173D5B]">
                Verified relief when cold fronts arrive overnight
              </h2>

              <div className="mt-8 space-y-6">
                <article className="rounded-xl border border-[#DCE9F8] bg-[#F7FAFF] p-6">
                  <p className="text-xs font-medium text-slate-500">
                    Harbor Hope Winter Shelter · Boston, MA · 48-hour freeze response
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    “Before Blanket Run, we spent hours calling around when our overnight cots filled
                    during December storms. Last week we flagged an Emergency request for 12 thermal
                    blankets at 8 AM—two local donors were matched by noon and a volunteer delivered
                    everything before our 5 PM intake.”
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#173D5B]">
                    Clara Morales, Intake Director at Harbor Hope Winter Shelter
                  </p>
                </article>

                <article className="rounded-xl border border-[#DCE9F8] bg-[#F7FAFF] p-6">
                  <p className="text-xs font-medium text-slate-500">
                    North Star Community Refuge · Chicago, IL · 24 outreach kits delivered
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    “Knowing the exact item count arriving—and seeing it auto-logged into our shelter
                    inventory the moment the volunteer completes drop-off—eliminated double counting
                    for our night staff.”
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#173D5B]">
                    Samuel Okafor, Operations Lead at North Star Community Refuge
                  </p>
                </article>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#DCE9F8] bg-[#EAF2FB] aspect-[4/3]">
                {!storyImgFailed ? (
                  <img
                    src="/src/assets/images/story_community_drive_1797579356602.jpg"
                    alt="Volunteer receiving bundled warm blankets from a neighborhood donor on a snowy morning street"
                    referrerPolicy="no-referrer"
                    onError={() => setStoryImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-8 text-[#173D5B]">
                    <HeartHandshake className="h-12 w-12" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#EAF2FB] py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#173D5B] sm:text-4xl">
            Every blanket and winter coat reaches a real person in need
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
            Create an account to pledge winter essentials, register your shelter’s urgent inventory
            needs, or sign in with our interactive demo roles to walk through the complete workflow.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register?role=DONOR"
              className="rounded-lg bg-[#173D5B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
            >
              Create Free Account
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-[#173D5B] bg-white px-6 py-3 text-sm font-semibold text-[#173D5B] hover:bg-[#F7FAFF] transition-colors"
            >
              Sign In to Demo Workspace
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
