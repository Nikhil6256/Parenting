import Link from 'next/link';
import dbConnect from '@/lib/mongoose';
import Order from '@/models/Order';
import User from '@/models/User';
import Course from '@/models/Course';
import { Orders } from '@/components/admin/Bits';
import { formatDate, formatPrice } from '@/lib/utils';

export default async function AdminHome() {
  await dbConnect();
  // The month starts at midnight in India, whatever timezone the server runs in.
  const india = new Date(Date.now() + 330 * 60000);
  const month = new Date(Date.UTC(india.getUTCFullYear(), india.getUTCMonth(), 1) - 330 * 60000);
  const paid = { status: 'paid' };
  const sum = (match: object) => Order.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: '$amount' }, n: { $sum: 1 } } }]).then(r => r[0] ?? { total: 0, n: 0 });
  const [all, now, parents, newParents, orders, people, courses] = await Promise.all([
    sum(paid), sum({ ...paid, createdAt: { $gte: month } }),
    User.countDocuments({ role: 'customer' }), User.countDocuments({ role: 'customer', createdAt: { $gte: month } }),
    Order.find(paid).populate({ path: 'userId', model: User, select: 'name email' }).populate({ path: 'courseId', model: Course, select: 'title' }).sort({ createdAt: -1 }).limit(6).lean(),
    User.find({ role: 'customer' }).select('name email createdAt purchasedCourses').sort({ createdAt: -1 }).limit(6).lean(),
    Course.find({ status: 'published' }).select('curriculum').lean(),
  ]) as any[];
  const videos = courses.flatMap((c: any) => c.curriculum.flatMap((m: any) => m.lessons));
  const missing = videos.filter((l: any) => !l.videoUrl).length;

  return (
    <>
      <div className="board-head"><div><h1>Hello, Rupali</h1><p>{formatDate(new Date())}</p></div><Link className="btn" href="/admin/blog/new">Write an article</Link></div>
      <dl className="nums">
        <div><dt>Earned this month</dt><dd>{formatPrice(now.total)}</dd><small>{now.n} orders</small></div>
        <div><dt>Earned in total</dt><dd>{formatPrice(all.total)}</dd><small>{all.n} orders</small></div>
        <div><dt>Registered parents</dt><dd>{parents}</dd><small>{newParents} new this month</small></div>
        <div><dt>Videos in this course</dt><dd>{videos.length}</dd><small>{missing ? `${missing} still to add` : 'All added'}</small></div>
      </dl>
      {missing > 0 && <p className="warn">{missing} lessons have no video. <Link href="/admin/courses">Open the course and add them</Link></p>}
      <div className="pair">
        <section><header><h2>New orders</h2><Link className="more" href="/admin/orders">All orders</Link></header>
          {orders.length ? <Orders list={orders} /> : <p className="none">No orders yet.</p>}</section>
        <section><header><h2>New parents</h2><Link className="more" href="/admin/customers">All parents</Link></header>
          {people.length ? <ul className="people">{people.map((u: any) => <li key={String(u._id)}><b>{u.name}</b><small>{u.purchasedCourses?.length ? 'Has the course' : 'No course yet'}, {formatDate(u.createdAt)}</small></li>)}</ul> : <p className="none">No one has registered yet.</p>}</section>
      </div>
    </>
  );
}
