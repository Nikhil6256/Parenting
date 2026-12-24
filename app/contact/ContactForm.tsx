'use client';

import Form, { Field, api } from '@/components/site/Form';

export default function ContactForm() {
  return (
    <Form submit="संदेश पाठवा" busy="संदेश पाठवत आहे…" onSend={async v => { await api('/api/contact', 'POST', v); return 'तुमचा संदेश मिळाला. २४ तासांच्या आत उत्तर मिळेल.'; }}>
      <h2>संदेश पाठवा</h2>
      <Field id="name" label="तुमचे नाव" autoComplete="name" minLength={2} maxLength={100} />
      <Field id="email" label="ईमेल पत्ता" type="email" autoComplete="email" />
      <Field id="subject" label="कशाबद्दल विचारायचे आहे?" minLength={3} maxLength={200} />
      <label htmlFor="message">तुमचा प्रश्न</label><textarea id="message" name="message" rows={5} required minLength={10} maxLength={5000} />
    </Form>
  );
}
