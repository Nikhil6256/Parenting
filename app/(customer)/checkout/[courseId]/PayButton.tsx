'use client';

import { useState } from 'react';
import Script from 'next/script';

declare global { interface Window { Razorpay: any } }

const post = (url: string, body: unknown) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export default function PayButton({ courseId, label, name, email }: { courseId: string; label: string; name: string; email: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: string; text: string }>({ kind: '', text: '' });
  const stop = (text: string, kind = 'bad') => { setMsg({ kind, text }); setBusy(false); };

  const pay = async () => {
    setBusy(true); setMsg({ kind: '', text: 'पैसे भरण्याचे पान उघडत आहे…' });
    try {
      if (!window.Razorpay) return stop('पैसे भरण्याची सेवा अजून उघडली नाही. थोडे थांबून पुन्हा दाबा.');
      const r = await post('/api/orders/create', { courseId });
      if (r.status === 409) { window.location.href = `/my-courses/${courseId}`; return; }
      const order = await r.json();
      if (!r.ok) { console.error('order', order); return stop('पैसे भरणे सुरू झाले नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.'); }
      new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: 'Rise With Rupali', description: order.courseTitle, prefill: { name, email }, theme: { color: '#74102f' },
        handler: async (p: any) => {
          setMsg({ kind: '', text: 'पैसे मिळाल्याची खात्री करत आहे…' });
          const lost = `पैसे भरले गेले असतील, पण कोर्स सुरू झाला नाही. पुन्हा पैसे भरू नका. हा क्रमांक आम्हाला कळवा: ${p.razorpay_payment_id}`;
          try {
            const v = await post('/api/orders/verify', { razorpayOrderId: p.razorpay_order_id, razorpayPaymentId: p.razorpay_payment_id, razorpaySignature: p.razorpay_signature });
            if (!v.ok) return setMsg({ kind: 'bad', text: lost });
            setMsg({ kind: 'good', text: 'पैसे मिळाले. तुमचा कोर्स उघडत आहे…' });
            window.location.href = '/my-courses';
          } catch { setMsg({ kind: 'bad', text: lost }); }
        },
        modal: { ondismiss: () => stop('पैसे भरले गेले नाहीत. हवे तेव्हा पुन्हा प्रयत्न करा.', '') },
      }).open();
    } catch (e) { console.error(e); stop('इंटरनेट सुरू आहे का, ते तपासा आणि पुन्हा प्रयत्न करा.'); }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <button className="btn" type="button" onClick={pay} disabled={busy}>{label}</button>
      <p className={`msg ${msg.kind}`} role="status">{msg.text}</p>
    </>
  );
}
