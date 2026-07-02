'use client';

import { CalendarDays, DoorOpen } from 'lucide-react';

interface BottomNavProps {
  aulaSeleccionada: number;
  onAulaChange: (aula: number) => void;
  onHoy: () => void;
}

export function BottomNav({ aulaSeleccionada, onAulaChange, onHoy }: BottomNavProps) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 w-full h-[72px] flex justify-around items-center bg-white/95 backdrop-blur-xl border-t border-outline-variant/70 shadow-[0_-12px_30px_rgba(15,23,42,0.12)] z-30 pb-safe">
      <button
        onClick={onHoy}
        className="flex flex-col items-center justify-center text-primary font-bold hover:bg-surface-container-low w-full h-16 transition-colors"
      >
        <CalendarDays size={21} />
        <span className="text-label-sm mt-1">Hoy</span>
      </button>

      {[1, 2].map((aula) => (
        <button
          key={aula}
          onClick={() => onAulaChange(aula)}
          className={`flex flex-col items-center justify-center w-full h-16 transition-colors ${
            aulaSeleccionada === aula
              ? 'text-primary font-bold bg-primary-fixed/60'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          }`}
        >
          <DoorOpen size={21} />
          <span className="text-label-sm mt-1">AIP {aula}</span>
        </button>
      ))}
    </nav>
  );
}
