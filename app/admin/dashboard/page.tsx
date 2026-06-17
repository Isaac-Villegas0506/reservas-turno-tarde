import { redirect } from 'next/navigation';
import { verificarSesionAdmin } from '@/lib/actions/admin';
import { getEstadisticas } from '@/lib/actions/reservas';
import { AdminDashboardClient } from './dashboard-client';

export default async function AdminDashboardPage() {
  const isAdmin = await verificarSesionAdmin();
  if (!isAdmin) {
    redirect('/admin');
  }

  const statsResult = await getEstadisticas();
  const stats = statsResult.data || { hoy: [], semana: [], aula1: [], aula2: [] };

  // Calcular estadísticas por grado y sección
  const reservasSemana = stats.semana;
  
  const porGrado = reservasSemana.reduce((acc: Record<string, number>, r: { grado: string }) => {
    acc[r.grado] = (acc[r.grado] || 0) + 1;
    return acc;
  }, {});

  const porSeccion = reservasSemana.reduce((acc: Record<string, number>, r: { seccion: string }) => {
    acc[r.seccion] = (acc[r.seccion] || 0) + 1;
    return acc;
  }, {});

  return (
    <AdminDashboardClient
      reservasHoy={stats.hoy}
      reservasSemana={stats.semana}
      totalAula1={stats.aula1.length}
      totalAula2={stats.aula2.length}
      porGrado={porGrado}
      porSeccion={porSeccion}
    />
  );
}
