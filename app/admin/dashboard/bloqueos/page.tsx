import { redirect } from 'next/navigation';
import { verificarSesionAdmin } from '@/lib/actions/admin';
import { getBloqueos } from '@/lib/actions/bloqueos';
import { BloqueosAdminClient } from './bloqueos-client';

export default async function BloqueosAdminPage() {
  const isAdmin = await verificarSesionAdmin();
  if (!isAdmin) redirect('/admin');

  const result = await getBloqueos();
  const bloqueos = result.data || [];

  return <BloqueosAdminClient bloqueos={bloqueos} />;
}
