'use client';

import { motion } from 'framer-motion';
import { Reserva, SlotHorario } from '@/types';

interface ScheduleSlotProps {
  slot: SlotHorario;
  reserva?: Reserva;
  isSelected: boolean;
  isBlocked: boolean;
  onToggle: (hora: number) => void;
}

export function ScheduleSlot({
  slot,
  reserva,
  isSelected,
  isBlocked,
  onToggle,
}: ScheduleSlotProps) {
  const isReservado = !!reserva;
  const isDisabled = isReservado || isBlocked;

  const handleClick = () => {
    if (!isDisabled) {
      onToggle(slot.hora);
    }
  };

  return (
    <motion.div
      layout
      whileTap={!isDisabled ? { scale: 0.98 } : undefined}
      onClick={handleClick}
      className={`rounded-xl p-4 flex flex-col relative overflow-hidden transition-all duration-200 ${
        isReservado || isBlocked
          ? 'slot-reserved cursor-not-allowed'
          : isSelected
          ? 'slot-selected cursor-pointer'
          : 'slot-available cursor-pointer'
      }`}
    >
      {/* Barra lateral de color */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${
          isReservado || isBlocked
            ? 'bg-[#F87171]'
            : isSelected
            ? 'bg-primary-container'
            : 'bg-[#34D399]'
        }`}
      />

      <div className="flex justify-between items-start mb-1 pl-2">
        <div className="flex items-center gap-2">
          <span
            className={`text-label-md font-bold ${
              isReservado || isBlocked ? 'text-[#991B1B]' : isSelected ? 'text-primary' : 'text-[#065F46]'
            }`}
          >
            {slot.label}
          </span>
          <span
            className={`text-label-sm px-2 py-0.5 rounded font-medium ${
              isReservado || isBlocked
                ? 'text-[#B91C1C] bg-[#FEE2E2]'
                : isSelected
                ? 'text-primary bg-blue-50'
                : 'text-[#047857] bg-[#D1FAE5]'
            }`}
          >
            {slot.inicio} - {slot.fin}
          </span>
        </div>

        <span
          className={`material-symbols-outlined text-[18px] ${
            isReservado || isBlocked
              ? 'text-[#F87171]'
              : isSelected
              ? 'text-primary-container'
              : 'text-[#34D399]'
          }`}
          style={isReservado || isBlocked ? { fontVariationSettings: "'FILL' 1" } : {}}
        >
          {isReservado || isBlocked ? 'lock' : isSelected ? 'check_circle' : 'add_circle'}
        </span>
      </div>

      <div className="pl-2">
        {isReservado ? (
          <>
            <p className="text-body-md text-[#7F1D1D] font-medium">{reserva.docente}</p>
            <p className="text-label-sm text-[#991B1B] mt-0.5">
              {reserva.grado} {reserva.seccion}
            </p>
          </>
        ) : isBlocked ? (
          <p className="text-body-md text-[#7F1D1D] font-medium">Bloqueado</p>
        ) : (
          <p
            className={`text-body-md ${
              isSelected ? 'text-primary font-medium' : 'text-[#065F46]'
            }`}
          >
            {isSelected ? 'Seleccionado' : 'Disponible'}
          </p>
        )}
      </div>
    </motion.div>
  );
}
