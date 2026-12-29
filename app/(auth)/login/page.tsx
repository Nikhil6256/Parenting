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
    if (!r || r.error) throw new Error('The email or password is wrong.');
    const s = await getSession();
    const owner = s?.user?.role === 'owner';
    const to = safeBack(back);
    // Each person lands on their own dashboard; a parent is never sent to an admin address.
    window.location.href = owner ? (to.startsWith('/admin') ? to : '/admin') : to && !to.startsWith('/admin') ? to : '/my-courses';
  };
  return (
    <Form submit="Log in" busy="Logging in…" onSend={login}
      after={<p className="tiny"><Link href="/forgot-password">Forgot your password?</Link><br />No account yet? <Link href={`/signup${back ? `?callbackUrl=${encodeURIComponent(back)}` : ''}`}>Create an account</Link></p>}>
      <h1>Log in</h1><p>{query.get('error') === 'AccessDenied' ? 'That page is only for the admin. Please log in with the admin account.' : 'Enter your email and password to see your courses.'}</p>
      <Field id="email" label="Email address" type="email" autoComplete="email" />
      <Field id="password" label="Password" type="password" autoComplete="current-password" />
    </Form>
  );
}
