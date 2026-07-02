'use client';

import { motion } from 'framer-motion';

interface ClassroomSelectorProps {
  selected: number; // 1 o 2
  onChange: (aula: number) => void;
}

export function ClassroomSelector({ selected, onChange }: ClassroomSelectorProps) {
  return (
    <section>
      <div className="bg-[#F3F4F6] p-1.5 rounded-2xl flex gap-1 border border-white shadow-inner relative">
        {/* Indicador deslizante animado */}
        <motion.div
          className="absolute inset-y-1.5 w-[calc(50%-6px)] bg-primary-container rounded-xl shadow-sm"
          animate={{
            x: selected === 1 ? 4 : 'calc(100% + 4px)',
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          style={{ left: 0 }}
        />

        <button
          className={`relative z-10 flex-1 py-2.5 text-label-md font-semibold transition-colors duration-300 rounded-xl ${
            selected === 1
              ? 'text-on-primary-container font-semibold'
              : 'text-on-surface-variant hover:bg-surface-container/50'
          }`}
          onClick={() => onChange(1)}
        >
          AULA AIP 1
        </button>

        <button
          className={`relative z-10 flex-1 py-2.5 text-label-md font-semibold transition-colors duration-300 rounded-xl ${
            selected === 2
              ? 'text-on-primary-container font-semibold'
              : 'text-on-surface-variant hover:bg-surface-container/50'
          }`}
          onClick={() => onChange(2)}
        >
          AULA AIP 2
        </button>
      </div>
    </section>
  );
}
