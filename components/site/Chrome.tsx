'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Logo from './Logo';
import { site } from '@/lib/content';

const nav = [['/', 'Home'], ['/about', 'About Rupali'], ['/courses', 'Courses'], ['/blog', 'Articles'], ['/contact', 'Contact']];
// The dashboards and checkout bring their own top bar.
const ownBar = /^\/(admin|my-courses|profile|checkout)(\/|$)/;

export function Header() {
  const path = usePathname() || '/';
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  if (ownBar.test(path)) return null;
  const on = (h: string) => (h === '/' ? path === '/' : path.startsWith(h));
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`top${open ? ' open' : ''}`}><div className="wrap">
        <Link className="brand" href="/"><Logo /><span>Rise With Rupali</span></Link>
        <button className="menu" type="button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        <nav id="nav" aria-label="Main menu">
          {nav.map(([h, t]) => <Link key={h} href={h} aria-current={on(h) ? 'page' : undefined}>{t}</Link>)}
          {session ? (
            <Link className="btn small" href={session.user.role === 'owner' ? '/admin' : '/my-courses'}>{session.user.role === 'owner' ? 'Admin' : 'My courses'}</Link>
          ) : (
            <><Link href="/login" aria-current={path === '/login' ? 'page' : undefined}>Log in</Link><Link className="btn small" href="/courses">See the course</Link></>
          )}
        </nav>
      </div></header>
    </>
  );
}

export function Footer() {
  const path = usePathname() || '/';
  if (ownBar.test(path)) return null;
  return (
    <footer className="foot"><div className="wrap">
      <div><Link className="brand" href="/"><Logo /><span>Rise With Rupali</span></Link>
        <p>For Marathi parents who want to understand their children and raise them with love.</p></div>
      <nav aria-label="Footer menu">{nav.slice(1).map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/my-courses">My courses</Link></nav>
      <address><a href={`tel:${site.tel}`}>{site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a><a href={site.instagram}>Instagram</a><span>Sangli, Maharashtra</span></address>
      <p className="legal"><span>© 2026 Rise With Rupali. All rights reserved.</span><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms and conditions</Link></p>
    </div></footer>
  );
}
