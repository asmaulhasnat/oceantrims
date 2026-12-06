'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

type ModalProps = {
  title: string;
  subtitle: string;
  onClose: () => void;
  busy?: boolean;
  variant?: 'default' | 'product';
  children: ReactNode;
};

export function Modal({
  title,
  subtitle,
  onClose,
  busy = false,
  variant = 'default',
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const isProduct = variant === 'product';

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className={`m-auto max-h-[90svh] w-[calc(100%-2rem)] overflow-y-auto text-ink shadow-2xl ${
        isProduct
          ? 'max-w-xl rounded-3xl border border-white/80 bg-[#F2F5FF] backdrop:bg-slate-900/30 backdrop:backdrop-blur-sm'
          : 'max-w-2xl rounded-sm border border-line bg-canvas backdrop:bg-charcoal/40'
      }`}
    >
      <div className={`flex items-start justify-between gap-6 ${isProduct ? 'px-5 pb-2 pt-5 md:px-7 md:pt-7' : 'border-b border-line p-6 md:px-8'}`}>
        <div>
          <p className={`mb-1.5 text-[9px] uppercase tracking-[.16em] text-muted ${isProduct ? 'text-[#6978A4]' : 'mb-2'}`}>
            {subtitle}
          </p>
          <h2 id={titleId} className={`font-[var(--font-display)] font-semibold tracking-tight ${isProduct ? 'text-xl' : 'text-2xl'}`}>
            {title}
          </h2>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close dialog"
          className={`shrink-0 p-2 text-muted transition hover:text-ink disabled:opacity-50 ${isProduct ? 'rounded-full bg-white/80 shadow-sm' : ''}`}
        >
          <X size={18} />
        </button>
      </div>
      <div className={isProduct ? 'px-5 pb-5 pt-3 md:px-7 md:pb-7' : 'p-6 md:p-8'}>{children}</div>
    </dialog>
  );
}
