import crypto from 'crypto';
import Order from '@/models/Order';
import User from '@/models/User';
import Course from '@/models/Course';
import getRazorpay from '@/lib/razorpay';
import { sendPurchaseConfirmation } from '@/lib/mail';

/** True when `signature` is the HMAC of `body` made with `secret`. */
export function signedBy(secret: string | undefined, body: string, signature: unknown): boolean {
  if (!secret || typeof signature !== 'string') return false;
  const want = Buffer.from(crypto.createHmac('sha256', secret).update(body).digest('hex'));
  const got = Buffer.from(signature);
  return want.length === got.length && crypto.timingSafeEqual(want, got);
}

/** Waits for an email, because the server may stop as soon as it has replied. Never fails or blocks for long. */
export async function finishEmail(email: Promise<unknown>) {
  let timer: NodeJS.Timeout | undefined;
  const limit = new Promise((_, no) => { timer = setTimeout(() => no(new Error('Email took too long')), 8000); });
  await Promise.race([email, limit]).catch(e => console.error('Email not sent:', e)).finally(() => clearTimeout(timer));
}

/**
 * Marks an order as paid and opens the course. The browser, the webhook and the pending check can all
 * report the same payment, so this is safe to repeat: the count and the email happen once.
 * Returns the order, or null when there is no such order or it was refunded.
 */
export async function completeOrder(razorpayOrderId: string, payment: { id: string; signature?: string }, userId?: string) {
  const mine = { razorpayOrderId, ...(userId && { userId }) };
  const first = await Order.findOneAndUpdate(
    { ...mine, status: { $in: ['created', 'failed'] } },
    { status: 'paid', razorpayPaymentId: payment.id, ...(payment.signature && { razorpaySignature: payment.signature }) },
    { new: true },
  );
  const order = first ?? (await Order.findOne({ ...mine, status: 'paid' }));
  if (!order) return null;

  // Always repeated, so a retry repairs an order whose first attempt stopped halfway.
  const user = await User.findByIdAndUpdate(order.userId, { $addToSet: { purchasedCourses: order.courseId } });
  if (first) {
    const course = await Course.findByIdAndUpdate(order.courseId, { $inc: { enrolledCount: 1 } });
    if (user && course) await finishEmail(sendPurchaseConfirmation({ to: user.email, name: user.name, courseName: course.title, amount: order.amount }));
  }
  return order;
}

/** Asks Razorpay about a parent's recent unfinished orders and opens the course for any that were paid. */
export async function settlePending(userId: string, courseId?: string) {
  const since = new Date(Date.now() - 7 * 864e5);
  const pending = await Order.find({ userId, ...(courseId && { courseId }), status: 'created', createdAt: { $gte: since } }).sort({ createdAt: -1 }).limit(5).lean() as any[];
  if (!pending.length) return false;
  const results = await Promise.all(pending.map(async o => {
    try {
      const { items } = await getRazorpay().orders.fetchPayments(o.razorpayOrderId);
      const paid = items.find((p: any) => p.status === 'captured');
      return paid ? !!(await completeOrder(o.razorpayOrderId, { id: paid.id })) : false;
    } catch (e: any) {
      console.error('Pending order check failed:', o.razorpayOrderId, e?.error?.description || e?.message);
      return false;
    }
  }));
  return results.some(Boolean);
}
