'use client';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  fecha: Date;
}

export function Header({ fecha }: HeaderProps) {
  const router = useRouter();

  const fechaFormateada = format(fecha, "EEEE, d 'de' MMMM", { locale: es });
  const fechaCapitalizada =
    fechaFormateada.charAt(0).toUpperCase() + fechaFormateada.slice(1);

  return (
    <header
      className="bg-surface text-primary sticky top-0 z-40 flex flex-col justify-center px-container-padding py-stack-md w-full"
      style={{ borderBottom: '1px solid #E5E7EB' }}
    >
      <div className="flex justify-between items-start w-full max-w-[1200px] mx-auto">
        <div className="flex items-center gap-3">
          <img 
            src="/logopl.png" 
            alt="Logo AIP" 
            className="w-12 h-12 object-contain" 
          />
          <div>
            <h1 className="text-headline-lg-mobile font-extrabold text-primary">
              Reserva de Aulas AIP
            </h1>
            <p className="text-body-md text-secondary mt-1">{fechaCapitalizada}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
