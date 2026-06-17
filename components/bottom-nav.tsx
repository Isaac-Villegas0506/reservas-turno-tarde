'use client';

interface BottomNavProps {
  aulaSeleccionada: number;
  onAulaChange: (aula: number) => void;
  onHoy: () => void;
}

export function BottomNav({ aulaSeleccionada, onAulaChange, onHoy }: BottomNavProps) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 w-full h-16 flex justify-around items-center bg-surface border-t border-outline-variant shadow-lg z-30">
      <button
        onClick={onHoy}
        className="flex flex-col items-center justify-center text-primary font-bold hover:bg-surface-container-low w-full h-full transition-colors"
      >
        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
          today
        </span>
        <span className="text-label-sm mt-1">Hoy</span>
      </button>

      <button
        onClick={() => onAulaChange(1)}
        className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
          aulaSeleccionada === 1
            ? 'text-primary font-bold hover:bg-surface-container-low'
            : 'text-on-surface-variant hover:bg-surface-container-low'
        }`}
      >
        <span
          className="material-symbols-outlined"
          style={aulaSeleccionada === 1 ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          meeting_room
        </span>
        <span className="text-label-sm mt-1">AIP 1</span>
      </button>

      <button
        onClick={() => onAulaChange(2)}
        className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
          aulaSeleccionada === 2
            ? 'text-primary font-bold hover:bg-surface-container-low'
            : 'text-on-surface-variant hover:bg-surface-container-low'
        }`}
      >
        <span
          className="material-symbols-outlined"
          style={aulaSeleccionada === 2 ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          meeting_room
        </span>
        <span className="text-label-sm mt-1">AIP 2</span>
      </button>

      <button className="flex flex-col items-center justify-center text-on-surface-variant hover:bg-surface-container-low w-full h-full transition-colors">
        <span className="material-symbols-outlined">history</span>
        <span className="text-label-sm mt-1">Historial</span>
      </button>
    </nav>
  );
}
