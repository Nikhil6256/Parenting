import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import UserBar from '@/components/dash/UserBar';

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  if (!(await getServerSession(authOptions))) redirect('/login?callbackUrl=/my-courses');
  return <div className="desk"><UserBar /><div className="wrap">{children}</div></div>;
}
