import { Suspense } from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="auth"><div className="wrap"><Suspense fallback={<p className="wait">Loading…</p>}>{children}</Suspense>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/site/kutumb.jpg" alt="Mother, father and child sitting together on a sofa" width={1200} height={833} /></div></section>
  );
}
