'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useFieldArray, useForm, type Control, type UseFormRegister, type UseFormSetValue } from 'react-hook-form';
import { api } from '@/components/site/Form';
import { lessonName, moduleName } from '@/lib/course';
import { extraVideo } from '@/lib/utils';

const kinds: Record<string, string> = {
  'Parenting Basics': 'Parenting basics', 'Child Development': 'Child development', Discipline: 'Discipline', 'Emotional Intelligence': 'Understanding emotions',
  'Teen Parenting': 'Teenagers', 'Special Needs': 'Children with special needs', 'Self Care for Parents': 'Self-care for parents', Other: 'Other',
};
interface Lesson { _id?: string; title: string; videoUrl: string; extraUrl?: string; duration: number; isFree: boolean; description: string; pdf?: Pdf }
interface Values { title: string; shortDescription: string; description: string; price: number; discountPrice: number | ''; category: string; status: string; curriculum: { _id?: string; moduleTitle: string; about?: string; pdf?: { file: string; name: string } | null; pdfOpen?: boolean; lessons: Lesson[] }[] }
const blank = (): Lesson => ({ title: '', videoUrl: '', duration: 0, isFree: false, description: '' });

export default function CourseForm({ course }: { course?: any }) {
  const { register, control, setValue, handleSubmit, formState: { errors } } = useForm<Values>({
    defaultValues: {
      title: course?.title ?? '', shortDescription: course?.shortDescription ?? '', description: course?.description ?? '',
      price: course?.price ?? 0, discountPrice: course?.discountPrice ?? '', category: course?.category ?? 'Parenting Basics', status: course?.status ?? 'draft',
      curriculum: course?.curriculum ?? [{ moduleTitle: '', lessons: [blank()] }],
    },
  });
  const mods = useFieldArray({ control, name: 'curriculum', keyName: 'key' });
  const [msg, setMsg] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);

  const save = async (v: Values) => {
    const price = Number(v.price), cut = Number(v.discountPrice) || 0;
    if (cut >= price && cut > 0) return setMsg({ kind: 'bad', text: 'The offer price must be lower than the full price.' });
    setBusy(true); setMsg({ kind: '', text: 'Saving…' });
    try {
      // null (not undefined) so that clearing the discount really removes it from a saved course.
      const body = { ...v, price, discountPrice: cut || (course ? null : undefined), ...(!course && { language: 'Marathi' }) };
      await api(course ? `/api/courses/${course._id}?byId=true` : '/api/courses', course ? 'PUT' : 'POST', body);
      window.location.href = '/admin/courses';
    } catch (e: any) { setMsg({ kind: 'bad', text: e.message }); setBusy(false); }
  };
  const bad = () => setMsg({ kind: 'bad', text: 'Please fill in the boxes marked in red. If a chapter is closed, open it to check.' });

  return (
    <form className="edit" onSubmit={handleSubmit(save, bad)} noValidate>
      <fieldset>
        <label htmlFor="title">Course name</label><input id="title" aria-invalid={errors.title ? true : undefined} {...register('title', { required: true, minLength: 2 })} />
        <label htmlFor="short">Short description</label><textarea id="short" rows={2} maxLength={300} aria-invalid={errors.shortDescription ? true : undefined} {...register('shortDescription', { required: true, minLength: 5 })} />
        <label htmlFor="desc">Full description</label><textarea id="desc" rows={5} aria-invalid={errors.description ? true : undefined} {...register('description', { required: true, minLength: 5 })} />
        <div className="cols">
          <div><label htmlFor="price">Full price (₹)</label><input id="price" type="number" min={0} aria-invalid={errors.price ? true : undefined} {...register('price', { required: true, min: 0 })} /></div>
          <div><label htmlFor="cut">Offer price (₹)</label><input id="cut" type="number" min={0} {...register('discountPrice')} /></div>
          <div><label htmlFor="cat">Category</label><select id="cat" {...register('category')}>{Object.entries(kinds).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
          <div><label htmlFor="status">Show on the website?</label><select id="status" {...register('status')}><option value="published">Yes, show it</option><option value="draft">No, keep as draft</option></select></div>
        </div>
      </fieldset>
      <fieldset><h2>Chapters and videos</h2><p>Open a chapter and add the link of each video from Bunny.</p>
        {mods.fields.map((m, i) => <Module key={m.key} i={i} saved={m} courseId={course?._id} setValue={setValue} control={control} register={register} remove={() => mods.remove(i)} errors={errors} />)}
        <div className="acts"><button type="button" onClick={() => mods.append({ moduleTitle: '', lessons: [blank()] })}>Add a chapter</button></div>
      </fieldset>
      <div className="save"><button className="btn" type="submit" disabled={busy}>Save</button><Link className="more" href="/admin/courses">Go back without saving</Link><p className={`msg ${msg.kind}`} role="status">{msg.text}</p></div>
    </form>
  );
}

function Module({ i, saved: chapter, courseId, setValue, control, register, remove, errors }: { i: number; saved: Values['curriculum'][number]; courseId?: string; setValue: UseFormSetValue<Values>; control: Control<Values>; register: UseFormRegister<Values>; remove: () => void; errors: any }) {
  const les = useFieldArray({ control, name: `curriculum.${i}.lessons`, keyName: 'key' });
  const saved = chapter.moduleTitle, e = errors.curriculum?.[i], n = les.fields.length;
  return (
    <details className="mod" open={!saved || undefined}>
      <summary>{i + 1}. {moduleName(saved) || 'New chapter'}<small>{n} videos</small></summary>
      <div className="in">
        <label htmlFor={`m${i}`}>Chapter name</label><input id={`m${i}`} aria-invalid={e?.moduleTitle ? true : undefined} {...register(`curriculum.${i}.moduleTitle`, { required: true })} />
        <label htmlFor={`a${i}`}>Chapter description</label><textarea id={`a${i}`} rows={5} placeholder="Tell parents what this chapter is about" {...register(`curriculum.${i}.about`)} />
        <ChapterPdf id={`p${i}`} courseId={courseId} chapterId={chapter._id} first={chapter.pdf} keep={pdf => setValue(`curriculum.${i}.pdf`, pdf)} />
        <label className="tick"><input type="checkbox" {...register(`curriculum.${i}.pdfOpen`)} /> Show this PDF to everyone, even without buying</label>
        <h3>Videos</h3>
        {les.fields.map((l, j) => (
          <div className="les" key={l.key}><b>{j + 1}</b>
            <input aria-label={`Name of video ${j + 1}`} title={lessonName(saved, l.title)} placeholder="Video name" aria-invalid={e?.lessons?.[j]?.title ? true : undefined} {...register(`curriculum.${i}.lessons.${j}.title`, { required: true })} />
            <input aria-label={`Link of video ${j + 1}`} placeholder="Bunny video link" {...register(`curriculum.${i}.lessons.${j}.videoUrl`)} />
            <span className="acts"><button className="del" type="button" aria-label={`Remove video ${j + 1}`} onClick={() => confirm('Remove this video from the course?') && les.remove(j)}>Remove</button></span>
            <input className="extra" aria-label={`Extra link of video ${j + 1}`} placeholder="Extra YouTube link, shown below the video (optional)" aria-invalid={e?.lessons?.[j]?.extraUrl ? true : undefined} {...register(`curriculum.${i}.lessons.${j}.extraUrl`, { validate: v => !v || !!extraVideo(v) })} />
            <LessonPdf id={`p${i}-${j}`} courseId={courseId} chapterId={chapter._id} lessonId={l._id} first={l.pdf} keep={pdf => setValue(`curriculum.${i}.lessons.${j}.pdf`, pdf)} /></div>
        ))}
        <div className="acts"><button type="button" onClick={() => les.append(blank())}>Add a video</button><button className="del" type="button" onClick={() => confirm(`Remove this chapter and its ${n} videos from the course?`) && remove()}>Remove this chapter</button></div>
      </div>
    </details>
  );
}

type Pdf = { file: string; name: string } | null;
const PART = 3 * 1024 * 1024;

function LessonPdf({ keep, ...rest }: { id: string; courseId?: string; chapterId?: string; lessonId?: string; first?: Pdf; keep: (p: Pdf) => void }) {
  const [name, setName] = useState(rest.first?.name);
  return <details className="lpdf"><summary>{name ? `PDF: ${name}` : 'Add PDF'}</summary><ChapterPdf {...rest} what="video" keep={p => { setName(p?.name); keep(p); }} /></details>;
}

/** The PDF is saved as soon as it is chosen; it does not wait for the save button. */
function ChapterPdf({ id, what = 'chapter', courseId, chapterId, lessonId, first, keep }: { id: string; what?: 'chapter' | 'video'; courseId?: string; chapterId?: string; lessonId?: string; first?: Pdf; keep: (p: Pdf) => void }) {
  const [pdf, setPdf] = useState<Pdf>(first ?? null);
  const [msg, setMsg] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  const video = what === 'video', label = video ? 'PDF for this video' : 'PDF for this chapter';
  if (!courseId || !chapterId || (video && !lessonId)) return <><b className="lab">{label}</b><p>Save this {what} first. Then you can add a PDF here.</p></>;
  const at = `/api/admin/chapter-pdf?course=${courseId}&chapter=${chapterId}${lessonId ? `&lesson=${lessonId}` : ''}`;
  const done = (p: Pdf, text: string) => { setPdf(p); keep(p); setMsg({ kind: 'good', text }); };
  const call = async (url: string, o: RequestInit) => {
    const r = await fetch(url, o), d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'The PDF could not be added. Please try again.');
    return d;
  };
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try { await work(); } catch (e: any) { setMsg({ kind: 'bad', text: e instanceof TypeError ? 'Please check your internet connection and try again.' : e.message }); }
    setBusy(false);
  };
  const add = (f: File) => run(async () => {
    if (f.size > 25 * 1024 * 1024) throw new Error('The PDF must be smaller than 25 MB.');
    if (!f.size) throw new Error('This file is empty.');
    const file = crypto.randomUUID(), of = Math.ceil(f.size / PART);
    let d: any;
    for (let n = 0; n < of; n++) {
      setMsg({ kind: '', text: `Adding PDF… ${Math.round(n / of * 100)}%` });
      d = await call(`${at}&file=${file}&n=${n}&of=${of}&name=${encodeURIComponent(f.name)}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f.slice(n * PART, (n + 1) * PART) });
    }
    done(d.pdf, 'PDF added.');
  });
  return (
    <><label htmlFor={id}>{label}</label>
      {pdf && <p className="acts"><a href={`/api/chapter-pdf/${pdf.file}`} target="_blank" rel="noopener noreferrer">{pdf.name}</a><button className="del" type="button" disabled={busy} onClick={() => confirm('Delete this PDF forever?') && run(async () => { await call(at, { method: 'DELETE' }); done(null, 'PDF removed.'); })}>Remove PDF</button></p>}
      <input id={id} type="file" accept="application/pdf,.pdf" disabled={busy} onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) add(f); }} />
      <p className={`msg ${msg.kind}`} role="status">{msg.text || (pdf ? 'If you choose a new file, it will replace the current PDF.' : 'The PDF is added as soon as you choose it. Maximum 25 MB.')}</p></>
  );
}
