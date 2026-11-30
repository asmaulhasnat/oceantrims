'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({ title, subtitle, onClose, busy = false, children }: { title: string; subtitle: string; onClose: () => void; busy?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => dialog?.close(); }, []);
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }} className="m-auto max-h-[90svh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-sm border border-line bg-canvas p-0 text-ink shadow-2xl backdrop:bg-charcoal/40">
    <div className="flex items-start justify-between gap-6 border-b border-line p-6 md:px-8"><div><p className="mb-2 text-[9px] uppercase tracking-[.16em] text-muted">{subtitle}</p><h2 id={titleId} className="font-[var(--font-display)] text-2xl font-semibold tracking-tight">{title}</h2></div><button type="button" disabled={busy} onClick={onClose} aria-label="Close dialog" className="p-2 text-muted hover:text-ink"><X size={19} /></button></div>
    <div className="p-6 md:p-8">{children}</div>
  </dialog>;
}
