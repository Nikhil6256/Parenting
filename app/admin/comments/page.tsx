import Link from 'next/link';
import dbConnect from '@/lib/mongoose';
import Comment from '@/models/Comment';
import Course from '@/models/Course';
import { contains, pageOf, Pages, Search } from '@/components/admin/Bits';
import DeleteButton from '@/components/admin/DeleteButton';
import { lessonName, moduleName } from '@/lib/course';
import { formatDate } from '@/lib/utils';

const size = 20;

export default async function CommentsPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  await dbConnect();
  const q = (searchParams.q || '').trim(), page = pageOf(searchParams.page);
  const filter: any = q ? { $or: [{ name: contains(q) }, { text: contains(q) }] } : {};
  const [list, total] = await Promise.all([Comment.find(filter).sort({ _id: -1 }).skip((page - 1) * size).limit(size).lean() as Promise<any[]>, Comment.countDocuments(filter)]);
  const courses = await Course.find({ _id: { $in: list.map(c => c.courseId) } }).select('curriculum').lean() as any[];
  const where = (c: any) => {
    for (const m of courses.find(x => String(x._id) === String(c.courseId))?.curriculum ?? []) {
      const l = m.lessons.find((x: any) => String(x._id) === String(c.lessonId));
      if (l) return { chapter: moduleName(m.moduleTitle), video: lessonName(m.moduleTitle, l.title) };
    }
    return null;
  };
  return (
    <>
      <div className="board-head"><div><h1>Comments</h1><p>Total: {total}. Newest first. Open the video to reply.</p></div></div>
      {(total > 0 || q) && <Search q={q} label="Search by name or words" />}
      {list.length ? (
        <table className="tbl"><thead><tr><th>Comment</th><th>Video</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>{list.map(c => {
            const w = where(c);
            return <tr key={String(c._id)}><td><b>{c.name}{c.coach && ' (you)'}{c.parent && ', reply'}</b><div className="said">{c.text}</div></td><td data-t="Video">{w ? <>{w.video}<small>{w.chapter}</small></> : 'Video removed'}</td><td data-t="Date">{formatDate(c.createdAt)}</td>
              <td><div className="acts">{w && <Link href={`/my-courses/${c.courseId}?v=${c.lessonId}`}>Open video</Link>}<DeleteButton url={`/api/comments?id=${c._id}`} name={`comment by ${c.name}`} ask="Delete this comment and its replies forever?" /></div></td></tr>;
          })}</tbody></table>
      ) : <p className="none">{q ? 'No matching comments found.' : 'No comments yet.'}</p>}
      <Pages page={page} total={total} size={size} q={q} base="/admin/comments" />
    </>
  );
}
