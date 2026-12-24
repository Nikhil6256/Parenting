'use client';

import { useSession } from 'next-auth/react';
import Form, { Field, api } from '@/components/site/Form';

export default function ProfilePage() {
  const { data: session, update } = useSession();
  if (!session) return <div className="desk-main"><p className="lead">उघडत आहे…</p></div>;
  const name = session.user.name || '';
  return (
    <div className="desk-main sheet">
      <h1>माझी माहिती</h1>
      <section>
        <Form submit="नाव जतन करा" busy="जतन करत आहे…" onSend={async v => { await api('/api/profile', 'PUT', { name: v.name.trim() }); await update({ name: v.name.trim() }); return 'नाव जतन केले.'; }}>
          <h2>नाव आणि ईमेल</h2>
          <Field key={name} id="name" label="तुमचे नाव" autoComplete="name" minLength={2} defaultValue={name} />
          <label htmlFor="mail">ईमेल पत्ता</label><input id="mail" value={session.user.email || ''} disabled aria-describedby="mailhint" />
          <p className="tiny" id="mailhint">ईमेल बदलता येत नाही.</p>
        </Form>
      </section>
      <section>
        <Form submit="पासवर्ड बदला" busy="पासवर्ड बदलत आहे…" onSend={async v => { await api('/api/profile', 'PUT', { name, currentPassword: v.currentPassword, newPassword: v.newPassword }); return 'पासवर्ड बदलला.'; }}>
          <h2>पासवर्ड बदला</h2>
          <Field id="currentPassword" label="सध्याचा पासवर्ड" type="password" autoComplete="current-password" />
          <Field id="newPassword" label="नवीन पासवर्ड" type="password" autoComplete="new-password" minLength={6} />
          <Field id="confirmPassword" label="नवीन पासवर्ड पुन्हा लिहा" type="password" autoComplete="new-password" />
        </Form>
      </section>
    </div>
  );
}
