import Link from 'next/link';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import User from '@/models/User';
import { Tag } from '@/components/admin/Bits';
import DeleteButton from '@/components/admin/DeleteButton';
import { mr } from '@/lib/content';
import { say } from '@/lib/course';
import { formatPrice } from '@/lib/utils';

export default async function CoursesAdmin() {
  await dbConnect();
  const list = await Course.find().sort({ createdAt: -1 }).lean() as any[];
  const buyers = await Promise.all(list.map(c => User.countDocuments({ purchasedCourses: c._id })));
  return (
    <>
      <div className="board-head"><div><h1>कोर्स</h1><p>एकूण {mr(list.length)}</p></div><Link className="btn" href="/admin/courses/new">नवीन कोर्स जोडा</Link></div>
      {list.length ? (
        <table className="tbl"><thead><tr><th>कोर्स</th><th>किंमत</th><th>व्हिडिओ</th><th>पालक</th><th>स्थिती</th><th>बदल</th></tr></thead>
          <tbody>{list.map((c, i) => {
            const all = c.curriculum.flatMap((m: any) => m.lessons), name = say(c.title);
            return <tr key={String(c._id)}><td><b>{name}</b></td><td data-t="किंमत" className="num">{formatPrice(c.discountPrice || c.price)}</td><td data-t="व्हिडिओ">{mr(all.filter((l: any) => l.videoUrl).length)}/{mr(all.length)}</td><td data-t="पालक">{mr(buyers[i])}</td><td data-t="स्थिती"><Tag s={c.status} /></td>
              <td><div className="acts"><Link href={`/admin/courses/${c._id}/edit`}>बदल करा</Link><Link href={`/my-courses/${c._id}`}>व्हिडिओ पाहा</Link>
                {/* A bought course can never be removed by mistake; parents would lose their videos. */}
                {!buyers[i] && <DeleteButton url={`/api/courses/${encodeURIComponent(c.slug)}`} name={name} ask={`"${name}" कायमचा काढून टाकायचा का? हे परत आणता येणार नाही.`} />}</div></td></tr>;
          })}</tbody></table>
      ) : <p className="none">अजून एकही कोर्स जोडलेला नाही.</p>}
    </>
  );
}
