'use client';

import { useSession } from 'next-auth/react';
import Form, { Field, api } from '@/components/site/Form';

export default function ProfilePage() {
  const { data: session, update } = useSession();
  if (!session) return <div className="desk-main"><p className="lead">Loading…</p></div>;
  const name = session.user.name || '';
  return (
    <div className="desk-main sheet">
      <h1>My profile</h1>
      <section>
        <Form submit="Save name" busy="Saving…" onSend={async v => { await api('/api/profile', 'PUT', { name: v.name.trim() }); await update({ name: v.name.trim() }); return 'Name saved.'; }}>
          <h2>Name and email</h2>
          <Field key={name} id="name" label="Your name" autoComplete="name" minLength={2} defaultValue={name} />
          <label htmlFor="mail">Email address</label><input id="mail" value={session.user.email || ''} disabled aria-describedby="mailhint" />
          <p className="tiny" id="mailhint">The email cannot be changed.</p>
        </Form>
      </section>
      <section>
        <Form submit="Change password" busy="Changing password…" onSend={async v => { await api('/api/profile', 'PUT', { name, currentPassword: v.currentPassword, newPassword: v.newPassword }); return 'Password changed.'; }}>
          <h2>Change password</h2>
          <Field id="currentPassword" label="Current password" type="password" autoComplete="current-password" />
          <Field id="newPassword" label="New password" type="password" autoComplete="new-password" minLength={6} />
          <Field id="confirmPassword" label="Type the new password again" type="password" autoComplete="new-password" />
        </Form>
      </section>
    </div>
  );
}
