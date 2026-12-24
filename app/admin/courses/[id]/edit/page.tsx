import mongoose from 'mongoose';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongoose';
import Course from '@/models/Course';
import CourseForm from '@/components/admin/CourseForm';
import { say } from '@/lib/course';

export default async function EditCourse({ params }: { params: { id: string } }) {
  if (!mongoose.Types.ObjectId.isValid(params.id)) notFound();
  await dbConnect();
  const c = await Course.findById(params.id).lean() as any;
  if (!c) notFound();
  return <><div className="board-head"><h1>{say(c.title)}: बदल करा</h1></div><CourseForm course={JSON.parse(JSON.stringify(c))} /></>;
}
