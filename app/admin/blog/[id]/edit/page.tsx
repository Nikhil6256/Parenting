import mongoose from 'mongoose';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongoose';
import BlogPost from '@/models/BlogPost';
import PostForm from '@/components/admin/PostForm';

export default async function EditPost({ params }: { params: { id: string } }) {
  if (!mongoose.Types.ObjectId.isValid(params.id)) notFound();
  await dbConnect();
  const post = await BlogPost.findById(params.id).lean();
  if (!post) notFound();
  return <><div className="board-head"><h1>लेखात बदल करा</h1></div><PostForm post={JSON.parse(JSON.stringify(post))} /></>;
}
