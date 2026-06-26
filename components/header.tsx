'use client';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { Turno } from '@/types';

interface HeaderProps {
  fecha: Date;
  turno?: Turno;
  onChangeTurno?: (turno: Turno) => void;
}

export function Header({ fecha, turno = 'mañana', onChangeTurno }: HeaderProps) {
  const router = useRouter();

  const fechaFormateada = format(fecha, "EEEE, d 'de' MMMM", { locale: es });
  const fechaCapitalizada =
    fechaFormateada.charAt(0).toUpperCase() + fechaFormateada.slice(1);

  return (
    <header
      className="bg-surface text-primary sticky top-0 z-40 flex flex-col justify-center px-container-padding py-stack-md w-full"
      style={{ borderBottom: '1px solid #E5E7EB' }}
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center w-full max-w-[1200px] mx-auto gap-4 md:gap-0">
        <div className="flex items-center gap-3">
          <img 
            src="/logopl.png" 
            alt="Logo AIP" 
            className="w-10 h-10 md:w-12 md:h-12 object-contain" 
          />
          <div>
            <h1 className="text-headline-lg-mobile font-extrabold text-primary flex items-center gap-2 leading-tight">
              Turno {turno === 'mañana' ? 'Mañana' : 'Tarde'}
            </h1>
            <p className="text-sm md:text-body-md text-secondary mt-0.5 md:mt-1">{fechaCapitalizada}</p>
          </div>
        </div>

        {onChangeTurno && (
          <div className="flex bg-surface-container-low rounded-lg p-1 border border-outline-variant/50 self-stretch md:self-center shrink-0">
            <button
              onClick={() => onChangeTurno('mañana')}
              className={`flex-1 md:flex-none px-4 py-2 md:py-1.5 rounded-md text-sm font-medium transition-colors ${
                turno === 'mañana'
                  ? 'bg-white shadow-sm text-primary'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              Mañana
            </button>
            <button
              onClick={() => onChangeTurno('tarde')}
              className={`flex-1 md:flex-none px-4 py-2 md:py-1.5 rounded-md text-sm font-medium transition-colors ${
                turno === 'tarde'
                  ? 'bg-white shadow-sm text-primary'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              Tarde
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
