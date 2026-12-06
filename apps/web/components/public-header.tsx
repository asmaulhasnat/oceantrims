'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiArrowUpRight } from 'react-icons/fi';
import { Brand } from './brand';

export function PublicHeader({
  brand,
}: {
  brand?: { name?: string; tagline?: string; logoUrl?: string };
}) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:gap-6 sm:px-6 md:px-12">
        <Link href="/" aria-label="Ocean Trims home" className="inline-flex shrink-0 items-center">
          <Brand priority compact logoUrl={brand?.logoUrl} name={brand?.name} />
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-3 text-xs font-medium sm:gap-6 md:gap-8">
          <Link
            href="/"
            className={`whitespace-nowrap transition-colors ${pathname === '/' ? 'text-brand-teal' : 'text-muted hover:text-ink'}`}
          >
            Home
          </Link>
          <Link
            href="/productscategory"
            className={`whitespace-nowrap transition-colors ${pathname?.startsWith('/productscategory') || pathname?.startsWith('/products') ? 'text-brand-teal' : 'text-muted hover:text-ink'}`}
          >
            Collection
          </Link>
          <Link
            href="/contact"
            className={`whitespace-nowrap transition-colors ${pathname?.startsWith('/contact') ? 'text-brand-teal' : 'text-muted hover:text-ink'}`}
          >
            Contact
          </Link>
          <Link
            href="/login"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-sm border border-line bg-white px-3.5 py-2 text-[11px] font-semibold text-ink transition-colors hover:border-ink sm:inline-flex"
          >
            Staff portal <FiArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
