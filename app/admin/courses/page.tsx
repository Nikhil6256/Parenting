import Link from 'next/link';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import User from '@/models/User';
import { Tag } from '@/components/admin/Bits';
import DeleteButton from '@/components/admin/DeleteButton';
import { say } from '@/lib/course';
import { formatPrice } from '@/lib/utils';

export default async function CoursesAdmin() {
  await dbConnect();
  const list = await Course.find().sort({ createdAt: -1 }).lean() as any[];
  const buyers = await Promise.all(list.map(c => User.countDocuments({ purchasedCourses: c._id })));
  return (
    <>
      <div className="board-head"><div><h1>Courses</h1><p>Total: {list.length}</p></div><Link className="btn" href="/admin/courses/new">Add a course</Link></div>
      {list.length ? (
        <table className="tbl"><thead><tr><th>Course</th><th>Price</th><th>Videos</th><th>Parent</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{list.map((c, i) => {
            const all = c.curriculum.flatMap((m: any) => m.lessons), name = say(c.title);
            return <tr key={String(c._id)}><td><b>{name}</b></td><td data-t="Price" className="num">{formatPrice(c.discountPrice || c.price)}</td><td data-t="Videos">{all.filter((l: any) => l.videoUrl).length}/{all.length}</td><td data-t="Parents">{buyers[i]}</td><td data-t="Status"><Tag s={c.status} /></td>
              <td><div className="acts"><Link href={`/admin/courses/${c._id}/edit`}>Edit</Link><Link href={`/my-courses/${c._id}`}>View videos</Link>
                {/* A bought course can never be removed by mistake; parents would lose their videos. */}
                {!buyers[i] && <DeleteButton url={`/api/courses/${encodeURIComponent(c.slug)}`} name={name} ask={`Delete "${name}" forever? This cannot be undone.`} />}</div></td></tr>;
          })}</tbody></table>
      ) : <p className="none">No courses added yet.</p>}
    </>
  );
}
