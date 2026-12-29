import type { Metadata } from 'next';
import { Prose } from '@/components/site/Parts';
import { terms } from '@/lib/content';

export const metadata: Metadata = { title: 'Terms and conditions', description: terms[0][1] };

export default function Page() {
  return <article className="art"><div className="wrap narrow"><h1>Terms and conditions</h1><Prose b={terms} /></div></article>;
}
