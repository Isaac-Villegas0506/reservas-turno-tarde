'use client';

import { useRouter } from 'next/navigation';
import { logoutAdmin } from '@/lib/actions/admin';
import { Reserva } from '@/types';
import { GRADOS, SECCIONES } from '@/lib/schedule';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AdminDashboardClientProps {
  reservasHoy: Reserva[];
  reservasSemana: Reserva[];
  totalAula1: number;
  totalAula2: number;
  porGrado: Record<string, number>;
  porSeccion: Record<string, number>;
}

function StatCard({
  icon,
  label,
  value,
  color = 'primary',
}: {
  icon: string;
  label: string;
  value: number | string;
  color?: string;
}) {
  const colorMap: Record<string, string> = {
    primary: 'bg-primary-container/30 text-primary',
    green: 'bg-[#DCFCE7] text-[#065F46]',
    orange: 'bg-[#FFF7ED] text-[#9A3412]',
    blue: 'bg-[#EFF6FF] text-[#1D4ED8]',
  };

  return (
    <div className="bg-surface rounded-xl border border-outline-variant p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      </div>
      <div>
        <p className="text-headline-md font-bold text-on-surface">{value}</p>
        <p className="text-label-sm text-secondary">{label}</p>
      </div>
    </div>
  );
}

function BarChart({
  data,
  keys,
  total,
}: {
  data: Record<string, number>;
  keys: readonly string[];
  total: number;
}) {
  if (total === 0) {
    return <p className="text-label-md text-secondary py-2">Sin datos esta semana</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {keys.map((key) => {
        const count = data[key] || 0;
        const pct = total > 0 ? (count / total) * 100 : 0;
        return (
          <div key={key} className="flex items-center gap-2">
            <span className="text-label-sm text-secondary w-8 text-right shrink-0">{key}</span>
            <div className="flex-1 bg-surface-container rounded-full h-2">
              <div
                className="bg-primary-container rounded-full h-2 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-label-sm text-on-surface-variant w-4 shrink-0">{count}</span>
          </div>
        );
      })}
    </div>
  );
}

export function AdminDashboardClient({
  reservasHoy,
  reservasSemana,
  totalAula1,
  totalAula2,
  porGrado,
  porSeccion,
}: AdminDashboardClientProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await logoutAdmin();
    router.push('/admin');
    router.refresh();
  };

  const fechaHoy = format(new Date(), "EEEE d 'de' MMMM, yyyy", { locale: es });
  const totalSemana = reservasSemana.length;

  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      {/* Header Admin */}
      <header className="bg-surface sticky top-0 z-40 px-container-padding py-stack-md border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img 
              src="/logopl.png" 
              alt="Logo AIP" 
              className="w-10 h-10 object-contain" 
            />
            <div>
              <h1 className="text-headline-lg-mobile font-extrabold text-primary">Panel Admin</h1>
              <p className="text-body-md text-secondary mt-0.5 capitalize">{fechaHoy}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-label-md text-secondary hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            Salir
          </button>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-gutter py-stack-md flex flex-col gap-stack-lg lg:gap-8">
        {/* Nav Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => router.push('/admin/dashboard/reservas')}
            className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-3 hover:bg-surface-container transition-colors text-left"
          >
            <span className="material-symbols-outlined text-primary text-[24px]">event_note</span>
            <div>
              <p className="text-body-md font-semibold text-on-surface">Reservas</p>
              <p className="text-label-sm text-secondary">Ver y gestionar</p>
            </div>
          </button>
          <button
            onClick={() => router.push('/admin/dashboard/bloqueos')}
            className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-3 hover:bg-surface-container transition-colors text-left"
          >
            <span className="material-symbols-outlined text-[#F97316] text-[24px]">block</span>
            <div>
              <p className="text-body-md font-semibold text-on-surface">Bloqueos</p>
              <p className="text-label-sm text-secondary">Bloquear fechas</p>
            </div>
          </button>
          <button
            onClick={() => router.push('/admin/dashboard/reportes')}
            className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-3 hover:bg-surface-container transition-colors text-left"
          >
            <span className="material-symbols-outlined text-[#0B7A3E] text-[24px]">bar_chart</span>
            <div>
              <p className="text-body-md font-semibold text-on-surface">Reportes</p>
              <p className="text-label-sm text-secondary">Estadísticas mensuales</p>
            </div>
          </button>
        </div>

        {/* Row 1: Stats y Aulas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-stack-lg lg:gap-8">
          {/* Stats del día */}
          <section>
            <h2 className="text-headline-md font-semibold text-on-surface mb-3">Hoy</h2>
            <div className="grid grid-cols-2 gap-3 lg:gap-4">
              <StatCard
                icon="event_available"
                label="Reservas hoy"
                value={reservasHoy.length}
                color="primary"
              />
              <StatCard
                icon="calendar_month"
                label="Esta semana"
                value={totalSemana}
                color="blue"
              />
            </div>
          </section>

          {/* Uso por aula */}
          <section>
            <h2 className="text-headline-md font-semibold text-on-surface mb-3">Uso por aula</h2>
            <div className="grid grid-cols-2 gap-3 lg:gap-4">
              <StatCard icon="meeting_room" label="Aula AIP 1" value={totalAula1} color="green" />
              <StatCard icon="meeting_room" label="Aula AIP 2" value={totalAula2} color="orange" />
            </div>
          </section>
        </div>

        {/* Row 2: Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-stack-lg lg:gap-8 pb-8">
          {/* Uso por grado */}
          <section>
            <h2 className="text-headline-md font-semibold text-on-surface mb-3">
              Uso por grado <span className="text-label-md text-secondary font-normal">(esta semana)</span>
            </h2>
            <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6 h-[calc(100%-2.5rem)]">
              <BarChart data={porGrado} keys={GRADOS} total={totalSemana} />
            </div>
          </section>

          {/* Uso por sección */}
          <section>
            <h2 className="text-headline-md font-semibold text-on-surface mb-3">
              Uso por sección <span className="text-label-md text-secondary font-normal">(esta semana)</span>
            </h2>
            <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6 h-[calc(100%-2.5rem)]">
              <BarChart data={porSeccion} keys={SECCIONES} total={totalSemana} />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
