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
    setBusy(true); setMsg({ kind: '', text: 'Opening the payment page…' });
    try {
      if (!window.Razorpay) return stop('The payment service has not loaded yet. Please wait a moment and press again.');
      const r = await post('/api/orders/create', { courseId });
      if (r.status === 409) { window.location.href = `/my-courses/${courseId}`; return; }
      const order = await r.json();
      if (!r.ok) { console.error('order', order); return stop('The payment could not start. Please try again in a little while.'); }
      new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId,
        name: 'Rise With Rupali', description: order.courseTitle, prefill: { name, email }, theme: { color: '#74102f' },
        handler: async (p: any) => {
          setMsg({ kind: '', text: 'Confirming your payment…' });
          const lost = `Your payment may have gone through, but the course has not opened. Do not pay again. Please send us this number: ${p.razorpay_payment_id}`;
          try {
            const v = await post('/api/orders/verify', { razorpayOrderId: p.razorpay_order_id, razorpayPaymentId: p.razorpay_payment_id, razorpaySignature: p.razorpay_signature });
            if (!v.ok) return setMsg({ kind: 'bad', text: lost });
            setMsg({ kind: 'good', text: 'Payment received. Opening your course…' });
            window.location.href = '/my-courses';
          } catch { setMsg({ kind: 'bad', text: lost }); }
        },
        modal: { ondismiss: () => stop('No payment was made. You can try again any time.', '') },
      }).open();
    } catch (e) { console.error(e); stop('Please check your internet connection and try again.'); }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <button className="btn" type="button" onClick={pay} disabled={busy}>{label}</button>
      <p className={`msg ${msg.kind}`} role="status">{msg.text}</p>
    </>
  );
}
