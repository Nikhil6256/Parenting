'use client';

import { useEffect, useState } from 'react';
import { api } from '@/components/site/Form';
import { formatDate } from '@/lib/utils';

interface Said { id: string; by: string; name: string; coach: boolean; text: string; at: string; replies?: Said[] }

export default function Comments({ courseId, lessonId, me, admin }: { courseId: string; lessonId: string; me: string; admin: boolean }) {
  const [list, setList] = useState<Said[] | null>(null);
  const [more, setMore] = useState(false);
  const [replyTo, setReplyTo] = useState('');
  const [problem, setProblem] = useState('');

  const load = async (before = '') => {
    setProblem('');
    try {
      const r = await fetch(`/api/comments?course=${courseId}&lesson=${lessonId}${before && `&before=${before}`}`);
      if (!r.ok) throw new Error();
      const d = await r.json();
      setList(l => (before ? [...(l ?? []), ...d.comments] : d.comments)); setMore(d.more);
    } catch { setProblem('Comments could not be loaded.'); }
  };
  // The parent component gives every video its own copy of this one, so this runs once per video.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const add = async (text: string, parent?: string) => {
    const { comment } = await api('/api/comments', 'POST', { courseId, lessonId, parent, text });
    setList(l => (parent ? (l ?? []).map(c => (c.id === parent ? { ...c, replies: [...(c.replies ?? []), comment] } : c)) : [comment, ...(l ?? [])]));
    setReplyTo('');
  };
  const remove = async (c: Said) => {
    if (!confirm(c.replies?.length ? 'Delete this comment and its replies?' : 'Delete this comment?')) return;
    setProblem('');
    try {
      await api(`/api/comments?id=${c.id}`, 'DELETE', {});
      setList(l => (l ?? []).filter(x => x.id !== c.id).map(x => ({ ...x, replies: x.replies?.filter(r => r.id !== c.id) })));
    } catch (e: any) { setProblem(e.message); }
  };
  const said = (c: Said) => (
    <><div className="who-said"><b>{c.name}</b>{c.coach && <em>Coach</em>}<small>{formatDate(c.at)}</small></div><p>{c.text}</p></>
  );
  const del = (c: Said) => (admin || c.by === me) && <button type="button" onClick={() => remove(c)}>Delete</button>;

  return (
    <section className="talk"><h2>Comments</h2>
      <Write label="Write a comment or ask a question" button="Post comment" send={t => add(t)} />
      <p className="msg bad" role="status">{problem}</p>
      {problem && !list && <button className="btn line" type="button" onClick={() => load()}>Try again</button>}
      {!list && !problem && <p className="tiny">Loading comments…</p>}
      {list?.length === 0 && <p className="tiny">No comments yet. Be the first to write one.</p>}
      {!!list?.length && <ul>{list.map(c => (
        <li key={c.id}>{said(c)}
          <button type="button" aria-expanded={replyTo === c.id} onClick={() => setReplyTo(r => (r === c.id ? '' : c.id))}>Reply</button>{del(c)}
          {!!c.replies?.length && <ul>{c.replies.map(r => <li key={r.id}>{said(r)}{del(r)}</li>)}</ul>}
          {replyTo === c.id && <Write label={`Reply to ${c.name}`} button="Post reply" send={t => add(t, c.id)} focus />}
        </li>))}</ul>}
      {more && <button className="btn line" type="button" onClick={() => list && load(list[list.length - 1].id)}>Show older comments</button>}
    </section>
  );
}

function Write({ label, button, send, focus }: { label: string; button: string; send: (text: string) => Promise<void>; focus?: boolean }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  const post = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return setBad('Write something first.');
    setBusy(true); setBad('');
    try { await send(text.trim()); setText(''); } catch (err: any) { setBad(err.message); }
    setBusy(false);
  };
  return (
    <form onSubmit={post}><label>{label}<textarea rows={3} maxLength={1000} value={text} autoFocus={focus} onChange={e => setText(e.target.value)} /></label>
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Posting…' : button}</button><p className="msg bad" role="status">{bad}</p></form>
  );
}
