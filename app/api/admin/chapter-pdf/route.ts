import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import PdfPart from '@/models/PdfPart';

const PART = 3 * 1024 * 1024, MAX_PARTS = 9; // 27 MB; the form stops at 25 MB
const no = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function target(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'owner') return no('Forbidden', 403);
  const q = new URL(req.url).searchParams, course = q.get('course') ?? '', chapter = q.get('chapter') ?? '', lesson = q.get('lesson');
  if (!mongoose.isValidObjectId(course) || !mongoose.isValidObjectId(chapter) || (lesson !== null && !mongoose.isValidObjectId(lesson))) return no('Bad request');
  await dbConnect();
  const found = await Course.findById(course).lean() as any;
  const m = found?.curriculum.find((x: any) => String(x._id) === chapter);
  if (!m) return no('This chapter was not found. Save the course first.', 404);
  const l = lesson && m.lessons.find((x: any) => String(x._id) === lesson);
  if (lesson && !l) return no('This video was not found. Save the course first.', 404);
  const at = `curriculum.$[m].${lesson ? 'lessons.$[l].' : ''}pdf`;
  const id = (s: string) => new mongoose.Types.ObjectId(s);
  const set = (pdf?: { file: string; name: string }) => Course.updateOne({ _id: course }, pdf ? { $set: { [at]: pdf } } : { $unset: { [at]: 1 } },
    { arrayFilters: [{ 'm._id': id(chapter) }, ...(lesson ? [{ 'l._id': id(lesson) }] : [])] });
  return { q, set, old: (l || m).pdf?.file as string | undefined };
}

// Without &lesson the PDF belongs to the chapter, with it to that video.
// POST ?course&chapter[&lesson]&file=<uuid>&n=<part>&of=<parts>&name=<file name>, body = that part of the PDF.
export async function POST(req: NextRequest) {
  try {
    const t = await target(req);
    if (t instanceof NextResponse) return t;
    const file = t.q.get('file') ?? '', n = Number(t.q.get('n')), of = Number(t.q.get('of'));
    if (!/^[0-9a-f-]{36}$/.test(file) || file === t.old || !Number.isInteger(n) || !Number.isInteger(of) || of < 1 || of > MAX_PARTS || n < 0 || n >= of) return no('Bad request');
    const data = Buffer.from(await req.arrayBuffer());
    if (!data.length || data.length > PART) return no('Bad request');
    if (n === 0 && !data.subarray(0, 1024).includes('%PDF-')) return no('This file is not a PDF. Please choose a PDF file.');

    await PdfPart.updateOne({ file, n }, { data }, { upsert: true });
    if (n < of - 1) return NextResponse.json({ ok: true });

    if (await PdfPart.countDocuments({ file, n: { $lt: of } }) !== of) return no('The PDF did not upload fully. Please try again.');
    const pdf = { file, name: (t.q.get('name') || 'PDF').slice(0, 200) };
    await t.set(pdf);
    if (t.old) await PdfPart.deleteMany({ file: t.old });
    return NextResponse.json({ pdf });
  } catch (e) { console.error('chapter-pdf upload', e); return no('The PDF could not be added. Please try again.', 500); }
}

export async function DELETE(req: NextRequest) {
  try {
    const t = await target(req);
    if (t instanceof NextResponse) return t;
    await t.set();
    if (t.old) await PdfPart.deleteMany({ file: t.old });
    return NextResponse.json({ ok: true });
  } catch (e) { console.error('chapter-pdf delete', e); return no('The PDF could not be removed. Please try again.', 500); }
}
