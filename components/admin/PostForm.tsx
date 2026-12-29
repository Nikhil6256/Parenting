'use client';

import { useState } from 'react';
import Link from 'next/link';
import Form, { Field, api } from '@/components/site/Form';

export default function PostForm({ post }: { post?: any }) {
  const [on, setOn] = useState(post?.status === 'published');
  const save = async (v: Record<string, string>) => {
    await api(post ? `/api/blog/${post._id}?byId=true` : '/api/blog', post ? 'PUT' : 'POST', {
      title: v.title, excerpt: v.excerpt, content: v.content, coverImage: v.coverImage, author: v.author,
      tags: v.tag ? [v.tag] : [], status: on ? 'published' : 'draft', readingTime: Math.max(1, Math.round(v.content.split(/\s+/).length / 180)),
    });
    window.location.href = '/admin/blog';
  };
  return (
    <Form className="edit" submit={on ? 'Save and show on the website' : 'Save draft'} busy="Saving…" onSend={save} after={<Link className="more" href="/admin/blog">Go back without saving</Link>}>
      <Field id="title" label="Title" defaultValue={post?.title} minLength={5} maxLength={200} />
      <label htmlFor="excerpt">Summary (one or two sentences)</label><textarea id="excerpt" name="excerpt" rows={2} required minLength={10} maxLength={300} defaultValue={post?.excerpt} />
      <label htmlFor="content">Full article</label><textarea id="content" name="content" rows={16} required minLength={20} defaultValue={post?.content} />
      <Field id="coverImage" label="Photo link (starting with https://)" type="url" pattern="https://.+" defaultValue={post?.coverImage} />
      <div className="cols"><div><Field id="tag" label="Topic (for example, Discipline)" required={false} defaultValue={post?.tags?.[0]} /></div><div><Field id="author" label="Author" defaultValue={post?.author || 'Rupali'} /></div></div>
      <label className="tick"><input type="checkbox" checked={on} onChange={e => setOn(e.target.checked)} />Show this article on the website</label>
    </Form>
  );
}
