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
      <nav aria-label="My account">
        <Link href="/my-courses" aria-current={at('/my-courses')}>My courses</Link>
        <Link href="/profile" aria-current={at('/profile')}>My profile</Link>
        {data?.user?.role === 'owner' && <Link href="/admin">Admin</Link>}
        <button type="button" onClick={() => signOut({ callbackUrl: '/' })}>Log out</button>
      </nav>
    </div></header>
  );
}
