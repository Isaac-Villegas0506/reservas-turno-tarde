import { redirect } from 'next/navigation';
import { verificarSesionAdmin } from '@/lib/actions/admin';
import { getAllReservas } from '@/lib/actions/reservas';
import { ReservasAdminClient } from './reservas-client';

export default async function ReservasAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ fecha?: string; docente?: string; aula?: string; grado?: string; seccion?: string }>;
}) {
  const isAdmin = await verificarSesionAdmin();
  if (!isAdmin) redirect('/admin');

  const params = await searchParams;
  const filters = {
    fecha: params.fecha,
    docente: params.docente,
    aulaId: params.aula ? parseInt(params.aula) : undefined,
    grado: params.grado,
    seccion: params.seccion,
  };

  const result = await getAllReservas(filters);
  const reservas = result.data || [];

  return <ReservasAdminClient reservas={reservas} filters={params} />;
}
