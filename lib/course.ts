import lengths from './videoLengths.json';
import { chapterImage, modules } from './content';

const clean = (s = '') => s.trim().replace(/\s+/g, ' ');
const own: Record<string, string> = { 'Madatory for parents': 'A complete course that answers the questions parents face every day.' };
// Spelling corrections and the missing names of a few videos.
const names: Record<string, string> = {
  'Video 3 - 20 Daily Learning RItuals': 'Video 3 - 20 Daily Learning Rituals',
  'Video 2 - Why are Children so hooked to Screen?': 'Video 2 - Why are children so hooked to screens?',
  "Video 3 - How screen time affects your child's Brain?": "Video 3 - How screen time affects your child's brain",
  'Video 5 - What to do when you take the phone Away without a Fight?': 'Video 5 - How to take the phone away without a fight',
  'Day 2 - Concious Breathing': 'Day 2 - Conscious Breathing',
};
const stress: Record<string, string> = {
  'Video 7': 'Making a bad thing look much bigger', 'Video 8': 'Taking everything personally', 'Video 9': 'Wanting everything to be perfect',
  'Video 10': 'Judging everything from one event', 'Video 11': 'Quickly judging things as good or bad', 'Video 12': 'Blaming others', 'Video 13': 'Taking all the blame yourself',
};

/** Corrected wording for text saved in the course. Anything the admin renames is shown exactly as typed. */
export const say = (s?: string) => own[clean(s)] ?? s ?? '';
export const moduleName = (m?: string) => clean(m).replace(/^Module \d+\s*[:-]\s*(?=\S)/i, '');

/** Picture and text of a chapter: what the admin wrote, otherwise the short line from the site copy. */
export function chapterInfo(m: any) {
  const title = moduleName(m.moduleTitle), i = modules.findIndex(x => x.title === title);
  return { title, img: i < 0 ? '' : chapterImage(i), about: (m.about || modules[i]?.short || '') as string, pdf: m.pdf?.file ? `/api/chapter-pdf/${m.pdf.file}` : '' };
}
export const lessonName = (m: string, l: string) => {
  const t = clean(l);
  return names[t] ?? (moduleName(m) === 'Easy Stress Management' && stress[t] ? `${t} - ${stress[t]}` : t);
};

export function lessonTime(l: { videoUrl?: string; duration?: number }) {
  const id = l.videoUrl?.match(/[0-9a-f-]{36}/)?.[0];
  const t = id && (lengths as Record<string, string>)[id];
  if (t) return t;
  return l.duration ? `${l.duration} min` : '';
}

/** Removes everything a visitor should only get after buying. */
export function publicCourse(course: any) {
  return {
    ...course,
    curriculum: (course.curriculum || []).map((m: any) => ({
      ...m,
      lessons: (m.lessons || []).map(({ videoUrl, extraUrl, pdfUrl, pdf, ...rest }: any) => rest),
    })),
  };
}

export interface LessonView { id: string; title: string; time: string; done: boolean; pdf: string }
export interface PdfView { name: string; url: string }
export interface ModuleView { title: string; about: string; img: string; pdfs: PdfView[]; lessons: LessonView[] }

const pdfView = (p?: { file: string; name: string }): PdfView[] => (p?.file ? [{ name: p.name.replace(/\.pdf$/i, ''), url: `/api/chapter-pdf/${p.file}` }] : []);

export function courseProgress(course: any, watched: Set<string>, lastId?: string) {
  const modules: ModuleView[] = (course.curriculum || []).map((m: any) => ({
    title: moduleName(m.moduleTitle), about: chapterInfo(m).about, img: chapterInfo(m).img,
    pdfs: [m.pdf, ...(m.lessons || []).map((l: any) => l.pdf)].flatMap(pdfView),
    lessons: (m.lessons || []).map((l: any) => ({
      id: String(l._id), title: lessonName(m.moduleTitle, l.title), time: lessonTime(l), done: watched.has(String(l._id)), pdf: pdfView(l.pdf)[0]?.url ?? '',
    })),
  }));
  const all = modules.flatMap(m => m.lessons.map(l => ({ ...l, module: m.title })));
  const done = all.filter(l => l.done).length;
  const at = all.findIndex(l => l.id === lastId);
  // Carry on from the last opened video; if it is finished, take the next unwatched one.
  const next = (at >= 0 && !all[at].done ? all[at] : all.slice(at + 1).find(l => !l.done)) ?? all.find(l => !l.done) ?? all[0];
  return { modules, total: all.length, done, next, started: at >= 0 || done > 0 };
}
