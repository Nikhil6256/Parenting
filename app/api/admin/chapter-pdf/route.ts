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
  const q = new URL(req.url).searchParams, course = q.get('course') ?? '', chapter = q.get('chapter') ?? '';
  if (!mongoose.isValidObjectId(course) || !mongoose.isValidObjectId(chapter)) return no('Bad request');
  await dbConnect();
  const where = { _id: course, 'curriculum._id': chapter };
  const found = await Course.findOne(where, { 'curriculum.$': 1 }).lean() as any;
  if (!found) return no('हा विषय सापडला नाही. कोर्स आधी जतन करा.', 404);
  return { q, where, old: found.curriculum[0].pdf?.file as string | undefined };
}

// POST ?course&chapter&file=<uuid>&n=<part>&of=<parts>&name=<file name>, body = that part of the PDF.
export async function POST(req: NextRequest) {
  try {
    const t = await target(req);
    if (t instanceof NextResponse) return t;
    const file = t.q.get('file') ?? '', n = Number(t.q.get('n')), of = Number(t.q.get('of'));
    if (!/^[0-9a-f-]{36}$/.test(file) || file === t.old || !Number.isInteger(n) || !Number.isInteger(of) || of < 1 || of > MAX_PARTS || n < 0 || n >= of) return no('Bad request');
    const data = Buffer.from(await req.arrayBuffer());
    if (!data.length || data.length > PART) return no('Bad request');
    if (n === 0 && !data.subarray(0, 1024).includes('%PDF-')) return no('ही फाईल PDF नाही. PDF फाईल निवडा.');

    await PdfPart.updateOne({ file, n }, { data }, { upsert: true });
    if (n < of - 1) return NextResponse.json({ ok: true });

    if (await PdfPart.countDocuments({ file, n: { $lt: of } }) !== of) return no('PDF पूर्ण पोहोचली नाही. पुन्हा प्रयत्न करा.');
    const pdf = { file, name: (t.q.get('name') || 'PDF').slice(0, 200) };
    await Course.updateOne(t.where, { $set: { 'curriculum.$.pdf': pdf } });
    if (t.old) await PdfPart.deleteMany({ file: t.old });
    return NextResponse.json({ pdf });
  } catch (e) { console.error('chapter-pdf upload', e); return no('PDF जोडता आली नाही. पुन्हा प्रयत्न करा.', 500); }
}

export async function DELETE(req: NextRequest) {
  try {
    const t = await target(req);
    if (t instanceof NextResponse) return t;
    await Course.updateOne(t.where, { $unset: { 'curriculum.$.pdf': 1 } });
    if (t.old) await PdfPart.deleteMany({ file: t.old });
    return NextResponse.json({ ok: true });
  } catch (e) { console.error('chapter-pdf delete', e); return no('PDF काढता आली नाही. पुन्हा प्रयत्न करा.', 500); }
}
