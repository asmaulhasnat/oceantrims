import { publicPath } from '../lib/public-path';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Ocean Trims — Thoughtful details. Distinctive identity.', template: '%s — Ocean Trims' },
  description: 'Meet Ocean Trims. Explore the details that bring your brand together.',
  icons: { icon: publicPath('/assets/oceantrims-symbol.png') },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
