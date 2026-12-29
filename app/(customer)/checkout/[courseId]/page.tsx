import type { Metadata } from 'next';
import mongoose from 'mongoose';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import User from '@/models/User';
import { formatPrice } from '@/lib/utils';
import { say } from '@/lib/course';
import PayButton from './PayButton';

export const metadata: Metadata = { title: 'Payment' };
export const dynamic = 'force-dynamic';

export default async function CheckoutPage({ params }: { params: { courseId: string } }) {
  const id = params.courseId;
  if (!mongoose.Types.ObjectId.isValid(id)) notFound();
  const session = await getServerSession(authOptions);
  await dbConnect();
  const c = await Course.findOne({ _id: id, status: 'published' }).lean() as any;
  if (!c) notFound();
  if (session?.user?.id && (await User.exists({ _id: session.user.id, purchasedCourses: id }))) redirect(`/my-courses/${id}`);
  const amount = c.discountPrice || c.price;
  return (
    <div className="desk-main pay">
      <h1>Pay for the course</h1>
      <dl>
        <div><dt>Course</dt><dd>{say(c.title)}</dd></div>
        {amount < c.price && <><div><dt>Full price</dt><dd>{formatPrice(c.price)}</dd></div><div><dt>Discount</dt><dd>− {formatPrice(c.price - amount)}</dd></div></>}
        <div className="sum"><dt>Total</dt><dd>{formatPrice(amount)}</dd></div>
      </dl>
      <PayButton courseId={id} label={`Pay ${formatPrice(amount)}`} name={session?.user?.name || ''} email={session?.user?.email || ''} />
      <p className="tiny">You can use UPI, Google Pay, PhonePe or a card. Payments are handled securely by Razorpay.</p>
      <p className="tiny">There are no refunds once the course has started. Please read the <Link href="/terms">terms</Link>.</p>
      <p><Link className="more" href={`/courses/${c.slug}`}>Back to course details</Link></p>
    </div>
  );
}
