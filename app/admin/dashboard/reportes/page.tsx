import { verifyAdmin } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ReportesClient } from './reportes-client';

export const metadata = {
  title: 'Reportes | Panel Admin',
};

export default async function ReportesPage() {
  const isAuth = await verifyAdmin();
  if (!isAuth) {
    redirect('/admin');
  }

  return <ReportesClient />;
}
