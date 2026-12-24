'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Form, { Field, api } from '@/components/site/Form';

export default function ResetPasswordPage() {
  const token = useSearchParams().get('token');
  if (!token) return <div className="notice"><h1>ही लिंक चालत नाही</h1><p>नवीन लिंक मागवा आणि ईमेलमधील लिंकवर दाबा.</p><Link className="btn" href="/forgot-password">नवीन लिंक मागवा</Link></div>;
  return (
    <Form submit="पासवर्ड बदला" busy="पासवर्ड बदलत आहे…"
      onSend={async v => { await api('/api/auth/reset-password', 'POST', { token, password: v.password }); return 'पासवर्ड बदलला. आता नवीन पासवर्डने लॉगिन करा.'; }}
      after={<p className="tiny"><Link href="/login">लॉगिन करा</Link></p>}>
      <h1>नवीन पासवर्ड ठेवा</h1><p>किमान ६ अक्षरांचा पासवर्ड लिहा.</p>
      <Field id="password" label="नवीन पासवर्ड" type="password" autoComplete="new-password" minLength={6} />
      <Field id="confirmPassword" label="पासवर्ड पुन्हा लिहा" type="password" autoComplete="new-password" />
    </Form>
  );
}
