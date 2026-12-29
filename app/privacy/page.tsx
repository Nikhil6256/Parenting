import type { Metadata } from 'next';
import { Prose } from '@/components/site/Parts';
import { privacy } from '@/lib/content';

export const metadata: Metadata = { title: 'Privacy policy', description: privacy[0][1] };

export default function Page() {
  return <article className="art"><div className="wrap narrow"><h1>Privacy policy</h1><Prose b={privacy} /></div></article>;
}
