import type { Metadata } from 'next';
import { Prose } from '@/components/site/Parts';
import { privacy } from '@/lib/content';

export const metadata: Metadata = { title: 'गोपनीयता धोरण', description: privacy[0][1] };

export default function Page() {
  return <article className="art"><div className="wrap narrow"><h1>गोपनीयता धोरण</h1><Prose b={privacy} /></div></article>;
}
