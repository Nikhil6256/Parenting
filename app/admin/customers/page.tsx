import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import Course from '@/models/Course';
import { contains, pageOf, Pages, Search } from '@/components/admin/Bits';
import { say } from '@/lib/course';
import { formatDate } from '@/lib/utils';

const size = 20;

export default async function ParentsPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  await dbConnect();
  const q = (searchParams.q || '').trim(), page = pageOf(searchParams.page);
  const filter: any = { role: 'customer', ...(q && { $or: [{ name: contains(q) }, { email: contains(q) }] }) };
  const [list, total] = await Promise.all([
    User.find(filter).select('name email createdAt purchasedCourses watchedLessons').populate({ path: 'purchasedCourses', model: Course, select: 'title' }).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).lean() as Promise<any[]>,
    User.countDocuments(filter),
  ]);
  return (
    <>
      <div className="board-head"><div><h1>Parents</h1><p>Total: {total}</p></div></div>
      <Search q={q} label="Search by name or email" />
      {list.length ? (
        <table className="tbl"><thead><tr><th>Parent</th><th>Course bought</th><th>Videos watched</th><th>Registered</th><th>Contact</th></tr></thead>
          <tbody>{list.map(u => {
            const names = u.purchasedCourses.filter(Boolean).map((c: any) => say(c.title)).join(', ');
            return <tr key={String(u._id)}><td><b>{u.name}</b><small>{u.email}</small></td><td data-t="Course">{names || 'Not yet'}</td><td data-t="Videos watched">{u.watchedLessons?.length || 0}</td><td data-t="Registered">{formatDate(u.createdAt)}</td><td className="acts"><a href={`mailto:${u.email}`}>Send email</a></td></tr>;
          })}</tbody></table>
      ) : <p className="none">{q ? 'No one found with this name.' : 'No one has registered yet.'}</p>}
      <Pages page={page} total={total} size={size} q={q} base="/admin/customers" />
    </>
  );
}
