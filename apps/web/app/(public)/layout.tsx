import type { ReactNode } from 'react';
import { PublicHeader } from '../../components/public-header';
import { SiteFooter } from '../../components/site-footer';
import { getPublicSiteContent } from '../../lib/site-content';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const site = await getPublicSiteContent();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F7]">
      <PublicHeader brand={site.brand} links={site.header.links} />
      <div className="flex flex-1 flex-col">{children}</div>
      <SiteFooter links={site.footer.links} />
    </div>
  );
}
