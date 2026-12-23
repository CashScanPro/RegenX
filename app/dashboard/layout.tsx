import { redirect } from 'next/navigation';
import { getUser } from '@/lib/supabase/server';
import { canEnterMemberArea } from '@/lib/access';

export const dynamic = 'force-dynamic';

/** The member area is for subscribers (and the free-access list) only. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect('/login');
  if (!(await canEnterMemberArea(user))) redirect('/pricing?abonnement=requis');
  return <>{children}</>;
}
