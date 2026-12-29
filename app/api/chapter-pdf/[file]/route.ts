import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import User from '@/models/User';
import PdfPart from '@/models/PdfPart';

/** Opens the PDF of a chapter or a video. Only buyers and the admin may, unless the admin opened a chapter PDF to everyone. */
export async function GET(_req: NextRequest, { params }: { params: { file: string } }) {
  await dbConnect();
  const course = await Course.findOne({ $or: [{ 'curriculum.pdf.file': params.file }, { 'curriculum.lessons.pdf.file': params.file }] }).lean() as any;
  if (!course) return new NextResponse('PDF not found.', { status: 404 });
  const chapter = course.curriculum.find((m: any) => m.pdf?.file === params.file);
  const pdf = chapter?.pdf ?? course.curriculum.flatMap((m: any) => m.lessons).find((l: any) => l.pdf?.file === params.file).pdf;

  if (!(chapter?.pdfOpen && course.status === 'published')) {
    const user = (await getServerSession(authOptions))?.user;
    const may = user?.role === 'owner' || (user?.id && await User.exists({ _id: user.id, purchasedCourses: course._id }));
    if (!may) return new NextResponse('This PDF is only for parents who bought the course.', { status: 403 });
  }

  const parts = PdfPart.find({ file: params.file }).sort({ n: 1 }).lean().cursor();
  // Sent as a stream, because one whole reply may not be larger than 4.5 MB on the host.
  const body = new ReadableStream({
    async pull(c) { const p = await parts.next() as any; if (p) c.enqueue(new Uint8Array(p.data.buffer ?? p.data)); else c.close(); },
    cancel() { return parts.close(); },
  });
  return new NextResponse(body, { headers: {
    'Content-Type': 'application/pdf', 'Cache-Control': 'private, no-store',
    'Content-Disposition': `inline; filename="chapter.pdf"; filename*=UTF-8''${encodeURIComponent(pdf.name)}`,
  } });
}
