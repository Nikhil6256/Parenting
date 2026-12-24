'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { signIn, getSession } from 'next-auth/react';
import Form, { Field, safeBack } from '@/components/site/Form';

export default function LoginPage() {
  const query = useSearchParams();
  const back = query.get('callbackUrl');
  const login = async (v: Record<string, string>) => {
    const r = await signIn('credentials', { email: v.email, password: v.password, redirect: false });
    if (!r || r.error) throw new Error('ईमेल किंवा पासवर्ड चुकीचा आहे.');
    const s = await getSession();
    const owner = s?.user?.role === 'owner';
    const to = safeBack(back);
    // Each person lands on their own dashboard; a parent is never sent to an admin address.
    window.location.href = owner ? (to.startsWith('/admin') ? to : '/admin') : to && !to.startsWith('/admin') ? to : '/my-courses';
  };
  return (
    <Form submit="लॉगिन करा" busy="लॉगिन करत आहे…" onSend={login}
      after={<p className="tiny"><Link href="/forgot-password">पासवर्ड विसरलात?</Link><br />खाते नाही? <Link href={`/signup${back ? `?callbackUrl=${encodeURIComponent(back)}` : ''}`}>नवीन खाते उघडा</Link></p>}>
      <h1>लॉगिन करा</h1><p>{query.get('error') === 'AccessDenied' ? 'ते पान फक्त ॲडमिनसाठी आहे. ॲडमिन खात्याने लॉगिन करा.' : 'तुमचे कोर्स पाहण्यासाठी ईमेल आणि पासवर्ड लिहा.'}</p>
      <Field id="email" label="ईमेल पत्ता" type="email" autoComplete="email" />
      <Field id="password" label="पासवर्ड" type="password" autoComplete="current-password" />
    </Form>
  );
}
