import type { Metadata } from 'next';
import Link from 'next/link';
import Situations from '@/components/site/Situations';
import { Talk, Price, PostCard, Topics } from '@/components/site/Parts';
import { reviews, faqs } from '@/lib/content';
import { getCourses, getPosts } from '@/lib/data';
import { say } from '@/lib/course';

export const metadata: Metadata = {
  title: { absolute: 'Rise With Rupali | Parenting guidance in Marathi' },
  description: 'Tantrums, anger, screen time and studies. Learn in simple Marathi how to handle them without shouting. Rupali’s online course with 86 videos.',
};
export const revalidate = 60;

export default async function HomePage() {
  const [courses, posts] = await Promise.all([getCourses(), getPosts()]);
  const c = courses.find(x => x.slug === 'silver-package') ?? courses[0];
  const link = c ? `/courses/${c.slug}` : '/courses';
  return (
    <>
      <section className="hero"><div className="say"><div lang="mr">
        <h1>न ओरडताही मुले ऐकतात.</h1>
        <p>हट्ट, राग, मोबाईल, अभ्यास. घरातल्या या रोजच्या अडचणी शांतपणे कशा सोडवायच्या, हे रुपाली मॅडम सोप्या मराठीत शिकवतात.</p></div>
        <div className="row"><Link className="btn" href={link}>See the course</Link><a className="btn line" href="#prasang">See an example first</a></div>
      </div><figure>{/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/site/rupali-hero.jpg" alt="Rupali standing with her arms crossed" width={1300} height={1950} /></figure></section>

      <section className="strip"><ul className="wrap">
        <li><b>86</b> videos</li><li><b>Simple</b> Marathi</li><li><b>1 to 18</b> years, every age</li><li><b>Lifetime</b> access</li>
      </ul></section>

      <section className="case" id="prasang" lang="mr"><div className="wrap">
        <header><h2>आज घरी काय झाले?</h2><p>प्रसंग निवडा आणि त्या वेळी काय म्हणता येईल, ते पाहा.</p></header>
        <Situations />
      </div></section>

      <section className="who"><div className="wrap">{/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/tutor/rupali-2.jpg" alt="Rupali standing in her office" loading="lazy" width={682} height={1024} />
        <div lang="mr"><h2>नमस्कार, मी रुपाली.</h2>
          <p>सततच्या ओरडण्यामुळे पालक आणि मुले एकमेकांपासून दूर जातात, हे मी जवळून पाहिले आहे. बदलाची सुरुवात घरातूनच व्हायला हवी, हे तेव्हा मला जाणवले.</p>
          <p>दोन वर्षांहून अधिक काळ मी पालकांना मार्गदर्शन करते आहे. पुस्तकी उपदेश न करता, आजच्या आज घरी करून पाहता येईल असे उपाय मी सांगते.</p>
          <blockquote>पालकत्व म्हणजे परिपूर्ण असणे नव्हे. मुलांसोबत आपणही शिकत राहणे, म्हणजे पालकत्व.</blockquote>
          <Link className="more" href="/about" lang="en">Read more about me</Link></div>
      </div></section>

      <section className="course"><div className="wrap">
        <header><h2>Eight parenting topics in one course</h2><p>Learn a little every day and try it at home the same day.</p></header>
        <Topics />
        {c && <div className="buy"><div><h3>{say(c.title)}</h3><p>All 8 chapters and 86 videos. Pay once and watch for life.</p></div><Price {...c} /><Link className="btn" href={link}>See course details</Link></div>}
      </div></section>

      <section className="words"><div className="wrap"><h2>What parents say</h2>
        <div className="three" lang="mr">{reviews.map(r => <figure key={r.name}><blockquote>{r.text}</blockquote><figcaption><b>{r.name}</b>{r.place}</figcaption></figure>)}</div>
      </div></section>

      <section className="posts"><div className="wrap"><header><h2>Helpful articles for parents</h2><Link className="more" href="/blog">Read all articles</Link></header>
        <div className="three">{posts.slice(0, 3).map(p => <PostCard key={p.slug} p={p} />)}</div></div></section>

      <section className="faq"><div className="wrap"><div><h2>Questions parents often ask</h2><p>If your question is not here, ask us directly.</p><Link className="more" href="/contact">Ask a question</Link></div>
        <div>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
      <Talk />
    </>
  );
}
