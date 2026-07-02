'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, CirclePlus, LockKeyhole, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Reserva, SlotHorario } from '@/types';

interface ScheduleSlotProps {
  slot: SlotHorario;
  reserva?: Reserva;
  isSelected: boolean;
  isBlocked: boolean;
  onToggle: (hora: number) => void;
  onRequestDelete?: (reserva: Reserva) => void;
  onViewPendingRequest?: (reserva: Reserva) => void;
}

export function ScheduleSlot({
  slot,
  reserva,
  isSelected,
  isBlocked,
  onToggle,
  onRequestDelete,
  onViewPendingRequest,
}: ScheduleSlotProps) {
  const isReservado = !!reserva;
  const isDisabled = isReservado || isBlocked;
  const Icon = isReservado || isBlocked ? LockKeyhole : isSelected ? CheckCircle2 : CirclePlus;

  const handleClick = () => {
    if (!isDisabled) onToggle(slot.hora);
  };

  return (
    <motion.div
      layout
      whileHover={!isDisabled ? { y: -2 } : undefined}
      whileTap={!isDisabled ? { scale: 0.98 } : undefined}
      onClick={handleClick}
      className={cn(
        'group relative flex h-full min-h-[116px] flex-col overflow-hidden rounded-2xl border p-3.5 transition-[border-color,background-color,box-shadow,transform] duration-200 lg:min-h-[118px]',
        isReservado || isBlocked
          ? 'cursor-not-allowed border-red-200 bg-red-50'
          : isSelected
          ? 'cursor-pointer border-primary bg-primary-fixed shadow-md'
          : 'cursor-pointer border-emerald-200 bg-white hover:border-emerald-300 hover:shadow-sm'
      )}
    >
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-1',
          isReservado || isBlocked ? 'bg-red-500' : isSelected ? 'bg-primary' : 'bg-emerald-500'
        )}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn(
              'truncate text-base font-extrabold',
              isReservado || isBlocked ? 'text-red-800' : isSelected ? 'text-primary' : 'text-emerald-800'
            )}
          >
            {slot.label}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-600 tabular-nums">
            {slot.inicio} - {slot.fin}
          </p>
        </div>

        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-xl',
            isReservado || isBlocked
              ? 'bg-red-100 text-red-600'
              : isSelected
              ? 'bg-white text-primary'
              : 'bg-emerald-100 text-emerald-700'
          )}
        >
          <Icon size={18} />
        </span>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-end">
        {isReservado ? (
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-red-900">{reserva.docente}</p>
              <p className="mt-0.5 text-sm font-semibold text-red-700">
                {reserva.grado} {reserva.seccion}
              </p>
            </div>
            {onRequestDelete && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  if (reserva.solicitud_pendiente) {
                    if (onViewPendingRequest) {
                      onViewPendingRequest(reserva);
                    } else {
                      alert('Ya hay una solicitud de cancelación pendiente para esta reserva.');
                    }
                  } else {
                    onRequestDelete(reserva);
                  }
                }}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-2.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-50"
              >
                <Trash2 size={14} />
                {reserva.solicitud_pendiente ? 'En proceso' : 'Solicitar cancelación'}
              </button>
            )}
          </div>
        ) : isBlocked ? (
          <p className="text-sm font-bold text-red-800">Bloqueado</p>
        ) : (
          <p className={cn('text-sm font-bold', isSelected ? 'text-primary' : 'text-emerald-700')}>
            {isSelected ? 'Seleccionado' : 'Disponible'}
          </p>
        )}
      </div>
    </motion.div>
  );
}
