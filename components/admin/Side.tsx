'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Logo from '@/components/site/Logo';

const items = [['/admin', 'आढावा'], ['/admin/courses', 'कोर्स'], ['/admin/orders', 'ऑर्डर'], ['/admin/customers', 'पालक'], ['/admin/blog', 'लेख']];

export default function Side() {
  const path = usePathname() || '';
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const on = (h: string) => (h === '/admin' ? path === h : path.startsWith(h));
  return (
    <div className={`side${open ? ' open' : ''}`}>
      <Link className="brand" href="/admin"><Logo /><span>Rupali ॲडमिन</span></Link>
      <button className="menu" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'बंद करा' : 'मेनू'}</button>
      <nav aria-label="ॲडमिन मेनू">{items.map(([h, t]) => <Link key={h} href={h} aria-current={on(h) ? 'page' : undefined}>{t}</Link>)}</nav>
      <nav className="low" aria-label="खाते"><Link href="/">वेबसाईट पाहा</Link><Link href="/profile">माझी माहिती</Link><button type="button" onClick={() => signOut({ callbackUrl: '/' })}>बाहेर पडा</button></nav>
    </div>
  );
}
