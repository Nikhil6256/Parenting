import dbConnect from './mongoose';
import Course from '@/models/Course';
import BlogPost from '@/models/BlogPost';
import { publicCourse } from './course';
import { posts as own } from './content';
import type { Card } from '@/components/site/Parts';

export async function getCourses(): Promise<any[]> {
  try {
    await dbConnect();
    const list = await Course.find({ status: 'published' }).sort({ enrolledCount: -1, createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(list)).map(publicCourse);
  } catch (e) { console.error('getCourses', e); return []; }
}

export const fromDb = (p: any): Card => ({ slug: p.slug, img: p.coverImage, alt: '', topic: p.tags?.[0] || '', title: p.title, intro: p.excerpt });

/** Posts written in the admin first, then the built-in ones. */
export async function getPosts(): Promise<Card[]> {
  let list: any[] = [];
  try {
    await dbConnect();
    list = await BlogPost.find({ status: 'published' }).sort({ publishedAt: -1, createdAt: -1 }).limit(20).lean();
  } catch (e) { console.error('getPosts', e); }
  const mine = list.map(fromDb);
  return [...mine, ...own.filter(p => !mine.some(m => m.slug === p.slug))];
}
