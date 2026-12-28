import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import Course from '@/models/Course';
import { mr } from '@/lib/content';
import { courseProgress, say } from '@/lib/course';
import { settlePending } from '@/lib/payments';
import PdfList from '@/components/site/PdfList';

export const metadata: Metadata = { title: 'माझे कोर्स' };
export const dynamic = 'force-dynamic';

export default async function MyCoursesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/login');
  await dbConnect();
  await settlePending(session.user.id);
  const user = await User.findById(session.user.id).lean() as any;
  const courses = await Course.find({ _id: { $in: user?.purchasedCourses || [] } }).lean() as any[];
  const watched = new Set<string>((user?.watchedLessons || []).map(String));

  return (
    <div className="desk-main">
      <h1>नमस्कार, {user?.name || session.user.name}</h1>
      {!courses.length ? (
        <div className="empty"><h2>तुमचा कोर्स अजून सुरू झालेला नाही</h2>
          <p>कोर्स घेतल्यावर सर्व व्हिडिओ येथे दिसतील. पैसे भरूनही कोर्स दिसत नसेल, तर <Link href="/contact">आम्हाला कळवा</Link>.</p>
          <Link className="btn" href="/courses">कोर्स पाहा</Link></div>
      ) : courses.map((c, i) => {
        const p = courseProgress(c, watched, user.lastLessons?.[String(c._id)]);
        const base = `/my-courses/${c._id}`;
        const finished = p.total > 0 && p.done === p.total;
        return (
          <div key={String(c._id)} className={i ? 'course-gap' : ''}>
            <p className="lead">{say(c.title)}</p>
            <section className="goon">
              {finished ? <div><h2>तुम्ही पूर्ण कोर्स पाहिला आहे. अभिनंदन!</h2><p>हवा तो व्हिडिओ पुन्हा कधीही पाहा.</p></div>
                : <div><p>{p.started ? 'पुढचा व्हिडिओ' : 'पहिला व्हिडिओ'}</p><h2>{p.next?.title ?? 'व्हिडिओ लवकरच येतील'}</h2><p>{p.next && `${p.next.module}${p.next.time ? `, ${p.next.time} मिनिटे` : ''}`}</p></div>}
              {p.next && <Link className="btn" href={`${base}?v=${p.next.id}`}>{finished ? 'पुन्हा पाहा' : p.started ? 'पुढे पाहा' : 'सुरुवात करा'}</Link>}
              <div className="bar"><progress value={p.done} max={p.total || 1} aria-label="पाहून झालेले व्हिडिओ" /><span>{mr(p.total)} पैकी {mr(p.done)} पाहिले</span></div>
            </section>
            <section className="steps"><h2>कोर्सचे विषय</h2><ol>{p.modules.map((m, k) => {
              const d = m.lessons.filter(l => l.done).length, n = m.lessons.length;
              const to = m.lessons.find(l => !l.done) ?? m.lessons[0];
              return <li key={k}><Link className={n && d === n ? 'full' : ''} href={to ? `${base}?v=${to.id}` : base}>{/* eslint-disable-next-line @next/next/no-img-element */}
                {m.img && <img src={m.img} alt="" loading="lazy" width={800} height={450} />}<b>{m.title}</b><progress value={d} max={n || 1} aria-hidden="true" /><small>{n && d === n ? 'पूर्ण झाले' : d ? `${mr(n)} पैकी ${mr(d)}` : `${mr(n)} व्हिडिओ`}</small></Link>
                {!!m.pdfs.length && <PdfList pdfs={m.pdfs} />}</li>;
            })}</ol></section>
          </div>
        );
      })}
    </div>
  );
}
