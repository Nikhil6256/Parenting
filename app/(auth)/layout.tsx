import { Suspense } from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="auth"><div className="wrap"><Suspense fallback={<p className="wait">उघडत आहे…</p>}>{children}</Suspense>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/site/kutumb.jpg" alt="सोफ्यावर एकत्र बसलेले आई, बाबा आणि मूल" width={1200} height={833} /></div></section>
  );
}
