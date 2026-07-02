import { redirect } from 'next/navigation';
import { verificarSesionAdmin } from '@/lib/actions/admin';
import { getSolicitudesEliminacion } from '@/lib/actions/reservas';
import { SolicitudesClient } from './solicitudes-client';

export default async function SolicitudesPage() {
  const isAdmin = await verificarSesionAdmin();
  if (!isAdmin) redirect('/admin');

  const result = await getSolicitudesEliminacion();

  return <SolicitudesClient solicitudes={result.data || []} />;
}
