import Link from 'next/link';
import { mr } from '@/lib/content';
import { formatDate, formatPrice } from '@/lib/utils';
import { say } from '@/lib/course';

export const status: Record<string, [string, string]> = {
  paid: ['पैसे मिळाले', 'ok'], created: ['पैसे भरले नाहीत', ''], failed: ['अयशस्वी', 'no'], refunded: ['पैसे परत दिले', 'no'],
  published: ['वेबसाईटवर आहे', 'ok'], draft: ['मसुदा', ''],
};
export const Tag = ({ s }: { s: string }) => <span className={`tag ${status[s]?.[1] ?? ''}`}>{status[s]?.[0] ?? s}</span>;

export function Orders({ list }: { list: any[] }) {
  return (
    <table className="tbl"><thead><tr><th>पालक</th><th>कोर्स</th><th>रक्कम</th><th>तारीख</th><th>स्थिती</th></tr></thead>
      <tbody>{list.map(o => (
        <tr key={String(o._id)}>
          <td><b>{o.userId?.name || 'खाते सापडले नाही'}</b><small>{o.userId?.email}</small></td>
          <td data-t="कोर्स">{say(o.courseId?.title) || 'कोर्स सापडला नाही'}</td>
          <td data-t="रक्कम" className="num">{formatPrice(o.amount)}</td>
          <td data-t="तारीख">{formatDate(o.createdAt)}</td>
          <td data-t="स्थिती"><Tag s={o.status} /></td>
        </tr>))}</tbody></table>
  );
}

export function Search({ q, label }: { q: string; label: string }) {
  return <form className="find" role="search"><label htmlFor="q">{label}</label><input id="q" name="q" type="search" defaultValue={q} placeholder="लिहा आणि Enter दाबा" /></form>;
}

export function Pages({ page, total, size, q, base }: { page: number; total: number; size: number; q: string; base: string }) {
  const last = Math.ceil(total / size);
  if (last < 2) return null;
  const to = (p: number) => `${base}?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;
  return <nav className="pages" aria-label="पाने">{page > 1 && <Link className="btn line" href={to(page - 1)}>मागे</Link>}<span>{mr(last)} पैकी पान {mr(page)}</span>{page < last && <Link className="btn line" href={to(page + 1)}>पुढे</Link>}</nav>;
}

/** Turns what was typed into a safe "contains" search. */
export const contains = (q: string) => ({ $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' });
export const pageOf = (p?: string) => Math.max(1, parseInt(p || '1', 10) || 1);
