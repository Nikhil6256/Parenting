'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useFieldArray, useForm, type Control, type UseFormRegister } from 'react-hook-form';
import { api } from '@/components/site/Form';
import { mr } from '@/lib/content';
import { lessonName, moduleName } from '@/lib/course';

const kinds: Record<string, string> = {
  'Parenting Basics': 'पालकत्वाची ओळख', 'Child Development': 'मुलांचा विकास', Discipline: 'शिस्त', 'Emotional Intelligence': 'भावना समजून घेणे',
  'Teen Parenting': 'किशोरवयीन मुले', 'Special Needs': 'विशेष गरजा असलेली मुले', 'Self Care for Parents': 'पालकांची स्वतःची काळजी', Other: 'इतर',
};
interface Lesson { _id?: string; title: string; videoUrl: string; duration: number; isFree: boolean; description: string }
interface Values { title: string; shortDescription: string; description: string; price: number; discountPrice: number | ''; category: string; status: string; curriculum: { _id?: string; moduleTitle: string; lessons: Lesson[] }[] }
const blank = (): Lesson => ({ title: '', videoUrl: '', duration: 0, isFree: false, description: '' });

export default function CourseForm({ course }: { course?: any }) {
  const { register, control, handleSubmit, formState: { errors } } = useForm<Values>({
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
    if (cut >= price && cut > 0) return setMsg({ kind: 'bad', text: 'सवलतीची किंमत मूळ किमतीपेक्षा कमी हवी.' });
    setBusy(true); setMsg({ kind: '', text: 'जतन करत आहे…' });
    try {
      // null (not undefined) so that clearing the discount really removes it from a saved course.
      const body = { ...v, price, discountPrice: cut || (course ? null : undefined), ...(!course && { language: 'Marathi' }) };
      await api(course ? `/api/courses/${course._id}?byId=true` : '/api/courses', course ? 'PUT' : 'POST', body);
      window.location.href = '/admin/courses';
    } catch (e: any) { setMsg({ kind: 'bad', text: e.message }); setBusy(false); }
  };
  const bad = () => setMsg({ kind: 'bad', text: 'लाल रंगाच्या रकान्यांतील माहिती भरा. विषय बंद असेल, तर तो उघडून पाहा.' });

  return (
    <form className="edit" onSubmit={handleSubmit(save, bad)} noValidate>
      <fieldset>
        <label htmlFor="title">कोर्सचे नाव</label><input id="title" aria-invalid={errors.title ? true : undefined} {...register('title', { required: true, minLength: 2 })} />
        <label htmlFor="short">थोडक्यात माहिती</label><textarea id="short" rows={2} maxLength={300} aria-invalid={errors.shortDescription ? true : undefined} {...register('shortDescription', { required: true, minLength: 5 })} />
        <label htmlFor="desc">सविस्तर माहिती</label><textarea id="desc" rows={5} aria-invalid={errors.description ? true : undefined} {...register('description', { required: true, minLength: 5 })} />
        <div className="cols">
          <div><label htmlFor="price">मूळ किंमत (₹)</label><input id="price" type="number" min={0} aria-invalid={errors.price ? true : undefined} {...register('price', { required: true, min: 0 })} /></div>
          <div><label htmlFor="cut">सवलतीची किंमत (₹)</label><input id="cut" type="number" min={0} {...register('discountPrice')} /></div>
          <div><label htmlFor="cat">प्रकार</label><select id="cat" {...register('category')}>{Object.entries(kinds).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
          <div><label htmlFor="status">वेबसाईटवर दाखवायचा का?</label><select id="status" {...register('status')}><option value="published">हो, दाखवा</option><option value="draft">नाही, मसुदा ठेवा</option></select></div>
        </div>
      </fieldset>
      <fieldset><h2>विषय आणि व्हिडिओ</h2><p>विषयावर दाबा आणि Bunny मधील व्हिडिओची लिंक जोडा.</p>
        {mods.fields.map((m, i) => <Module key={m.key} i={i} saved={m.moduleTitle} control={control} register={register} remove={() => mods.remove(i)} errors={errors} />)}
        <div className="acts"><button type="button" onClick={() => mods.append({ moduleTitle: '', lessons: [blank()] })}>नवीन विषय जोडा</button></div>
      </fieldset>
      <div className="save"><button className="btn" type="submit" disabled={busy}>जतन करा</button><Link className="more" href="/admin/courses">जतन न करता परत जा</Link><p className={`msg ${msg.kind}`} role="status">{msg.text}</p></div>
    </form>
  );
}

function Module({ i, saved, control, register, remove, errors }: { i: number; saved: string; control: Control<Values>; register: UseFormRegister<Values>; remove: () => void; errors: any }) {
  const les = useFieldArray({ control, name: `curriculum.${i}.lessons`, keyName: 'key' });
  const e = errors.curriculum?.[i], n = les.fields.length;
  return (
    <details className="mod" open={!saved || undefined}>
      <summary>{mr(i + 1)}. {moduleName(saved) || 'नवीन विषय'}<small>{mr(n)} व्हिडिओ</small></summary>
      <div className="in">
        <label htmlFor={`m${i}`}>विषयाचे नाव</label><input id={`m${i}`} aria-invalid={e?.moduleTitle ? true : undefined} {...register(`curriculum.${i}.moduleTitle`, { required: true })} />
        {les.fields.map((l, j) => (
          <div className="les" key={l.key}><b>{mr(j + 1)}</b>
            <input aria-label={`व्हिडिओ ${mr(j + 1)} चे नाव`} title={lessonName(saved, l.title)} placeholder="व्हिडिओचे नाव" aria-invalid={e?.lessons?.[j]?.title ? true : undefined} {...register(`curriculum.${i}.lessons.${j}.title`, { required: true })} />
            <input aria-label={`व्हिडिओ ${mr(j + 1)} ची लिंक`} placeholder="Bunny व्हिडिओची लिंक" {...register(`curriculum.${i}.lessons.${j}.videoUrl`)} />
            <span className="acts"><button className="del" type="button" aria-label={`व्हिडिओ ${mr(j + 1)} काढा`} onClick={() => confirm('हा व्हिडिओ कोर्समधून काढायचा का?') && les.remove(j)}>काढा</button></span></div>
        ))}
        <div className="acts"><button type="button" onClick={() => les.append(blank())}>नवीन व्हिडिओ जोडा</button><button className="del" type="button" onClick={() => confirm(`हा विषय आणि त्यातील ${mr(n)} व्हिडिओ कोर्समधून काढायचे का?`) && remove()}>हा विषय काढा</button></div>
      </div>
    </details>
  );
}
