import dbConnect from '@/lib/mongoose';
import Order from '@/models/Order';
import User from '@/models/User';
import Course from '@/models/Course';
import { contains, Orders, pageOf, Pages, Search } from '@/components/admin/Bits';
import { mr } from '@/lib/content';

const size = 20;

export default async function OrdersPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  await dbConnect();
  const q = (searchParams.q || '').trim(), page = pageOf(searchParams.page);
  const filter: any = {};
  if (q) {
    const ids = await User.find({ $or: [{ name: contains(q) }, { email: contains(q) }] }).distinct('_id');
    filter.$or = [{ userId: { $in: ids } }, { razorpayPaymentId: contains(q) }];
  }
  const [list, total] = await Promise.all([
    Order.find(filter).populate({ path: 'userId', model: User, select: 'name email' }).populate({ path: 'courseId', model: Course, select: 'title' }).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).lean(),
    Order.countDocuments(filter),
  ]);
  return (
    <>
      <div className="board-head"><div><h1>ऑर्डर</h1><p>एकूण {mr(total)}</p></div></div>
      <Search q={q} label="नाव, ईमेल किंवा पेमेंट क्रमांक शोधा" />
      {list.length ? <Orders list={list} /> : <p className="none">{q ? 'यानुसार एकही ऑर्डर सापडली नाही.' : 'अजून एकही ऑर्डर आलेली नाही.'}</p>}
      <Pages page={page} total={total} size={size} q={q} base="/admin/orders" />
    </>
  );
}
