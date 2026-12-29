'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Logo from '@/components/site/Logo';

const items = [['/admin', 'Overview'], ['/admin/courses', 'Courses'], ['/admin/orders', 'Orders'], ['/admin/customers', 'Parents'], ['/admin/comments', 'Comments'], ['/admin/blog', 'Articles']];

export default function Side() {
  const path = usePathname() || '';
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const on = (h: string) => (h === '/admin' ? path === h : path.startsWith(h));
  return (
    <div className={`side${open ? ' open' : ''}`}>
      <Link className="brand" href="/admin"><Logo /><span>Rupali Admin</span></Link>
      <button className="menu" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav aria-label="Admin menu">{items.map(([h, t]) => <Link key={h} href={h} aria-current={on(h) ? 'page' : undefined}>{t}</Link>)}</nav>
      <nav className="low" aria-label="Account"><Link href="/">View website</Link><Link href="/profile">My profile</Link><button type="button" onClick={() => signOut({ callbackUrl: '/' })}>Log out</button></nav>
    </div>
  );
}
