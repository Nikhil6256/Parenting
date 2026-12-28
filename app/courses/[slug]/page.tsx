import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import User from '@/models/User';
import { Price, Talk } from '@/components/site/Parts';
import { learn, mr } from '@/lib/content';
import { chapterInfo, lessonName, lessonTime, say } from '@/lib/course';

interface Props { params: { slug: string } }
const find = async (slug: string) => { await dbConnect(); return Course.findOne({ slug, status: 'published' }).lean() as any; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params.slug);
  if (!c) return { title: 'कोर्स सापडला नाही' };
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
      <section className="intro"><div className="wrap"><p className="crumb"><Link href="/courses">कोर्स</Link></p><h1>{say(c.title)}</h1><p>{say(c.shortDescription)}</p></div></section>
      <section className="detail"><div className="wrap">
        <div>
          {silver ? <><h2>तुम्ही काय शिकाल?</h2><ul className="learn">{learn.map(l => <li key={l}>{l}</li>)}</ul></>
            : <><h2>या कोर्सविषयी</h2><p className="about">{c.description}</p></>}
          <h2>कोर्समधील विषय</h2><p>{mr(c.curriculum.length)} विषय, {mr(total)} व्हिडिओ.</p>
          {c.curriculum.map((m: any, i: number) => {
            const v = chapterInfo(m);
            return (
              <section className="vishay" id={`vishay-${i + 1}`} key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {v.img && <img src={v.img} alt="" loading="lazy" width={800} height={450} />}
                <div><h3>{v.title}</h3>{v.about && <p className="what">{v.about}</p>}
                  {v.pdf && (owns || m.pdfOpen ? <a className="more" href={v.pdf} target="_blank" rel="noopener noreferrer">या विषयाची PDF उघडा</a> : <p className="tiny">या विषयाची PDF कोर्स घेतल्यावर मिळते.</p>)}</div>
                <details><summary>व्हिडिओंची यादी<small>{mr(m.lessons.length)} व्हिडिओ</small></summary>
                  <ol>{m.lessons.map((l: any, j: number) => <li key={j}>{lessonName(m.moduleTitle, l.title)} <small>{lessonTime(l)}</small></li>)}</ol></details>
              </section>
            );
          })}
        </div>
        <div className="offer">
          {owns ? <><h2>हा कोर्स तुमच्याकडे आहे.</h2><Link className="btn" href={`/my-courses/${id}`}>कोर्स पुढे पाहा</Link></>
            : <><Price price={c.price} discountPrice={c.discountPrice} />
              <Link className="btn" href={session ? `/checkout/${id}` : `/signup?callbackUrl=/checkout/${id}`}>कोर्स सुरू करा</Link>
              {!session && <p className="tiny">आधीच खाते आहे? <Link href={`/login?callbackUrl=/checkout/${id}`}>लॉगिन करा</Link></p>}</>}
          <ul><li>एकदाच पैसे भरा, आयुष्यभर पाहा</li><li>मोबाईल, टॅब किंवा कॉम्प्युटरवर पाहता येतो</li><li>कोर्स पूर्ण केल्यावर प्रमाणपत्र मिळते</li><li>UPI, Google Pay, PhonePe किंवा कार्डने पैसे भरा</li></ul>
          {!owns && <p className="tiny">कोर्स सुरू झाल्यावर पैसे परत मिळत नाहीत. घेण्याआधी <Link href="/terms">अटी आणि नियम</Link> वाचा.</p>}
        </div>
      </div></section>
      <Talk />
    </>
  );
}
