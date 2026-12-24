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
    <Form submit="खाते उघडा" busy="खाते उघडत आहे…" onSend={signup}
      after={<p className="tiny">खाते उघडताना तुम्हाला आमच्या <Link href="/terms">अटी</Link> आणि <Link href="/privacy">गोपनीयता धोरण</Link> मान्य आहे, असे समजले जाते.<br />आधीच खाते आहे? <Link href={`/login${back ? `?callbackUrl=${encodeURIComponent(back)}` : ''}`}>लॉगिन करा</Link></p>}>
      <h1>नवीन खाते उघडा</h1><p>कोर्स सुरू करण्यासाठी आधी खाते उघडा. याला एक मिनिट लागेल.</p>
      <Field id="name" label="तुमचे नाव" autoComplete="name" minLength={2} />
      <Field id="email" label="ईमेल पत्ता" type="email" autoComplete="email" />
      <Field id="password" label="पासवर्ड" type="password" autoComplete="new-password" minLength={6} aria-describedby="hint" />
      <p className="tiny" id="hint">किमान ६ अक्षरे.</p>
      <Field id="confirmPassword" label="पासवर्ड पुन्हा लिहा" type="password" autoComplete="new-password" />
      {/* Hidden from people; only bots fill it. */}
      <div className="trap" aria-hidden="true"><label htmlFor="fax">Fax</label><input id="fax" name="fax" type="text" tabIndex={-1} autoComplete="off" /></div>
    </Form>
  );
}
