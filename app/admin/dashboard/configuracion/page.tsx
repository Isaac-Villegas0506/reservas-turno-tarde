import { redirect } from 'next/navigation';
import { verificarSesionAdmin } from '@/lib/actions/admin';
import { getAppSettings } from '@/lib/actions/settings';
import { ConfiguracionClient } from './configuracion-client';

export default async function ConfiguracionPage() {
  const isAdmin = await verificarSesionAdmin();
  if (!isAdmin) redirect('/admin');

  const settings = await getAppSettings();

  return <ConfiguracionClient settings={settings} />;
}
