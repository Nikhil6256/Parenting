import Link from 'next/link';
import dbConnect from '@/lib/mongoose';
import BlogPost from '@/models/BlogPost';
import { contains, pageOf, Pages, Search, Tag } from '@/components/admin/Bits';
import DeleteButton from '@/components/admin/DeleteButton';
import { mr } from '@/lib/content';
import { formatDate } from '@/lib/utils';

const size = 20;

export default async function BlogAdmin({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  await dbConnect();
  const q = (searchParams.q || '').trim(), page = pageOf(searchParams.page);
  const filter: any = q ? { title: contains(q) } : {};
  const [list, total] = await Promise.all([BlogPost.find(filter).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).lean() as Promise<any[]>, BlogPost.countDocuments(filter)]);
  return (
    <>
      <div className="board-head"><div><h1>लेख</h1><p>तुम्ही लिहिलेले {mr(total)}. वेबसाईटवर आधीपासून असलेले तीन लेख येथे दिसत नाहीत.</p></div><Link className="btn" href="/admin/blog/new">नवीन लेख लिहा</Link></div>
      {(total > 0 || q) && <Search q={q} label="लेखाचे शीर्षक शोधा" />}
      {list.length ? (
        <table className="tbl"><thead><tr><th>शीर्षक</th><th>तारीख</th><th>स्थिती</th><th>बदल</th></tr></thead>
          <tbody>{list.map(p => <tr key={String(p._id)}><td><b>{p.title}</b></td><td data-t="तारीख">{formatDate(p.createdAt)}</td><td data-t="स्थिती"><Tag s={p.status} /></td>
            <td><div className="acts"><Link href={`/admin/blog/${p._id}/edit`}>बदल करा</Link>{p.status === 'published' && <Link href={`/blog/${p.slug}`}>लेख पाहा</Link>}<DeleteButton url={`/api/blog/${encodeURIComponent(p.slug)}`} name={p.title} ask={`"${p.title}" हा लेख कायमचा काढून टाकायचा का?`} /></div></td></tr>)}</tbody></table>
      ) : <p className="none">{q ? 'या शीर्षकाचा लेख सापडला नाही.' : 'तुम्ही अजून लेख लिहिलेला नाही.'}</p>}
      <Pages page={page} total={total} size={size} q={q} base="/admin/blog" />
    </>
  );
}
