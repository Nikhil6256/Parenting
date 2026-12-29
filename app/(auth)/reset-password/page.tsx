'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Form, { Field, api } from '@/components/site/Form';

export default function ResetPasswordPage() {
  const token = useSearchParams().get('token');
  if (!token) return <div className="notice"><h1>This link does not work</h1><p>Ask for a new link, then press the link in the email.</p><Link className="btn" href="/forgot-password">Get a new link</Link></div>;
  return (
    <Form submit="Change password" busy="Changing password…"
      onSend={async v => { await api('/api/auth/reset-password', 'POST', { token, password: v.password }); return 'Password changed. You can now log in with the new password.'; }}
      after={<p className="tiny"><Link href="/login">Log in</Link></p>}>
      <h1>Set a new password</h1><p>Use at least 6 characters.</p>
      <Field id="password" label="New password" type="password" autoComplete="new-password" minLength={6} />
      <Field id="confirmPassword" label="Type the password again" type="password" autoComplete="new-password" />
    </Form>
  );
}
