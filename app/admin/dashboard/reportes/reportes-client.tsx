'use client';

import { useState, useEffect, useCallback, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { getReportesData, ReporteDatos } from '@/lib/actions/reportes';
import { GRADOS, SECCIONES } from '@/lib/schedule';
import { startOfWeek, endOfWeek, format } from 'date-fns';
import { es } from 'date-fns/locale';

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
    return <p className="text-label-md text-secondary py-2">Sin datos para este periodo</p>;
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

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export function ReportesClient() {
  const router = useRouter();
  
  const hoy = new Date();
  const [mesActual, setMesActual] = useState(hoy.getMonth() + 1);
  const [anioActual, setAnioActual] = useState(hoy.getFullYear());
  const [semanaActual, setSemanaActual] = useState(hoy);
  
  const [data, setData] = useState<ReporteDatos | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadData = useCallback(() => {
    startTransition(async () => {
      const inicioSemana = startOfWeek(semanaActual, { weekStartsOn: 1 });
      const finSemana = endOfWeek(semanaActual, { weekStartsOn: 1 });
      
      const res = await getReportesData(
        mesActual, 
        anioActual, 
        format(inicioSemana, 'yyyy-MM-dd'),
        format(finSemana, 'yyyy-MM-dd')
      );
      if (res.success && res.data) {
        setData(res.data);
      }
    });
  }, [mesActual, anioActual, semanaActual]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePrevWeek = () => {
    const nueva = new Date(semanaActual);
    nueva.setDate(nueva.getDate() - 7);
    setSemanaActual(nueva);
    setMesActual(nueva.getMonth() + 1);
    setAnioActual(nueva.getFullYear());
  };

  const handleNextWeek = () => {
    const nueva = new Date(semanaActual);
    nueva.setDate(nueva.getDate() + 7);
    setSemanaActual(nueva);
    setMesActual(nueva.getMonth() + 1);
    setAnioActual(nueva.getFullYear());
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      <header className="bg-surface sticky top-0 z-40 px-container-padding py-stack-md border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto flex items-center gap-3">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h1 className="text-headline-lg-mobile font-bold text-on-surface">Reportes</h1>
            <p className="text-label-sm text-secondary">Estadísticas mensuales y semanales</p>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-gutter py-stack-md flex flex-col gap-stack-lg lg:gap-8 pb-12">
        
        {/* Controles */}
        <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6 flex flex-col lg:flex-row gap-6 justify-between items-center">
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <select 
              value={mesActual} 
              onChange={(e) => setMesActual(Number(e.target.value))}
              className="h-10 px-3 bg-[#F3F4F6] rounded-lg text-body-md focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer flex-1 lg:w-48"
            >
              {MESES.map((mes, index) => (
                <option key={index} value={index + 1}>{mes}</option>
              ))}
            </select>
            <select 
              value={anioActual} 
              onChange={(e) => setAnioActual(Number(e.target.value))}
              className="h-10 px-3 bg-[#F3F4F6] rounded-lg text-body-md focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer w-24"
            >
              {[2024, 2025, 2026].map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end bg-[#F3F4F6] p-1 rounded-xl">
            <button 
              onClick={handlePrevWeek}
              className="p-2 rounded-lg hover:bg-white text-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            </button>
            <span className="text-label-md font-medium text-on-surface whitespace-nowrap px-2">
              Semana del {format(startOfWeek(semanaActual, { weekStartsOn: 1 }), "d 'de' MMM", { locale: es })}
            </span>
            <button 
              onClick={handleNextWeek}
              className="p-2 rounded-lg hover:bg-white text-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_right</span>
            </button>
          </div>
        </div>

        {isPending || !data ? (
          <div className="flex justify-center py-20">
            <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
          </div>
        ) : (
          <div className="flex flex-col gap-stack-lg lg:gap-8">
            {/* ====== SECCIÓN MES ====== */}
            <div>
              <h2 className="text-headline-md font-semibold text-on-surface mb-4 border-b border-outline-variant/50 pb-2">
                Resumen del Mes ({MESES[mesActual - 1]})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4 mb-6">
                <StatCard icon="calendar_month" label="Total mes" value={data.totalMes} color="primary" />
                <StatCard icon="meeting_room" label="Aula AIP 1" value={data.totalAula1} color="green" />
                <StatCard icon="meeting_room" label="Aula AIP 2" value={data.totalAula2} color="orange" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por grado (Mes)</h3>
                  <BarChart data={data.porGrado} keys={GRADOS} total={data.totalMes} />
                </div>
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por sección (Mes)</h3>
                  <BarChart data={data.porSeccion} keys={SECCIONES} total={data.totalMes} />
                </div>
              </div>
            </div>

            {/* ====== SECCIÓN SEMANA ====== */}
            <div className="mt-4">
              <h2 className="text-headline-md font-semibold text-on-surface mb-4 border-b border-outline-variant/50 pb-2">
                Resumen de la Semana
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4 mb-6">
                <StatCard icon="event" label="Total semana" value={data.totalSemana} color="blue" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por grado (Semana)</h3>
                  <BarChart data={data.porGradoSemana} keys={GRADOS} total={data.totalSemana} />
                </div>
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por sección (Semana)</h3>
                  <BarChart data={data.porSeccionSemana} keys={SECCIONES} total={data.totalSemana} />
                </div>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
