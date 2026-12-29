import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Comment from '@/models/Comment';
import Course from '@/models/Course';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

const id = z.string().regex(/^[0-9a-f]{24}$/i);
const listSchema = z.object({ course: id, lesson: id, before: id.optional() });
const addSchema = z.object({ courseId: id, lessonId: id, parent: id.optional(), text: z.string().trim().min(1, 'Write something first.').max(1000, 'Please keep it under 1000 characters.') });
const page = 20;

const no = (error: string, status: number) => NextResponse.json({ error }, { status });
const view = (c: any) => ({ id: String(c._id), by: String(c.userId), name: c.name, coach: c.coach, text: c.text, at: c.createdAt });

/** The account, when it may take part: the admin, or a parent who bought this course. */
const member = (user: { id: string; role: string }, courseId: string) =>
  User.findOne({ _id: user.id, ...(user.role === 'owner' ? { role: 'owner' } : { purchasedCourses: courseId }) }).select('name role').lean() as Promise<any>;

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return no('Please log in.', 401);
    const q = listSchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
    if (!q.success) return no('The information is not valid.', 400);
    const { course, lesson, before } = q.data;
    await dbConnect();
    const [me, list] = await Promise.all([
      member(session.user, course),
      Comment.find({ lessonId: lesson, courseId: course, parent: null, ...(before && { _id: { $lt: before } }) }).sort({ _id: -1 }).limit(page + 1).lean() as Promise<any[]>,
    ]);
    if (!me) return no('This course is not in your account.', 403);
    const shown = list.slice(0, page);
    const replies = shown.length ? await Comment.find({ parent: { $in: shown.map(c => c._id) } }).sort({ _id: 1 }).limit(500).lean() as any[] : [];
    return NextResponse.json({
      comments: shown.map(c => ({ ...view(c), replies: replies.filter(r => String(r.parent) === String(c._id)).map(view) })),
      more: list.length > page,
    });
  } catch (e) { console.error('comments list', e); return no('Comments could not be loaded.', 500); }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return no('Please log in.', 401);
    const input = addSchema.safeParse(await req.json().catch(() => null));
    if (!input.success) return no(input.error.issues[0].path[0] === 'text' ? input.error.issues[0].message : 'The information is not valid.', 400);
    const { courseId, lessonId, parent, text } = input.data;
    await dbConnect();
    const [me, lesson, recent, first] = await Promise.all([
      member(session.user, courseId),
      Course.exists({ _id: courseId, 'curriculum.lessons._id': lessonId }),
      Comment.countDocuments({ userId: session.user.id, createdAt: { $gt: new Date(Date.now() - 60000) } }),
      parent ? Comment.exists({ _id: parent, lessonId, courseId, parent: null }) : true,
    ]);
    if (!me) return no('This course is not in your account.', 403);
    if (!lesson) return no('Video not found.', 404);
    if (!first) return no('That comment was deleted.', 404);
    if (recent >= 5 && me.role !== 'owner') return no('That was a lot of comments. Please wait a minute and try again.', 429);
    const c = await Comment.create({ courseId, lessonId, parent: parent ?? null, userId: me._id, name: me.name, coach: me.role === 'owner', text });
    return NextResponse.json({ comment: { ...view(c), replies: [] } }, { status: 201 });
  } catch (e) { console.error('comment add', e); return no('Your comment was not posted. Please try again.', 500); }
}

/** People delete their own comments; the admin deletes any. Replies go with the comment they answer. */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return no('Please log in.', 401);
    const which = id.safeParse(new URL(req.url).searchParams.get('id'));
    if (!which.success) return no('The information is not valid.', 400);
    await dbConnect();
    const c = await Comment.findOneAndDelete({ _id: which.data, ...(session.user.role === 'owner' ? {} : { userId: session.user.id }) });
    if (!c) return no('Comment not found.', 404);
    await Comment.deleteMany({ parent: c._id });
    return NextResponse.json({ ok: true });
  } catch (e) { console.error('comment delete', e); return no('The comment was not deleted. Please try again.', 500); }
}
