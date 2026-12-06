'use client';
import { publicPath } from '../lib/public-path';


import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { Button, Feedback, Field, Input, Select, Textarea } from './ui';

const DEFAULT_TOPICS = ['Custom Sample Kit Request', 'Custom Mold & Logo Embossing', 'Bulk Order / Quote', 'General Inquiry'];
const DEFAULT_CATEGORIES = ['Brass Buttons & Fasteners', 'Metal & Vislon Zippers', 'Alloy Hardware & Badges', 'Custom Plating & Embossing'];

export function ContactForm({
  defaultTopic = 'sample-kit',
  inquiryTypes = DEFAULT_TOPICS,
  interestCategories = DEFAULT_CATEGORIES,
}: { defaultTopic?: string; inquiryTypes?: string[]; interestCategories?: string[] }) {
  const requestedTopic =
    defaultTopic === 'sample-kit'
      ? 'Custom Sample Kit Request'
      : defaultTopic === 'custom-mold'
        ? 'Custom Mold & Logo Embossing'
        : 'Bulk Order / Quote';

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(() => inquiryTypes.includes(requestedTopic) ? requestedTopic : inquiryTypes[0] || 'General Inquiry');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() => interestCategories[0] ? [interestCategories[0]] : []);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch(publicPath('/api/inquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          company,
          email,
          phone,
          topic,
          categories: selectedCategories,
          message,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; reference?: string; message?: string | string[]; error?: string };
      if (!res.ok || !data.ok) {
        const msg = Array.isArray(data.message) ? data.message.join('. ') : data.message || data.error;
        throw new Error(msg || 'Could not submit inquiry.');
      }
      setSubmittedRef(data.reference || 'OT-RECEIVED');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F7] p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF4FB] text-[#0E6BA8]">
          <CheckCircle2 size={24} />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-[#0E6BA8]">
          Reference: {submittedRef}
        </p>
        <h2 className="mt-2 font-[var(--font-display)] text-2xl font-semibold text-slate-950">
          Inquiry received
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          Thank you, <strong className="text-slate-900">{name}</strong>. Our merchandising &amp; sample team will review your {topic.toLowerCase()} and respond to <strong className="text-slate-900">{email}</strong> within 1 business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef('');
            setMessage('');
          }}
          className="mt-6 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#0E6BA8] hover:text-[#0E6BA8]"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full Name *">
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tariq Rahman"
          />
        </Field>
        <Field label="Company / Apparel Brand">
          <Input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. DenimWorks Ltd."
          />
        </Field>
        <Field label="Work Email *">
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
        </Field>
        <Field label="Phone / WhatsApp">
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1XXX-XXXXXX"
          />
        </Field>
      </div>

      <Field label="Inquiry Type">
        <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
          {inquiryTypes.filter(Boolean).map((inquiryType) => <option key={inquiryType} value={inquiryType}>{inquiryType}</option>)}
        </Select>
      </Field>

      <div className="space-y-2">
        <p className="text-xs font-medium text-ink">Trim Categories of Interest</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {interestCategories.filter(Boolean).map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <label
                key={cat}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs transition-colors ${
                  active
                    ? 'border-[#0E6BA8] bg-[#F0F7FC] font-medium text-slate-950'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleCategory(cat)}
                  className="size-3.5 accent-[#0E6BA8]"
                />
                <span>{cat}</span>
              </label>
            );
          })}
        </div>
      </div>

      <Field
        label="Specifications, Quantities & Shipping Address *"
        hint="Share plating finish, button/zipper size, logo requirements, or sample delivery address."
      >
        <Textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us which trim styles or custom sample kit you need..."
        />
      </Field>

      {error ? <Feedback message={error} error /> : null}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className="text-[11px] text-slate-500">
          Typical custom sample turnaround: <strong className="text-slate-800">7–10 business days</strong>
        </p>
        <Button type="submit" disabled={busy} className="text-sm">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
          {busy ? 'Sending request…' : 'Submit request'}
        </Button>
      </div>
    </form>
  );
}
