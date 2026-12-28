import type { Metadata } from 'next';
import mongoose from 'mongoose';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import Course from '@/models/Course';
import { signEmbedUrl } from '@/lib/bunny';
import { formatBunnyVideoUrl } from '@/lib/utils';
import { courseProgress, say } from '@/lib/course';
import Player from './Player';

export const metadata: Metadata = { title: 'कोर्स पाहा' };
export const dynamic = 'force-dynamic';

interface Props { params: { courseId: string }; searchParams: { v?: string } }

export default async function CoursePlayerPage({ params, searchParams }: Props) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/login');
  if (!mongoose.Types.ObjectId.isValid(params.courseId)) notFound();

  await dbConnect();
  const user = await User.findById(session.user.id).lean() as any;
  const owns = (user?.purchasedCourses || []).some((id: any) => String(id) === params.courseId);
  // Only buyers get past this point. The admin may look too, to check the videos.
  if (!owns && session.user.role !== 'owner') redirect('/courses');
  const course = await Course.findById(params.courseId).lean() as any;
  if (!course) notFound();

  const p = courseProgress(course, new Set((user?.watchedLessons || []).map(String)), user?.lastLessons?.[params.courseId]);
  const media = Object.fromEntries(course.curriculum.flatMap((m: any) => m.lessons).map((l: any) => [String(l._id), {
    src: l.videoUrl ? signEmbedUrl(formatBunnyVideoUrl(l.videoUrl)) : '', pdf: l.pdf?.file ? `/api/chapter-pdf/${l.pdf.file}` : l.pdfUrl || '', note: l.description || '',
  }]));
  const first = searchParams.v && media[searchParams.v] ? searchParams.v : p.next?.id ?? '';
  return <Player courseId={params.courseId} title={say(course.title)} modules={p.modules} media={media} first={first} />;
}
