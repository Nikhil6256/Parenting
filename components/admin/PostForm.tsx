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
    <Form className="edit" submit={on ? 'जतन करा आणि वेबसाईटवर दाखवा' : 'मसुदा जतन करा'} busy="जतन करत आहे…" onSend={save} after={<Link className="more" href="/admin/blog">जतन न करता परत जा</Link>}>
      <Field id="title" label="शीर्षक" defaultValue={post?.title} minLength={5} maxLength={200} />
      <label htmlFor="excerpt">थोडक्यात (एक-दोन वाक्ये)</label><textarea id="excerpt" name="excerpt" rows={2} required minLength={10} maxLength={300} defaultValue={post?.excerpt} />
      <label htmlFor="content">संपूर्ण लेख</label><textarea id="content" name="content" rows={16} required minLength={20} defaultValue={post?.content} />
      <Field id="coverImage" label="फोटोची लिंक (https:// ने सुरू होणारी)" type="url" pattern="https://.+" defaultValue={post?.coverImage} />
      <div className="cols"><div><Field id="tag" label="विषय (उदा. शिस्त)" required={false} defaultValue={post?.tags?.[0]} /></div><div><Field id="author" label="लेखक" defaultValue={post?.author || 'रुपाली'} /></div></div>
      <label className="tick"><input type="checkbox" checked={on} onChange={e => setOn(e.target.checked)} />हा लेख वेबसाईटवर दाखवा</label>
    </Form>
  );
}
