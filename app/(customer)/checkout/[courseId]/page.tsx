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

export const metadata: Metadata = { title: 'पैसे भरा' };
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
      <h1>कोर्ससाठी पैसे भरा</h1>
      <dl>
        <div><dt>कोर्स</dt><dd>{say(c.title)}</dd></div>
        {amount < c.price && <><div><dt>मूळ किंमत</dt><dd>{formatPrice(c.price)}</dd></div><div><dt>सूट</dt><dd>− {formatPrice(c.price - amount)}</dd></div></>}
        <div className="sum"><dt>एकूण</dt><dd>{formatPrice(amount)}</dd></div>
      </dl>
      <PayButton courseId={id} label={`${formatPrice(amount)} भरा`} name={session?.user?.name || ''} email={session?.user?.email || ''} />
      <p className="tiny">UPI, Google Pay, PhonePe किंवा कार्ड चालेल. पैसे Razorpay च्या सुरक्षित सेवेतून भरले जातात.</p>
      <p className="tiny">कोर्स सुरू झाल्यावर पैसे परत मिळत नाहीत. <Link href="/terms">अटी आणि नियम</Link> वाचा.</p>
      <p><Link className="more" href={`/courses/${c.slug}`}>कोर्सच्या माहितीकडे परत जा</Link></p>
    </div>
  );
}
