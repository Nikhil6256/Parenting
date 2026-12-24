import type { Metadata } from 'next';
import { PostCard, Talk } from '@/components/site/Parts';
import { getPosts } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'पालकांसाठी लेख', description: 'मुलांचा राग, मोबाईल आणि शिस्त यांविषयी सोप्या मराठीतील उपयोगी लेख.' };

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <section className="intro"><div className="wrap"><h1>पालकांसाठी लेख</h1><p>पाच मिनिटांत वाचून होतील आणि आजच घरी वापरता येतील.</p></div></section>
      <section className="posts"><div className="wrap"><div className="three">{posts.map(p => <PostCard key={p.slug} p={p} />)}</div></div></section>
      <Talk />
    </>
  );
}
