'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiArrowUpRight } from 'react-icons/fi';
import { Brand } from './brand';

export function PublicHeader({
  brand,
  links = [
    { id: 'nav-home', label: 'Home', href: '/' },
    { id: 'nav-collection', label: 'Collection', href: '/productscategory' },
    { id: 'nav-contact', label: 'Contact', href: '/contact' },
  ],
}: {
  brand?: { name?: string; tagline?: string; logoUrl?: string };
  links?: Array<{ id: string; label: string; href: string }>;
}) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:gap-6 sm:px-6 md:px-12">
        <Link href="/" aria-label="Ocean Trims home" className="inline-flex shrink-0 items-center">
          <Brand priority compact logoUrl={brand?.logoUrl} name={brand?.name} />
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-3 text-xs font-medium sm:gap-6 md:gap-8">
          {links.map((item) => {
            const isActive = item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href.split('?')[0]);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`whitespace-nowrap transition-colors ${isActive ? 'text-brand-teal' : 'text-muted hover:text-ink'}`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/login"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-white px-3.5 py-2.5 text-[11px] font-semibold text-ink transition-colors hover:border-[#0E6BA8] hover:text-[#0E6BA8] sm:inline-flex"
          >
            Staff portal <FiArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
