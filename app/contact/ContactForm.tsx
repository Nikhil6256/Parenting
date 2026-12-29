'use client';

import Form, { Field, api } from '@/components/site/Form';

export default function ContactForm() {
  return (
    <Form submit="Send a message" busy="Sending…" onSend={async v => { await api('/api/contact', 'POST', v); return 'We have received your message. You will get a reply within 24 hours.'; }}>
      <h2>Send a message</h2>
      <Field id="name" label="Your name" autoComplete="name" minLength={2} maxLength={100} />
      <Field id="email" label="Email address" type="email" autoComplete="email" />
      <Field id="subject" label="What is it about?" minLength={3} maxLength={200} />
      <label htmlFor="message">Your question</label><textarea id="message" name="message" rows={5} required minLength={10} maxLength={5000} />
    </Form>
  );
}
