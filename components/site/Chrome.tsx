'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Logo from './Logo';
import { site } from '@/lib/content';

const nav = [['/', 'मुख्यपृष्ठ'], ['/about', 'रुपालींविषयी'], ['/courses', 'कोर्स'], ['/blog', 'लेख'], ['/contact', 'संपर्क']];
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
      <a className="skip" href="#main">थेट मजकुराकडे जा</a>
      <header className={`top${open ? ' open' : ''}`}><div className="wrap">
        <Link className="brand" href="/"><Logo /><span>Rise With Rupali</span></Link>
        <button className="menu" type="button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'बंद करा' : 'मेनू'}</button>
        <nav id="nav" aria-label="मुख्य मेनू">
          {nav.map(([h, t]) => <Link key={h} href={h} aria-current={on(h) ? 'page' : undefined}>{t}</Link>)}
          {session ? (
            <Link className="btn small" href={session.user.role === 'owner' ? '/admin' : '/my-courses'}>{session.user.role === 'owner' ? 'ॲडमिन' : 'माझे कोर्स'}</Link>
          ) : (
            <><Link href="/login" aria-current={path === '/login' ? 'page' : undefined}>लॉगिन</Link><Link className="btn small" href="/courses">कोर्स पाहा</Link></>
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
        <p>मुलांना समजून घेत, प्रेमाने वाढवू इच्छिणाऱ्या मराठी पालकांसाठी.</p></div>
      <nav aria-label="तळटीप मेनू">{nav.slice(1).map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/my-courses">माझे कोर्स</Link></nav>
      <address><a href={`tel:${site.tel}`}>{site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a><a href={site.instagram}>इन्स्टाग्राम</a><span>सांगली, महाराष्ट्र</span></address>
      <p className="legal"><span>© २०२६ Rise With Rupali. सर्व हक्क राखीव.</span><Link href="/privacy">गोपनीयता धोरण</Link><Link href="/terms">अटी आणि नियम</Link></p>
    </div></footer>
  );
}
