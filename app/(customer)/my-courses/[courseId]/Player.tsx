'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ModuleView } from '@/lib/course';
import { mr } from '@/lib/content';
import PdfList from '@/components/site/PdfList';
import { api } from '@/components/site/Form';

interface Props { courseId: string; title: string; modules: ModuleView[]; media: Record<string, { src: string; pdf: string; note: string }>; first: string }

export default function Player({ courseId, title, modules, media, first }: Props) {
  const all = useMemo(() => modules.flatMap((m, mi) => m.lessons.map(l => ({ ...l, mi }))), [modules]);
  const [id, setId] = useState(first);
  const [seen, setSeen] = useState(() => new Set(all.filter(l => l.done).map(l => l.id)));
  const [problem, setProblem] = useState('');
  const at = all.findIndex(l => l.id === id);
  const now = all[at];
  const [openTopic, setOpenTopic] = useState(now?.mi ?? 0);

  const save = useCallback(async (lessonId: string, done?: boolean) => {
    try { await api('/api/progress', 'POST', { courseId, lessonId, done }); setProblem(''); return true; }
    catch { setProblem('तुम्ही कुठपर्यंत पाहिले, याची नोंद झाली नाही. इंटरनेट तपासा.'); return false; }
  }, [courseId]);

  useEffect(() => { if (id) save(id); }, [id, save]);
  useEffect(() => {
    const back = () => { const v = new URLSearchParams(location.search).get('v'); if (v && media[v]) setId(v); };
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, [media]);

  if (!now) return <div className="desk-main"><h1>{title}</h1><p className="lead">या कोर्समध्ये अजून व्हिडिओ नाहीत. लवकरच येतील.</p></div>;

  const go = (l: (typeof all)[number]) => {
    history.pushState(null, '', `?v=${l.id}`);
    setId(l.id); setOpenTopic(l.mi);
    scrollTo({ top: 0 });
  };
  const mark = async (lessonId: string, done: boolean) => {
    const put = (d: boolean) => setSeen(s => { const n = new Set(s); if (d) n.add(lessonId); else n.delete(lessonId); return n; });
    put(done);
    if (!(await save(lessonId, done))) put(!done);
  };
  const next = all[at + 1], prev = all[at - 1], done = seen.has(id), clip = media[id];

  return (
    <div className="learn-page">
      <div>
        <div className="frame">{clip?.src
          ? <iframe key={id} src={clip.src} title={now.title} allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          : <p>हा व्हिडिओ अजून जोडलेला नाही.</p>}</div>
        <p className="topic">{modules[now.mi].title}</p><h1>{now.title}</h1>
        <div className="row">
          <button className="btn" type="button" onClick={async () => { if (!done) mark(id, true); if (next) go(next); }} disabled={!next && done}>{next ? 'पाहून झाला, पुढचा दाखवा' : 'पाहून झाला'}</button>
          <button className="btn line" type="button" onClick={() => prev && go(prev)} disabled={!prev}>मागचा व्हिडिओ</button>
        </div>
        {done && <p className="msg good">हा व्हिडिओ तुम्ही पाहिला आहे. <button className="more" type="button" onClick={() => mark(id, false)}>ही नोंद काढा</button></p>}
        <p className="msg bad" role="status">{problem}</p>
        {clip?.note && <p className="note">{clip.note}</p>}
        {clip?.pdf && <a className="btn line" href={clip.pdf} target="_blank" rel="noopener noreferrer">या व्हिडिओची PDF उघडा</a>}
        {(modules[now.mi].about || modules[now.mi].img || !!modules[now.mi].pdfs.length) && <section className="chap"><h2>{modules[now.mi].title}: या विषयाबद्दल</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {modules[now.mi].img && <img src={modules[now.mi].img} alt="" width={800} height={450} />}
          {modules[now.mi].about && <p>{modules[now.mi].about}</p>}
          {!!modules[now.mi].pdfs.length && <><h3>या विषयाच्या PDF</h3><PdfList pdfs={modules[now.mi].pdfs} /></>}</section>}
      </div>
      <nav className="list-side" aria-label="कोर्समधील व्हिडिओ">
        <h2>{title}</h2>
        <div className="bar"><progress value={seen.size} max={all.length} aria-label="पाहून झालेले व्हिडिओ" /><span>{mr(all.length)} पैकी {mr(seen.size)}</span></div>
        {modules.map((m, i) => (
          <details key={i} open={openTopic === i} onToggle={e => { const o = e.currentTarget.open; setOpenTopic(t => (o ? i : t === i ? -1 : t)); }}>
            <summary>{m.title}<small>{mr(m.lessons.filter(l => seen.has(l.id)).length)}/{mr(m.lessons.length)}</small></summary>
            <ol>{m.lessons.map(l => <li key={l.id}><button type="button" className={seen.has(l.id) ? 'seen' : ''} aria-current={l.id === id ? 'true' : undefined} onClick={() => go({ ...l, mi: i })}><i aria-hidden="true" /><span>{l.title}{seen.has(l.id) && <span className="sr-only"> (पाहिला)</span>}{l.pdf && <em>PDF</em>}</span><small>{l.time}</small></button></li>)}</ol>
          </details>
        ))}
      </nav>
    </div>
  );
}
