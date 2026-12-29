import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import Course from '@/models/Course';
import { courseProgress, say } from '@/lib/course';
import { settlePending } from '@/lib/payments';
import PdfList from '@/components/site/PdfList';

export const metadata: Metadata = { title: 'My courses' };
export const dynamic = 'force-dynamic';

export default async function MyCoursesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/login');
  await dbConnect();
  await settlePending(session.user.id);
  const user = await User.findById(session.user.id).select('name purchasedCourses watchedLessons lastLessons').lean() as any;
  const courses = await Course.find({ _id: { $in: user?.purchasedCourses || [] } }).lean() as any[];
  const watched = new Set<string>((user?.watchedLessons || []).map(String));

  return (
    <div className="desk-main">
      <h1>Hello, {user?.name || session.user.name}</h1>
      {!courses.length ? (
        <div className="empty"><h2>You have not started a course yet</h2>
          <p>All the videos will appear here after you buy the course. If you have paid but cannot see it, <Link href="/contact">please tell us</Link>.</p>
          <Link className="btn" href="/courses">See the course</Link></div>
      ) : courses.map((c, i) => {
        const p = courseProgress(c, watched, user.lastLessons?.[String(c._id)]);
        const base = `/my-courses/${c._id}`;
        const finished = p.total > 0 && p.done === p.total;
        return (
          <div key={String(c._id)} className={i ? 'course-gap' : ''}>
            <p className="lead">{say(c.title)}</p>
            <section className="goon">
              {finished ? <div><h2>Congratulations! You have watched the whole course.</h2><p>You can watch any video again, any time.</p></div>
                : <div><p>{p.started ? 'Next video' : 'First video'}</p><h2>{p.next?.title ?? 'Videos are coming soon'}</h2><p>{p.next && `${p.next.module}${p.next.time ? `, ${p.next.time} min` : ''}`}</p></div>}
              {p.next && <Link className="btn" href={`${base}?v=${p.next.id}`}>{finished ? 'Watch again' : p.started ? 'Continue' : 'Start'}</Link>}
              <div className="bar"><progress value={p.done} max={p.total || 1} aria-label="Videos watched" /><span>{p.done} of {p.total} watched</span></div>
            </section>
            <section className="steps"><h2>Chapters</h2><ol>{p.modules.map((m, k) => {
              const d = m.lessons.filter(l => l.done).length, n = m.lessons.length;
              const to = m.lessons.find(l => !l.done) ?? m.lessons[0];
              return <li key={k}><Link className={n && d === n ? 'full' : ''} href={to ? `${base}?v=${to.id}` : base}>{/* eslint-disable-next-line @next/next/no-img-element */}
                {m.img && <img src={m.img} alt="" loading="lazy" width={800} height={450} />}<b>{m.title}</b><progress value={d} max={n || 1} aria-hidden="true" /><small>{n && d === n ? 'Finished' : d ? `${d} of ${n}` : `${n} videos`}</small></Link>
                {!!m.pdfs.length && <PdfList pdfs={m.pdfs} />}</li>;
            })}</ol></section>
          </div>
        );
      })}
    </div>
  );
}
