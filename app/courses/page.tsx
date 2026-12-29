import type { Metadata } from 'next';
import Link from 'next/link';
import { Price, Talk, Topics } from '@/components/site/Parts';
import { getCourses } from '@/lib/data';
import { say } from '@/lib/course';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Courses', description: 'Rupali’s parenting course in simple Marathi: 8 chapters, 86 videos, lifetime access.' };

export default async function CoursesPage() {
  const courses = await getCourses();
  return (
    <>
      <section className="intro"><div className="wrap"><h1>Learn at home, at your own time</h1><p>Watch the videos whenever it suits you: while the children are at school, or after they fall asleep.</p></div></section>
      <section className="course list"><div className="wrap">
        {courses.map(c => (
          <div className="buy" key={c._id}><div><h2>{say(c.title)}</h2><p>{say(c.shortDescription)}</p><p className="meta">{c.curriculum.length} chapters, {c.totalLessons || 0} videos, in simple Marathi</p></div>
            <Price {...c} /><Link className="btn" href={`/courses/${c.slug}`}>See course details</Link></div>
        ))}
        {!courses.length && <p>Courses cannot be shown right now. Please check again in a little while.</p>}
        {courses.some(c => c.slug === 'silver-package') && <><h2>What’s in the Silver Package?</h2><Topics /></>}
      </div></section>
      <Talk />
    </>
  );
}
