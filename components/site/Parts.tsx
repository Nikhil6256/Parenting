import Link from 'next/link';
import { site, modules, chapterImage, type Block } from '@/lib/content';
import { formatPrice } from '@/lib/utils';

export function Talk() {
  return (
    <section className="end"><div className="wrap"><h2>Not sure if this course is right for you?</h2>
      <p>Tell us your child’s age and what you are struggling with. Rupali will tell you whether this course will help.</p>
      <div className="row"><a className="btn" href={`tel:${site.tel}`}>Call {site.phone}</a><Link className="btn line" href="/contact">Send a message</Link></div></div></section>
  );
}

export function Price({ price, discountPrice }: { price: number; discountPrice?: number }) {
  const cut = discountPrice && discountPrice < price;
  return (
    <p className="price"><strong>{formatPrice(cut ? discountPrice : price)}</strong>
      {cut ? <> <s>{formatPrice(price)}</s> <span>{Math.round((1 - discountPrice / price) * 100)}% off</span></> : null}</p>
  );
}

export const Topics = () => (
  <ul className="mods">{modules.map((m, i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <li key={m.title}><Link href={`/courses/silver-package#chapter-${i + 1}`}><h3><img src={chapterImage(i)} alt={m.title} loading="lazy" width={800} height={450} /></h3><p>{m.short}</p><small>{m.count} videos</small></Link></li>
  ))}</ul>
);

export interface Card { slug: string; img: string; alt: string; topic: string; title: string; intro: string }
export const PostCard = ({ p }: { p: Card }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <Link className="post" href={`/blog/${p.slug}`}><img src={p.img} alt={p.alt} loading="lazy" width={1200} height={800} />{p.topic && <small>{p.topic}</small>}<h3>{p.title}</h3><p>{p.intro}</p></Link>
);

export const Prose = ({ b }: { b: Block[] }) => <>{b.map(([h, t], i) => <div key={i}>{h && <h2>{h}</h2>}<p>{t}</p></div>)}</>;
