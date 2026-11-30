import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

export const inputClass = 'w-full rounded-sm border border-line bg-white px-3.5 py-3 text-sm text-ink transition-colors placeholder:text-muted/60 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink disabled:bg-canvas';
export const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-ink px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-charcoal disabled:opacity-50';

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) { return <button className={`${buttonClass} ${className}`} {...props} />; }
export function Input(props: InputHTMLAttributes<HTMLInputElement>) { return <input {...props} className={`${inputClass} ${props.className || ''}`} />; }
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className={`${inputClass} ${props.className || ''}`} />; }
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...props} className={`${inputClass} ${props.className || ''}`} />; }
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="grid gap-2 text-xs font-medium text-ink">{label}{children}{hint && <span className="text-[11px] font-normal leading-5 text-muted">{hint}</span>}</label>;
}
export function Feedback({ message, error = false }: { message: string; error?: boolean }) {
  return message ? <p role={error ? 'alert' : 'status'} className={`border-l-2 px-4 py-3 text-xs leading-6 ${error ? 'border-red-600 bg-red-50 text-red-800' : 'border-ink bg-sage text-ink'}`}>{message}</p> : null;
}
export function Badge({ children, active = true }: { children: ReactNode; active?: boolean }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${active ? 'bg-[#e9efde] text-[#496131]' : 'bg-[#eeece5] text-[#817662]'}`}><span className={`size-1.5 rounded-full ${active ? 'bg-[#718d45]' : 'bg-[#ac9a79]'}`} />{children}</span>;
}
export function SectionHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="mb-9 flex flex-wrap items-end justify-between gap-5"><div><p className="mb-3 text-[10px] font-medium uppercase tracking-[.18em] text-muted">{eyebrow}</p><h1 className="font-[var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted">{description}</p></div>{action}</div>;
}
