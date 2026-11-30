'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Brand } from './brand';

export function PublicHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-6 md:px-12">
        <Link href="/" aria-label="Ocean Trims home" className="inline-flex items-center">
          <Brand priority compact />
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-6 text-xs font-medium md:gap-8">
          <Link
            href="/"
            className={`transition-colors ${pathname === '/' ? 'text-brand-teal' : 'text-muted hover:text-ink'}`}
          >
            Home
          </Link>
          <Link
            href="/products"
            className={`transition-colors ${pathname?.startsWith('/products') ? 'text-brand-teal' : 'text-muted hover:text-ink'}`}
          >
            Collection
          </Link>
          <Link
            href="/contact"
            className={`transition-colors ${pathname?.startsWith('/contact') ? 'text-brand-teal' : 'text-muted hover:text-ink'}`}
          >
            Contact
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-white px-3.5 py-2 text-[11px] font-semibold text-ink transition-colors hover:border-ink"
          >
            Staff portal <ArrowUpRight size={13} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
