import type { Metadata } from 'next';
import { Prose } from '@/components/site/Parts';
import { terms } from '@/lib/content';

export const metadata: Metadata = { title: 'अटी आणि नियम', description: terms[0][1] };

export default function Page() {
  return <article className="art"><div className="wrap narrow"><h1>अटी आणि नियम</h1><Prose b={terms} /></div></article>;
}
