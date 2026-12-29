import type { Metadata } from 'next';
import { PostCard, Talk } from '@/components/site/Parts';
import { getPosts } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Articles for parents', description: 'Helpful articles in simple Marathi about anger, screen time and discipline.' };

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <section className="intro"><div className="wrap"><h1>Articles for parents</h1><p>Each takes five minutes to read, and you can use it at home today.</p></div></section>
      <section className="posts"><div className="wrap"><div className="three">{posts.map(p => <PostCard key={p.slug} p={p} />)}</div></div></section>
      <Talk />
    </>
  );
}
