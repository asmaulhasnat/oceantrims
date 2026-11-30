'use client';
import { Button } from '../components/ui';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl px-6 py-24"><p className="mb-5 text-xs uppercase tracking-widest text-muted">Ocean Trims</p><h1 className="font-serif text-4xl">We couldn’t load this page.</h1><p className="my-6 text-sm leading-7 text-muted">The service may be temporarily unavailable. Please try again shortly.</p><Button onClick={reset}>Try again</Button></main>;
}
