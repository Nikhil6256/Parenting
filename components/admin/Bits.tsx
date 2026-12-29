import Link from 'next/link';
import { formatDate, formatPrice } from '@/lib/utils';
import { say } from '@/lib/course';

export const status: Record<string, [string, string]> = {
  paid: ['Paid', 'ok'], created: ['Not paid', ''], failed: ['Failed', 'no'], refunded: ['Refunded', 'no'],
  published: ['On the website', 'ok'], draft: ['Draft', ''],
};
export const Tag = ({ s }: { s: string }) => <span className={`tag ${status[s]?.[1] ?? ''}`}>{status[s]?.[0] ?? s}</span>;

export function Orders({ list }: { list: any[] }) {
  return (
    <table className="tbl"><thead><tr><th>Parent</th><th>Course</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
      <tbody>{list.map(o => (
        <tr key={String(o._id)}>
          <td><b>{o.userId?.name || 'Account not found'}</b><small>{o.userId?.email}</small></td>
          <td data-t="Course">{say(o.courseId?.title) || 'Course not found'}</td>
          <td data-t="Amount" className="num">{formatPrice(o.amount)}</td>
          <td data-t="Date">{formatDate(o.createdAt)}</td>
          <td data-t="Status"><Tag s={o.status} /></td>
        </tr>))}</tbody></table>
  );
}

export function Search({ q, label }: { q: string; label: string }) {
  return <form className="find" role="search"><label htmlFor="q">{label}</label><input id="q" name="q" type="search" defaultValue={q} placeholder="Type and press Enter" /></form>;
}

export function Pages({ page, total, size, q, base }: { page: number; total: number; size: number; q: string; base: string }) {
  const last = Math.ceil(total / size);
  if (last < 2) return null;
  const to = (p: number) => `${base}?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;
  return <nav className="pages" aria-label="Pages">{page > 1 && <Link className="btn line" href={to(page - 1)}>Back</Link>}<span>Page {page} of {last}</span>{page < last && <Link className="btn line" href={to(page + 1)}>Next</Link>}</nav>;
}

/** Turns what was typed into a safe "contains" search. */
export const contains = (q: string) => ({ $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' });
export const pageOf = (p?: string) => Math.max(1, parseInt(p || '1', 10) || 1);
