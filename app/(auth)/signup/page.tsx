'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Form, { Field, api, safeBack } from '@/components/site/Form';

export default function SignupPage() {
  const back = useSearchParams().get('callbackUrl');
  const opened = useRef(0);
  useEffect(() => { opened.current = performance.now(); }, []);
  const signup = async (v: Record<string, string>) => {
    await api('/api/auth/signup', 'POST', { name: v.name, email: v.email, password: v.password, fax: v.fax, ms: Math.round(performance.now() - opened.current) });
    const r = await signIn('credentials', { email: v.email, password: v.password, redirect: false });
    window.location.href = r?.error ? '/login' : safeBack(back) || '/my-courses';
  };
  return (
    <Form submit="Create account" busy="Creating your account…" onSend={signup}
      after={<p className="tiny">By creating an account you agree to our <Link href="/terms">terms</Link> and <Link href="/privacy">privacy policy</Link>.<br />Already have an account? <Link href={`/login${back ? `?callbackUrl=${encodeURIComponent(back)}` : ''}`}>Log in</Link></p>}>
      <h1>Create an account</h1><p>Create an account first to start the course. It takes one minute.</p>
      <Field id="name" label="Your name" autoComplete="name" minLength={2} />
      <Field id="email" label="Email address" type="email" autoComplete="email" />
      <Field id="password" label="Password" type="password" autoComplete="new-password" minLength={6} aria-describedby="hint" />
      <p className="tiny" id="hint">At least 6 characters.</p>
      <Field id="confirmPassword" label="Type the password again" type="password" autoComplete="new-password" />
      {/* Hidden from people; only bots fill it. */}
      <div className="trap" aria-hidden="true"><label htmlFor="fax">Fax</label><input id="fax" name="fax" type="text" tabIndex={-1} autoComplete="off" /></div>
    </Form>
  );
}
