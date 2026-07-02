'use client';

import { BarChart3, CalendarCheck2, CalendarDays, DoorOpen, UsersRound } from 'lucide-react';
import { Reserva } from '@/types';
import { GRADOS, SECCIONES } from '@/lib/schedule';
import { AdminSection, AdminShell } from '@/components/admin-shell';

interface AdminDashboardClientProps {
  reservasHoy: Reserva[];
  reservasSemana: Reserva[];
  totalAula1: number;
  totalAula2: number;
  porGrado: Record<string, number>;
  porSeccion: Record<string, number>;
}

function StatCard({
  icon: Icon,
  label,
  value,
  helper,
}: {
  icon: typeof CalendarCheck2;
  label: string;
  value: number | string;
  helper?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-slate-950">{value}</p>
        </div>
        <div className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Icon size={21} />
        </div>
      </div>
      {helper && <p className="mt-3 text-xs font-medium text-slate-500">{helper}</p>}
    </div>
  );
}

function BarList({
  data,
  keys,
  total,
}: {
  data: Record<string, number>;
  keys: readonly string[];
  total: number;
}) {
  if (total === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
        Sin datos esta semana.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {keys.map((key) => {
        const count = data[key] || 0;
        const pct = total > 0 ? (count / total) * 100 : 0;
        return (
          <div key={key} className="grid grid-cols-[42px_1fr_34px] items-center gap-3">
            <span className="text-right text-sm font-semibold text-slate-600">{key}</span>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-slate-900" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-sm font-semibold tabular-nums text-slate-500">{count}</span>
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
  const totalSemana = reservasSemana.length;

  return (
    <AdminShell
      title="Resumen"
      description="Vista rápida del uso de aulas, reservas del día y actividad semanal."
      eyebrow="Panel de administración"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarCheck2} label="Reservas hoy" value={reservasHoy.length} helper="Solo del turno activo" />
        <StatCard icon={CalendarDays} label="Esta semana" value={totalSemana} helper="Lunes a viernes" />
        <StatCard icon={DoorOpen} label="AIP 1" value={totalAula1} helper="Reservas acumuladas" />
        <StatCard icon={DoorOpen} label="AIP 2" value={totalAula2} helper="Reservas acumuladas" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1fr]">
        <AdminSection
          title="Uso por grado"
          description="Distribución de reservas de la semana actual."
          actions={<UsersRound size={20} className="text-slate-400" />}
        >
          <BarList data={porGrado} keys={GRADOS} total={totalSemana} />
        </AdminSection>

        <AdminSection
          title="Uso por sección"
          description="Cantidad de reservas registradas por sección."
          actions={<BarChart3 size={20} className="text-slate-400" />}
        >
          <BarList data={porSeccion} keys={SECCIONES} total={totalSemana} />
        </AdminSection>
      </div>
    </AdminShell>
  );
}
