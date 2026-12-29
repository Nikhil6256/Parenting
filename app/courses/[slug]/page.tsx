import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import User from '@/models/User';
import { Price, Talk } from '@/components/site/Parts';
import { learn } from '@/lib/content';
import { chapterInfo, lessonName, lessonTime, say } from '@/lib/course';

interface Props { params: { slug: string } }
// The title and the page both need the course; ask the database once.
const find = cache(async (slug: string) => { await dbConnect(); return Course.findOne({ slug, status: 'published' }).lean() as any; });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params.slug);
  if (!c) return { title: 'Course not found' };
  return { title: say(c.title), description: say(c.shortDescription), openGraph: { title: say(c.title), description: say(c.shortDescription), images: [c.thumbnail || '/images/tutor/rupali-2.jpg'] } };
}

export default async function CourseDetailPage({ params }: Props) {
  const c = await find(params.slug);
  if (!c) notFound();
  const id = String(c._id);
  const session = await getServerSession(authOptions);
  const owns = session?.user?.id ? !!(await User.exists({ _id: session.user.id, purchasedCourses: c._id })) : false;
  const total = c.curriculum.reduce((n: number, m: any) => n + m.lessons.length, 0);
  const silver = c.slug === 'silver-package';

  return (
    <>
      <section className="intro"><div className="wrap"><p className="crumb"><Link href="/courses">Courses</Link></p><h1>{say(c.title)}</h1><p>{say(c.shortDescription)}</p></div></section>
      <section className="detail"><div className="wrap">
        <div>
          {silver ? <><h2>What will you learn?</h2><ul className="learn">{learn.map(l => <li key={l}>{l}</li>)}</ul></>
            : <><h2>About this course</h2><p className="about">{c.description}</p></>}
          <h2>Chapters in this course</h2><p>{c.curriculum.length} chapters, {total} videos.</p>
          {c.curriculum.map((m: any, i: number) => {
            const v = chapterInfo(m);
            return (
              <section className="vishay" id={`chapter-${i + 1}`} key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {v.img && <img src={v.img} alt="" loading="lazy" width={800} height={450} />}
                <div><h3>{v.title}</h3>{v.about && <p className="what">{v.about}</p>}
                  {v.pdf && (owns || m.pdfOpen ? <a className="more" href={v.pdf} target="_blank" rel="noopener noreferrer">Open the PDF for this chapter</a> : <p className="tiny">You get the PDF for this chapter when you buy the course.</p>)}</div>
                <details><summary>List of videos<small>{m.lessons.length} videos</small></summary>
                  <ol>{m.lessons.map((l: any, j: number) => <li key={j}>{lessonName(m.moduleTitle, l.title)} <small>{lessonTime(l)}</small></li>)}</ol></details>
              </section>
            );
          })}
        </div>
        <div className="offer">
          {owns ? <><h2>You have this course.</h2><Link className="btn" href={`/my-courses/${id}`}>Continue the course</Link></>
            : <><Price price={c.price} discountPrice={c.discountPrice} />
              <Link className="btn" href={session ? `/checkout/${id}` : `/signup?callbackUrl=/checkout/${id}`}>Start the course</Link>
              {!session && <p className="tiny">Already have an account? <Link href={`/login?callbackUrl=/checkout/${id}`}>Log in</Link></p>}</>}
          <ul><li>Pay once, watch for life</li><li>Watch on your phone, tablet or computer</li><li>Pay by UPI, Google Pay, PhonePe or card</li></ul>
          {!owns && <p className="tiny">There are no refunds once the course has started. Please read the <Link href="/terms">terms</Link> before you buy.</p>}
        </div>
      </div></section>
      <Talk />
    </>
  );
}
