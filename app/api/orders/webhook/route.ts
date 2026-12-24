import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongoose';
import { completeOrder, signedBy } from '@/lib/payments';

/** Razorpay calls this itself after a payment, so the course opens even if the parent closed the page. */
export async function POST(req: NextRequest) {
  const body = await req.text();
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
    console.error('RAZORPAY_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 503 });
  }
  if (!signedBy(process.env.RAZORPAY_WEBHOOK_SECRET, body, req.headers.get('x-razorpay-signature'))) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }
  try {
    const event = JSON.parse(body);
    const payment = event.payload?.payment?.entity;
    if (['payment.captured', 'order.paid'].includes(event.event) && payment?.order_id && payment.status === 'captured') {
      await dbConnect();
      // An unknown order belongs to another product on the same Razorpay account: accept it, or Razorpay keeps retrying.
      if (!(await completeOrder(payment.order_id, { id: payment.id }))) console.warn('Webhook for unknown order', payment.order_id);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 });
  }
}
