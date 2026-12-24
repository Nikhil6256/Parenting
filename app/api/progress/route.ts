import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import Course from '@/models/Course';

const id = z.string().regex(/^[0-9a-f]{24}$/i);
const schema = z.object({ courseId: id, lessonId: id, done: z.boolean().optional() });

// Remembers the last opened video and, when `done` is sent, whether it was watched.
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'लॉगिन करा' }, { status: 401 });
    const input = schema.safeParse(await req.json());
    if (!input.success) return NextResponse.json({ error: 'माहिती चुकीची आहे' }, { status: 400 });
    const { courseId, lessonId, done } = input.data;

    await dbConnect();
    if (!(await Course.exists({ _id: courseId, 'curriculum.lessons._id': lessonId }))) {
      return NextResponse.json({ error: 'व्हिडिओ सापडला नाही' }, { status: 404 });
    }
    const update: any = { $set: { [`lastLessons.${courseId}`]: lessonId } };
    if (done === true) update.$addToSet = { watchedLessons: lessonId };
    if (done === false) update.$pull = { watchedLessons: lessonId };
    const owns = session.user.role === 'owner' ? {} : { purchasedCourses: courseId };
    const r = await User.updateOne({ _id: session.user.id, ...owns }, update);
    if (!r.matchedCount) return NextResponse.json({ error: 'हा कोर्स तुमच्या खात्यात नाही' }, { status: 403 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'नोंद झाली नाही' }, { status: 500 });
  }
}
