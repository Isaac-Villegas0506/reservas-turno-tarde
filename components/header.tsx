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

export function Header({ fecha, title }: HeaderProps) {
  const fechaFormateada = format(fecha, "EEEE, d 'de' MMMM", { locale: es });
  const fechaCapitalizada =
    fechaFormateada.charAt(0).toUpperCase() + fechaFormateada.slice(1);

  return (
    <header className="sticky top-0 z-40 flex w-full flex-col justify-center border-b border-slate-200 bg-white/95 shadow-sm">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start justify-between gap-3 px-4 py-3 md:flex-row md:items-center md:px-6 md:py-4">
        <div className="flex items-center gap-3">
          <img
            src="/logopl.png"
            alt="Logo AIP"
            className="size-9 rounded-xl border border-slate-200 bg-white object-contain p-1 md:size-11"
          />
          <div>
            <h1 className="flex items-center gap-2 text-base font-extrabold leading-tight text-slate-950 md:text-xl">
              {title || 'Turno Mañana'}
            </h1>
            <p className="mt-0.5 hidden text-sm text-slate-500 md:block">
              Reservas del Aula de Innovación Pedagógica
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs md:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-700">
            <Clock3 size={16} />
            Mañana · 07:15 - 12:45
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1.5 font-semibold capitalize text-indigo-700">
            <CalendarDays size={16} />
            {fechaCapitalizada}
          </span>
        </div>
      </div>
    </header>
  );
}
