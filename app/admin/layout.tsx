import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import Side from '@/components/admin/Side';

export const metadata: Metadata = { title: 'ॲडमिन', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'owner') redirect('/login?error=AccessDenied');
  return <div className="adm"><Side /><div className="board">{children}</div></div>;
}
