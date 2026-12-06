'use client';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Brand } from './brand';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LayoutGrid, Package, Users, Settings2, LogOut, ChevronRight, ChevronDown, Menu, X, Printer, SlidersHorizontal, MessageSquare } from 'lucide-react';
import type { User } from '../lib/types';
import { api } from '../lib/client-api';
import { hasPermission } from '../lib/rbac';

const links = [
  { href: '/admin', label: 'Overview', icon: LayoutGrid, permission: 'overview.view' },
  { href: '/admin/products', label: 'Product library', icon: Package, permission: 'products.read' },
  { href: '/admin/content', label: 'Site content & UI', icon: SlidersHorizontal, permission: 'content.manage' },
  { href: '/admin/inquiries', label: 'Inquiries', icon: MessageSquare, permission: 'inquiries.read' },
  { href: '/admin/stickers', label: 'Sticker studio', icon: Printer, permission: 'stickers.print' },
  { href: '/admin/team', label: 'Users & roles', icon: Users, permission: 'users.read' },
  { href: '/admin/settings', label: 'Account settings', icon: Settings2 },
];

export function AdminShell({ user, children }: { user: User; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  const active = links.find(link => link.href === pathname);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => { setDesktop(media.matches); if (media.matches) setOpen(false); };
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!open || desktop) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', escape);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', escape); previousFocus?.focus(); };
  }, [open, desktop]);
  useEffect(() => {
    if (!userMenuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) setUserMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setUserMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => { window.removeEventListener('mousedown', onPointerDown); window.removeEventListener('keydown', onKeyDown); };
  }, [userMenuOpen]);
  async function logout() {
    setSigningOut(true); setError('');
    try { await api('auth/logout', { method: 'POST' }); router.replace('/login'); router.refresh(); }
    catch { setError('Unable to sign out. Please try again.'); setSigningOut(false); }
  }
  return <div className="min-h-svh bg-canvas print:min-h-0 print:bg-white">
    {open && <button className="fixed inset-0 z-30 bg-black/30 lg:hidden" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside inert={!open && !desktop} aria-hidden={!open && !desktop} className={`fixed inset-y-0 left-0 z-40 flex w-62 flex-col bg-charcoal text-canvas transition-transform motion-reduce:transition-none lg:translate-x-0 print:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <button ref={closeRef} type="button" className="absolute right-1 top-1 p-2 text-white/50 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={15} /></button>
      <div className="px-5 pt-8"><Link href="/" className="flex justify-center bg-canvas px-3 py-5" aria-label="Ocean Trims website"><Brand compact /></Link><div className="mb-9 mt-5 flex justify-between px-2 text-[9px] tracking-[.17em] text-white/40"><span>THE WORKSPACE</span><span>OT / 01</span></div></div>
      <nav aria-label="Admin navigation" className="space-y-1 px-4">
        {links.filter(link => hasPermission(user, link.permission)).map(link => <Link onClick={() => setOpen(false)} href={link.href} key={link.href} aria-current={pathname === link.href ? 'page' : undefined} className={`flex items-center gap-3 rounded-sm px-4 py-3.5 text-xs transition-colors ${pathname === link.href ? 'bg-accent text-white' : 'text-white/55 hover:bg-white/5 hover:text-white'}`}><link.icon size={17} strokeWidth={1.5} />{link.label}{pathname === link.href && <ChevronRight size={13} className="ml-auto" />}</Link>)}
      </nav>
      <div className="mx-7 mt-10 border-t border-white/10 pt-6"><Link href="/productscategory" target="_blank" rel="noreferrer" className="flex items-center justify-between text-[11px] text-white/45 hover:text-white">View live catalogue<ArrowUpRight size={15} /></Link></div>
      <div className="mt-auto p-7"><p className="mb-4 text-[9px] tracking-[.18em] text-white/25">IT’S ALL IN THE DETAILS.</p><div className="flex items-center gap-3 border-t border-white/10 pt-5"><div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-xs text-accent">{user.name.split(' ').map(p => p[0]).slice(0, 2).join('')}</div><div className="min-w-0"><p className="truncate text-xs">{user.name}</p><p className="mt-1 text-[10px] text-white/40">{user.role === 'SUPER_ADMIN' ? 'Super admin' : user.customRole?.name || 'Admin'}</p></div><button onClick={logout} disabled={signingOut} aria-label="Sign out" title="Sign out" className="ml-auto p-2 text-white/40 hover:text-white"><LogOut size={15} /></button></div>{error && <p role="alert" className="mt-3 text-xs text-red-200">{error}</p>}</div>
    </aside>
    <div inert={open && !desktop} className="lg:pl-62 print:pl-0">
      <header className="flex h-19 items-center justify-between gap-4 border-b border-line bg-white/50 px-6 md:px-10 print:hidden">
        <div className="flex items-center gap-4"><button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Open navigation">{open ? <X size={20} /> : <Menu size={20} />}</button><p className="flex items-center gap-3 text-[11px]"><span className="hidden text-muted sm:inline">Workspace</span><ChevronRight size={12} className="hidden text-muted/50 sm:block" /><span>{active?.label || 'Workspace'}</span></p></div>
        <div className="relative" ref={userMenuRef}>
          <button type="button" onClick={() => setUserMenuOpen(value => !value)} aria-expanded={userMenuOpen} aria-haspopup="menu" className="flex items-center gap-3 rounded-sm border border-line bg-white px-3 py-2 text-left transition-colors hover:border-ink">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-charcoal text-[10px] font-medium text-accent">{user.name.split(' ').map(p => p[0]).slice(0, 2).join('')}</span>
            <span className="hidden sm:block"><span className="block text-xs font-medium leading-none text-ink">{user.name}</span><span className="mt-1 flex items-center gap-1.5 text-[9px] uppercase tracking-[.12em] text-muted"><span className="size-1.5 rounded-full bg-[#778e4d]" />{user.role === 'SUPER_ADMIN' ? 'Super admin' : user.customRole?.name || 'Admin'}</span></span>
            <ChevronDown size={14} className="text-muted" />
          </button>
          {userMenuOpen && <div role="menu" className="absolute right-0 z-50 mt-2 w-60 border border-line bg-white p-2 shadow-lg">
            <div className="border-b border-line px-3 py-2.5">
              <p className="truncate text-xs font-medium text-ink">{user.name}</p>
              <p className="mt-0.5 truncate text-[11px] text-muted">{user.email}</p>
            </div>
            <div className="py-1">
              {hasPermission(user, 'users.read') && <Link role="menuitem" href="/admin/team" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-xs text-ink hover:bg-sage"><Users size={14} className="text-muted" />Users &amp; roles</Link>}
              <Link role="menuitem" href="/admin/settings" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-xs text-ink hover:bg-sage"><Settings2 size={14} className="text-muted" />Profile &amp; password</Link>
            </div>
            <div className="border-t border-line pt-1">
              <button role="menuitem" type="button" onClick={logout} disabled={signingOut} className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-red-700 hover:bg-red-50"><LogOut size={14} />{signingOut ? 'Signing out…' : 'Sign out'}</button>
            </div>
          </div>}
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-375 p-6 pb-16 md:p-10 xl:p-12 print:m-0 print:max-w-none print:p-0">{children}</main>
    </div>
  </div>;
}
