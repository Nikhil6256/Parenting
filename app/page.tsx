import type { Metadata } from 'next';
import Link from 'next/link';
import Situations from '@/components/site/Situations';
import { Talk, Price, PostCard, Topics } from '@/components/site/Parts';
import { reviews, faqs } from '@/lib/content';
import { getCourses, getPosts } from '@/lib/data';
import { say } from '@/lib/course';

export const metadata: Metadata = {
  title: { absolute: 'Rise With Rupali | मराठी पालकांसाठी पालकत्व मार्गदर्शन' },
  description: 'मुलांचा हट्ट, राग, मोबाईल आणि अभ्यास. रोजच्या अडचणी न ओरडता कशा सोडवायच्या, हे सोप्या मराठीत शिका. रुपाली मॅडमचा ८६ व्हिडिओंचा ऑनलाईन कोर्स.',
};
export const revalidate = 60;

export default async function HomePage() {
  const [courses, posts] = await Promise.all([getCourses(), getPosts()]);
  const c = courses.find(x => x.slug === 'silver-package') ?? courses[0];
  const link = c ? `/courses/${c.slug}` : '/courses';
  return (
    <>
      <section className="hero"><div className="say">
        <h1>न ओरडताही मुले ऐकतात.</h1>
        <p>हट्ट, राग, मोबाईल, अभ्यास. घरातल्या या रोजच्या अडचणी शांतपणे कशा सोडवायच्या, हे रुपाली मॅडम सोप्या मराठीत शिकवतात.</p>
        <div className="row"><Link className="btn" href={link}>कोर्स पाहा</Link><a className="btn line" href="#prasang">आधी एक उदाहरण पाहा</a></div>
      </div><figure>{/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/site/rupali-hero.jpg" alt="हात बांधून उभ्या असलेल्या रुपाली मॅडम" width={1300} height={1950} /></figure></section>

      <section className="strip"><ul className="wrap">
        <li><b>८६</b> व्हिडिओ</li><li><b>सोप्या</b> मराठीत</li><li><b>१ ते १८</b> वर्षांच्या मुलांसाठी</li><li><b>आयुष्यभर</b> पाहता येतो</li>
      </ul></section>

      <section className="case" id="prasang"><div className="wrap">
        <header><h2>आज घरी काय झाले?</h2><p>प्रसंग निवडा आणि त्या वेळी काय म्हणता येईल, ते पाहा.</p></header>
        <Situations />
      </div></section>

      <section className="who"><div className="wrap">{/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/tutor/rupali-2.jpg" alt="आपल्या कार्यालयात उभ्या असलेल्या रुपाली मॅडम" loading="lazy" width={682} height={1024} />
        <div><h2>नमस्कार, मी रुपाली.</h2>
          <p>सततच्या ओरडण्यामुळे पालक आणि मुले एकमेकांपासून दूर जातात, हे मी जवळून पाहिले आहे. बदलाची सुरुवात घरातूनच व्हायला हवी, हे तेव्हा मला जाणवले.</p>
          <p>दोन वर्षांहून अधिक काळ मी पालकांना मार्गदर्शन करते आहे. पुस्तकी उपदेश न करता, आजच्या आज घरी करून पाहता येईल असे उपाय मी सांगते.</p>
          <blockquote>पालकत्व म्हणजे परिपूर्ण असणे नव्हे. मुलांसोबत आपणही शिकत राहणे, म्हणजे पालकत्व.</blockquote>
          <Link className="more" href="/about">माझ्याविषयी अधिक वाचा</Link></div>
      </div></section>

      <section className="course"><div className="wrap">
        <header><h2>एकाच कोर्समध्ये पालकत्वाचे आठ विषय</h2><p>रोज थोडे शिका आणि त्याच दिवशी घरी करून पाहा.</p></header>
        <Topics />
        {c && <div className="buy"><div><h3>{say(c.title)}</h3><p>आठही विषय, सर्व ८६ व्हिडिओ. एकदाच पैसे भरा आणि आयुष्यभर पाहा.</p></div><Price {...c} /><Link className="btn" href={link}>कोर्सची पूर्ण माहिती</Link></div>}
      </div></section>

      <section className="words"><div className="wrap"><h2>पालक काय म्हणतात?</h2>
        <div className="three">{reviews.map(r => <figure key={r.name}><blockquote>{r.text}</blockquote><figcaption><b>{r.name}</b>{r.place}</figcaption></figure>)}</div>
      </div></section>

      <section className="posts"><div className="wrap"><header><h2>पालकांसाठी उपयोगी लेख</h2><Link className="more" href="/blog">सर्व लेख वाचा</Link></header>
        <div className="three">{posts.slice(0, 3).map(p => <PostCard key={p.slug} p={p} />)}</div></div></section>

      <section className="faq"><div className="wrap"><div><h2>पालक नेहमी विचारतात</h2><p>तुमचा प्रश्न येथे नसेल, तर थेट विचारा.</p><Link className="more" href="/contact">प्रश्न विचारा</Link></div>
        <div>{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
      <Talk />
    </>
  );
}
