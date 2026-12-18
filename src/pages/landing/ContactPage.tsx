import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { validateEmail } from '../../utils/formatters';

export function ContactPage() {
  const { submitContactMessage } = useApp();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!validateEmail(email)) next.email = 'Please enter a valid email address.';
    if (subject.trim().length < 3) next.subject = 'Please enter a brief subject.';
    if (message.trim().length < 10) next.message = 'Message must be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    submitContactMessage({
      name: name.trim(),
      email: email.trim(),
      organization: organization.trim() || undefined,
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubmitted(true);
    showToast('Message received', 'A regional coordinator will follow up shortly.');
  };

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#D17149]">Coordinator Desk</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#173D5B]">
              Get in touch with Blanket Run
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Whether you are onboarding a winter shelter, organizing a corporate coat drive, or
              volunteering a cargo van for cold-weather deliveries, our coordination team is ready
              to help.
            </p>

            <div className="mt-8 space-y-5 rounded-2xl border border-[#DCE9F8] bg-white p-6">
              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 text-[#E58B65]" />
                <div>
                  <p className="text-sm font-semibold text-[#173D5B]">Coordination Email</p>
                  <p className="text-sm text-slate-600">coordinators@blanketrun.org</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 text-[#E58B65]" />
                <div>
                  <p className="text-sm font-semibold text-[#173D5B]">Emergency Shelter Dispatch</p>
                  <p className="text-sm font-mono text-slate-600 tabular-nums">(617) 555-0190</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 text-[#E58B65]" />
                <div>
                  <p className="text-sm font-semibold text-[#173D5B]">Regional Hub</p>
                  <p className="text-sm text-slate-600">440 Harrison Ave, Suite 210, Boston, MA 02118</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#DCE9F8] bg-white p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold text-[#173D5B]">
                    Thank you for reaching out
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                    Your inquiry has been logged in the Blanket Run demo store. A regional
                    coordinator typically responds within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setName('');
                      setEmail('');
                      setOrganization('');
                      setSubject('');
                      setMessage('');
                      setErrors({});
                      setSubmitted(false);
                    }}
                    className="mt-6 rounded-lg bg-[#173D5B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F4F75] transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#173D5B]">Send a Message</h2>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Maya Lin"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                      />
                      {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="maya@example.org"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                      />
                      {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-org" className="block text-sm font-medium text-slate-700">
                        Shelter / Organization (Optional)
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Community Warming Center"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700">
                        Subject *
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Bulk blanket drive coordination"
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                      />
                      {errors.subject && <p className="mt-1 text-xs text-rose-600">{errors.subject}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share details about your shelter needs, group donation, or volunteer availability..."
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#173D5B] focus:outline-none focus:ring-2 focus:ring-[#173D5B]/15"
                    />
                    {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto rounded-lg bg-[#E58B65] px-6 py-3 text-sm font-semibold text-white hover:bg-[#D17149] transition-colors"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
