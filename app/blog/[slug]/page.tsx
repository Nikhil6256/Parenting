import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongoose';
import BlogPost from '@/models/BlogPost';
import { PostCard, Prose, Talk } from '@/components/site/Parts';
import { posts as own, type Block } from '@/lib/content';
import { getPosts } from '@/lib/data';
import { formatDate } from '@/lib/utils';

interface Props { params: { slug: string } }

async function find(slug: string) {
  try {
    await dbConnect();
    const p = await BlogPost.findOne({ slug, status: 'published' }).lean() as any;
    if (p) return { title: p.title, intro: p.excerpt, img: p.coverImage, alt: '', by: p.author, date: formatDate(p.publishedAt || p.createdAt), body: null as Block[] | null, text: p.content as string };
  } catch (e) { console.error('blog post', e); }
  const p = own.find(x => x.slug === slug);
  return p ? { ...p, by: 'रुपाली', body: p.body, text: '' } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params.slug);
  return p ? { title: p.title, description: p.intro, openGraph: { title: p.title, description: p.intro, images: [p.img] } } : { title: 'लेख सापडला नाही' };
}

export default async function BlogDetailPage({ params }: Props) {
  const p = await find(params.slug);
  if (!p) notFound();
  const more = (await getPosts()).filter(x => x.slug !== params.slug).slice(0, 2);
  return (
    <>
      <article className="art"><div className="wrap narrow"><p className="crumb"><Link href="/blog">सर्व लेख</Link></p><h1>{p.title}</h1><p className="by">{p.by}, {p.date}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.img} alt={p.alt} width={1200} height={800} />{p.body ? <Prose b={p.body} /> : <p className="about">{p.text}</p>}</div></article>
      <section className="posts"><div className="wrap"><h2>हेही वाचा</h2><div className="three two">{more.map(x => <PostCard key={x.slug} p={x} />)}</div></div></section>
      <Talk />
    </>
  );
}
