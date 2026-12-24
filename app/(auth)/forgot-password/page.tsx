'use client';

import Link from 'next/link';
import Form, { Field, api } from '@/components/site/Form';

export default function ForgotPasswordPage() {
  return (
    <Form submit="लिंक पाठवा" busy="लिंक पाठवत आहे…"
      onSend={async v => { await api('/api/auth/forgot-password', 'POST', { email: v.email }); return 'या ईमेलने खाते असेल, तर लिंक पाठवली आहे. तुमचा ईमेल तपासा.'; }}
      after={<p className="tiny"><Link href="/login">लॉगिनकडे परत जा</Link></p>}>
      <h1>पासवर्ड विसरलात?</h1><p>तुमचा ईमेल लिहा. नवीन पासवर्ड ठेवण्यासाठी आम्ही लिंक पाठवू.</p>
      <Field id="email" label="ईमेल पत्ता" type="email" autoComplete="email" />
    </Form>
  );
}
