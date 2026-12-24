'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import Logo from '@/components/site/Logo';

export default function UserBar() {
  const path = usePathname() || '';
  const { data } = useSession();
  const at = (h: string) => (path.startsWith(h) ? 'page' : undefined);
  return (
    <header className="desk-top"><div className="wrap">
      <Link className="brand" href="/"><Logo /><span>Rise With Rupali</span></Link>
      <nav aria-label="माझे खाते">
        <Link href="/my-courses" aria-current={at('/my-courses')}>माझे कोर्स</Link>
        <Link href="/profile" aria-current={at('/profile')}>माझी माहिती</Link>
        {data?.user?.role === 'owner' && <Link href="/admin">ॲडमिन</Link>}
        <button type="button" onClick={() => signOut({ callbackUrl: '/' })}>बाहेर पडा</button>
      </nav>
    </div></header>
  );
}
