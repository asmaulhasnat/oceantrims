'use client';

import { useState } from 'react';
import { Eye, MessageSquare, Search, Trash2, X } from 'lucide-react';
import { api } from '../lib/client-api';
import { Badge, Button, Feedback, Field, Input, SectionHeading, Select, Textarea } from './ui';
import { Modal } from './modal';

export interface InquiryRow {
  id: string;
  reference: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  topic: string;
  categories: string[];
  message: string;
  status: 'NEW' | 'IN_PROGRESS' | 'COMPLETED';
  adminNote: string | null;
  createdAt: string;
}

export function InquiryManager({ initialInquiries }: { initialInquiries: InquiryRow[] }) {
  const [items, setItems] = useState<InquiryRow[]>(initialInquiries);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [active, setActive] = useState<InquiryRow | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<'NEW' | 'IN_PROGRESS' | 'COMPLETED'>('NEW');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const filtered = items.filter((item) => {
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const hay = `${item.reference} ${item.name} ${item.company || ''} ${item.email} ${item.topic}`.toLowerCase();
    return matchesStatus && hay.includes(query.toLowerCase());
  });

  function openDetail(row: InquiryRow) {
    setActive(row);
    setStatusDraft(row.status);
    setNoteDraft(row.adminNote || '');
    setError('');
  }

  async function saveUpdate() {
    if (!active) return;
    setBusy(true);
    setError('');
    try {
      const updated = await api<InquiryRow>(`admin/inquiries/${active.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: statusDraft, adminNote: noteDraft }),
      });
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
      setActive(updated);
      setNotice(`Updated inquiry ${updated.reference}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update inquiry');
    } finally {
      setBusy(false);
    }
  }

  async function deleteInquiry(row: InquiryRow) {
    if (!window.confirm(`Delete inquiry ${row.reference} from ${row.name}?`)) return;
    setBusy(true);
    setError('');
    try {
      await api(`admin/inquiries/${row.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((it) => it.id !== row.id));
      if (active?.id === row.id) setActive(null);
      setNotice(`Deleted inquiry ${row.reference}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete inquiry');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SectionHeading
        eyebrow="CONTACT & SAMPLE KIT DESK / INQUIRIES"
        title="Sample kit & quote requests."
        description="Manage incoming customer inquiries, track sample kit progress, record internal notes, or remove spam."
      />

      {notice ? (
        <div className="mb-5 flex items-start justify-between bg-sage">
          <Feedback message={notice} />
          <button className="p-4 text-muted" onClick={() => setNotice('')} aria-label="Dismiss notification">
            <X size={14} />
          </button>
        </div>
      ) : null}
      {error && !active ? <div className="mb-5"><Feedback message={error} error /></div> : null}

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-3.5 text-muted" size={15} />
          <Input
            placeholder="Search reference, name, company, email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-3">
          <p className="text-[10px] text-muted">{filtered.length} of {items.length} inquiries</p>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
            <option value="ALL">All statuses</option>
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </Select>
        </div>
      </div>

      {filtered.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-160 border-collapse text-left">
            <thead className="text-[9px] uppercase tracking-[.12em] text-muted">
              <tr className="border-b border-line">
                <th className="py-4 pr-4 font-medium">Ref</th>
                <th className="px-4 font-medium">Requester</th>
                <th className="px-4 font-medium">Topic</th>
                <th className="px-4 font-medium">Status</th>
                <th className="px-4 font-medium">Received</th>
                <th className="text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-line transition-colors hover:bg-white/60">
                  <td className="py-4 pr-4 font-mono text-xs font-semibold text-ink">{row.reference}</td>
                  <td className="px-4">
                    <p className="text-xs font-medium text-ink">{row.name}{row.company ? ` · ${row.company}` : ''}</p>
                    <p className="text-[11px] text-muted">{row.email}{row.phone ? ` · ${row.phone}` : ''}</p>
                  </td>
                  <td className="px-4 text-xs text-muted">{row.topic}</td>
                  <td className="px-4">
                    <Badge active={row.status === 'COMPLETED'}>
                      {row.status === 'NEW' ? 'New' : row.status === 'IN_PROGRESS' ? 'In Progress' : 'Completed'}
                    </Badge>
                  </td>
                  <td className="px-4 text-[11px] text-muted">
                    {new Date(row.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openDetail(row)}
                        className="p-2.5 text-muted hover:bg-sage hover:text-ink"
                        title="View & manage"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteInquiry(row)}
                        className="p-2.5 text-muted hover:bg-red-50 hover:text-red-700"
                        title="Delete inquiry"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex min-h-72 flex-col items-center justify-center border-b border-line px-6 py-12 text-center">
          <MessageSquare size={30} strokeWidth={1} className="mb-4 text-muted/50" />
          <p className="font-[var(--font-display)] text-xl font-semibold tracking-tight">No inquiries yet.</p>
          <p className="mt-2 text-xs text-muted">Sample kit and contact requests submitted on /contact will appear here.</p>
        </div>
      )}

      {active ? (
        <Modal title={active.name} subtitle={`INQUIRY ${active.reference}`} onClose={() => setActive(null)} busy={busy}>
          <div className="space-y-4 text-xs">
            <div className="grid gap-3 border-b border-line pb-4 sm:grid-cols-2">
              <div><p className="text-[10px] uppercase text-muted">Company</p><p className="mt-0.5 font-medium">{active.company || '—'}</p></div>
              <div><p className="text-[10px] uppercase text-muted">Topic</p><p className="mt-0.5 font-medium">{active.topic}</p></div>
              <div><p className="text-[10px] uppercase text-muted">Email</p><p className="mt-0.5 font-medium">{active.email}</p></div>
              <div><p className="text-[10px] uppercase text-muted">Phone</p><p className="mt-0.5 font-medium">{active.phone || '—'}</p></div>
            </div>
            {active.categories.length > 0 ? (
              <div>
                <p className="text-[10px] uppercase text-muted">Categories of Interest</p>
                <p className="mt-1 font-medium">{active.categories.join(' · ')}</p>
              </div>
            ) : null}
            <div>
              <p className="text-[10px] uppercase text-muted">Message / Specifications</p>
              <p className="mt-1 whitespace-pre-wrap rounded-sm border border-line bg-white p-3 leading-relaxed">{active.message}</p>
            </div>
            <Field label="Status">
              <Select value={statusDraft} onChange={(e) => setStatusDraft(e.target.value as 'NEW' | 'IN_PROGRESS' | 'COMPLETED')}>
                <option value="NEW">New</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </Select>
            </Field>
            <Field label="Internal Admin Note">
              <Textarea rows={3} value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Sample kit tracking number, merchandising follow-up…" />
            </Field>
            {error ? <Feedback message={error} error /> : null}
            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <button type="button" onClick={() => setActive(null)} className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50">Close</button>
              <Button type="button" onClick={saveUpdate} disabled={busy}>{busy ? 'Saving…' : 'Save status'}</Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
