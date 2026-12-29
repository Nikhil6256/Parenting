import Link from 'next/link';
import dbConnect from '@/lib/mongoose';
import BlogPost from '@/models/BlogPost';
import { contains, pageOf, Pages, Search, Tag } from '@/components/admin/Bits';
import DeleteButton from '@/components/admin/DeleteButton';
import { formatDate } from '@/lib/utils';

const size = 20;

export default async function BlogAdmin({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  await dbConnect();
  const q = (searchParams.q || '').trim(), page = pageOf(searchParams.page);
  const filter: any = q ? { title: contains(q) } : {};
  const [list, total] = await Promise.all([BlogPost.find(filter).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).lean() as Promise<any[]>, BlogPost.countDocuments(filter)]);
  return (
    <>
      <div className="board-head"><div><h1>Articles</h1><p>{total} written by you. The three articles that came with the website are not listed here.</p></div><Link className="btn" href="/admin/blog/new">Write an article</Link></div>
      {(total > 0 || q) && <Search q={q} label="Search by article title" />}
      {list.length ? (
        <table className="tbl"><thead><tr><th>Title</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{list.map(p => <tr key={String(p._id)}><td><b>{p.title}</b></td><td data-t="Date">{formatDate(p.createdAt)}</td><td data-t="Status"><Tag s={p.status} /></td>
            <td><div className="acts"><Link href={`/admin/blog/${p._id}/edit`}>Edit</Link>{p.status === 'published' && <Link href={`/blog/${p.slug}`}>View article</Link>}<DeleteButton url={`/api/blog/${encodeURIComponent(p.slug)}`} name={p.title} ask={`Delete the article "${p.title}" forever?`} /></div></td></tr>)}</tbody></table>
      ) : <p className="none">{q ? 'No article found with this title.' : 'You have not written any articles yet.'}</p>}
      <Pages page={page} total={total} size={size} q={q} base="/admin/blog" />
    </>
  );
}
