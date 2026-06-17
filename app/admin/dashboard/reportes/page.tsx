import { verificarSesionAdmin } from '@/lib/actions/admin';
import { redirect } from 'next/navigation';
import { ReportesClient } from './reportes-client';

export const metadata = {
  title: 'Reportes | Panel Admin',
};

export default async function ReportesPage() {
  const isAuth = await verificarSesionAdmin();
  if (!isAuth) {
    redirect('/admin');
  }

  return <ReportesClient />;
}
