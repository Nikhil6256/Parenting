import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import { completeOrder, signedBy } from '@/lib/payments';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = await req.json();
    if (typeof razorpayOrderId !== 'string' || typeof razorpayPaymentId !== 'string' || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: 'Missing payment fields' }, { status: 400 });
    }
    if (!signedBy(process.env.RAZORPAY_KEY_SECRET, `${razorpayOrderId}|${razorpayPaymentId}`, razorpaySignature)) {
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
    }

    await dbConnect();
    const order = await completeOrder(razorpayOrderId, { id: razorpayPaymentId, signature: razorpaySignature }, session.user.id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Payment verified successfully', courseId: order.courseId });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
