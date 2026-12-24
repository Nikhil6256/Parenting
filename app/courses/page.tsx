import type { Metadata } from 'next';
import Link from 'next/link';
import { Price, Talk, Topics } from '@/components/site/Parts';
import { getCourses } from '@/lib/data';
import { say } from '@/lib/course';
import { mr } from '@/lib/content';

export const revalidate = 60;
export const metadata: Metadata = { title: 'कोर्स', description: 'रुपाली मॅडमचा मराठी पालकत्व कोर्स: ८ विषय, ८६ व्हिडिओ, आयुष्यभर पाहण्याची सोय.' };

export default async function CoursesPage() {
  const courses = await getCourses();
  return (
    <>
      <section className="intro"><div className="wrap"><h1>तुमच्या वेळेनुसार घरी बसून शिका</h1><p>मुले शाळेत असताना किंवा रात्री झोपल्यावर, तुम्हाला जमेल तेव्हा व्हिडिओ पाहा.</p></div></section>
      <section className="course list"><div className="wrap">
        {courses.map(c => (
          <div className="buy" key={c._id}><div><h2>{say(c.title)}</h2><p>{say(c.shortDescription)}</p><p className="meta">{mr(c.curriculum.length)} विषय, {mr(c.totalLessons || 0)} व्हिडिओ, सोप्या मराठीत</p></div>
            <Price {...c} /><Link className="btn" href={`/courses/${c.slug}`}>कोर्सची पूर्ण माहिती</Link></div>
        ))}
        {!courses.length && <p>सध्या कोर्स दाखवता येत नाहीत. थोड्या वेळाने पुन्हा पाहा.</p>}
        {courses.some(c => c.slug === 'silver-package') && <><h2>सिल्व्हर पॅकेजमध्ये काय आहे?</h2><Topics /></>}
      </div></section>
      <Talk />
    </>
  );
}
