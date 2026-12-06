import Link from 'next/link';

type SiteFooterProps = {
  links: Array<{ label: string; href: string }>;
  className?: string;
};

export function SiteFooter({ links, className = '' }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className={`flex min-h-12 items-center border-t border-slate-200/80 bg-[#FAF9F7] px-6 py-2 md:px-12 ${className}`}>
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-6 text-[11px] leading-4 text-slate-500">
        <p className="text-left">
          © {year}{' '}
          <a href="https://www.oceantrims.com" className="font-semibold text-slate-700 hover:text-[#0E6BA8]">
            OCEAN TRIMS
          </a>
          {' '}— Export-grade garment accessories. All rights reserved.
        </p>
        <nav aria-label="Footer navigation" className="ml-auto flex items-center justify-end gap-6 text-right">
          {links.map((link, index) => (
            <Link key={`${link.href}-${index}`} href={link.href} className="transition-colors hover:text-[#0E6BA8]">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
