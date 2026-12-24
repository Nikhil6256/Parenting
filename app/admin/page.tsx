import Link from 'next/link';
import dbConnect from '@/lib/mongoose';
import Order from '@/models/Order';
import User from '@/models/User';
import Course from '@/models/Course';
import { Orders } from '@/components/admin/Bits';
import { mr } from '@/lib/content';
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
      <div className="board-head"><div><h1>नमस्कार, रुपाली मॅडम</h1><p>{formatDate(new Date())}</p></div><Link className="btn" href="/admin/blog/new">नवीन लेख लिहा</Link></div>
      <dl className="nums">
        <div><dt>या महिन्याची कमाई</dt><dd>{formatPrice(now.total)}</dd><small>{mr(now.n)} ऑर्डर</small></div>
        <div><dt>आतापर्यंतची कमाई</dt><dd>{formatPrice(all.total)}</dd><small>{mr(all.n)} ऑर्डर</small></div>
        <div><dt>नोंदणी केलेले पालक</dt><dd>{mr(parents)}</dd><small>या महिन्यात {mr(newParents)} नवीन</small></div>
        <div><dt>कोर्समधील व्हिडिओ</dt><dd>{mr(videos.length)}</dd><small>{missing ? `${mr(missing)} जोडायचे बाकी` : 'सर्व जोडलेले'}</small></div>
      </dl>
      {missing > 0 && <p className="warn">{mr(missing)} धड्यांना व्हिडिओ जोडलेला नाही. <Link href="/admin/courses">कोर्स उघडा आणि जोडा</Link></p>}
      <div className="pair">
        <section><header><h2>नवीन ऑर्डर</h2><Link className="more" href="/admin/orders">सर्व ऑर्डर</Link></header>
          {orders.length ? <Orders list={orders} /> : <p className="none">अजून एकही ऑर्डर आलेली नाही.</p>}</section>
        <section><header><h2>नवीन पालक</h2><Link className="more" href="/admin/customers">सर्व पालक</Link></header>
          {people.length ? <ul className="people">{people.map((u: any) => <li key={String(u._id)}><b>{u.name}</b><small>{u.purchasedCourses?.length ? 'कोर्स घेतला आहे' : 'कोर्स अजून घेतलेला नाही'}, {formatDate(u.createdAt)}</small></li>)}</ul> : <p className="none">अजून कोणी नोंदणी केलेली नाही.</p>}</section>
      </div>
    </>
  );
}
