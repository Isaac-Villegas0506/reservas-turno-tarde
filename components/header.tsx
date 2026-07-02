'use client';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDays, Clock3 } from 'lucide-react';
import { Turno } from '@/types';

interface HeaderProps {
  fecha: Date;
  turno?: Turno;
  title?: string;
}

export function Header({ fecha, turno = 'mañana', title }: HeaderProps) {
  const fechaFormateada = format(fecha, "EEEE, d 'de' MMMM", { locale: es });
  const fechaCapitalizada =
    fechaFormateada.charAt(0).toUpperCase() + fechaFormateada.slice(1);
  const turnoLabel = turno === 'mañana' ? 'Mañana' : 'Tarde';
  const rango = turno === 'mañana' ? '07:15 - 12:45' : '13:05 - 18:35';

  return (
    <header className="sticky top-0 z-40 flex flex-col justify-center w-full border-b border-slate-200 bg-white/95 shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center w-full max-w-[1200px] mx-auto gap-3 px-4 py-3 md:px-6 md:py-4">
        <div className="flex items-center gap-3">
          <img
            src="/logopl.png"
            alt="Logo AIP"
            className="size-9 md:size-11 object-contain rounded-xl bg-white border border-slate-200 p-1"
          />
          <div>
            <h1 className="text-base md:text-xl font-extrabold text-slate-950 flex items-center gap-2 leading-tight">
              {title || `Turno ${turnoLabel}`}
            </h1>
            <p className="hidden text-sm text-slate-500 mt-0.5 md:block">
              Reservas del Aula de Innovación Pedagógica
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs md:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1.5 font-semibold">
            <Clock3 size={16} />
            {turnoLabel} · {rango}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-1.5 font-semibold capitalize">
            <CalendarDays size={16} />
            {fechaCapitalizada}
          </span>
        </div>
      </div>
    </header>
  );
}
