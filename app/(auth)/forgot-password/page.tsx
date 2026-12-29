'use client';

import Link from 'next/link';
import Form, { Field, api } from '@/components/site/Form';

export default function ForgotPasswordPage() {
  return (
    <Form submit="Send link" busy="Sending link…"
      onSend={async v => { await api('/api/auth/forgot-password', 'POST', { email: v.email }); return 'If there is an account with this email, we have sent a link. Please check your inbox and spam folder.'; }}
      after={<p className="tiny"><Link href="/login">Back to login</Link></p>}>
      <h1>Forgot your password?</h1><p>Enter your email. We will send you a link to set a new password.</p>
      <Field id="email" label="Email address" type="email" autoComplete="email" />
    </Form>
  );
}
