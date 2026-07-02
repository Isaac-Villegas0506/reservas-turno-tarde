'use client';

import { Fragment } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { Utensils } from 'lucide-react';
import { APP_TURNO } from '@/lib/app-config';
import { HORARIOS_MANANA, HORARIOS_TARDE, RECREO_DESPUES_DE_HORA } from '@/lib/schedule';
import { Reserva, Turno } from '@/types';
import { ScheduleSlot } from './schedule-slot';

interface ScheduleListProps {
  reservas: Reserva[];
  selectedSlots: number[];
  isBlocked: boolean;
  aulaKey: string;
  turno?: Turno;
  onToggleSlot: (hora: number) => void;
  onRequestDelete?: (reserva: Reserva) => void;
  onViewPendingRequest?: (reserva: Reserva) => void;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.035 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.18 } },
};

export function ScheduleList({
  reservas,
  selectedSlots,
  isBlocked,
  aulaKey,
  turno = APP_TURNO,
  onToggleSlot,
  onRequestDelete,
  onViewPendingRequest,
}: ScheduleListProps) {
  const reservasPorHora = reservas.reduce(
    (acc, reserva) => {
      acc[reserva.hora] = reserva;
      return acc;
    },
    {} as Record<number, Reserva>
  );

  const activeHorarios = turno === 'mañana' ? HORARIOS_MANANA : HORARIOS_TARDE;
  const activeRecreo =
    turno === 'mañana' ? RECREO_DESPUES_DE_HORA.manana : RECREO_DESPUES_DE_HORA.tarde;

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={aulaKey}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        className="grid grid-cols-1 gap-3 pb-24 lg:grid-cols-2 lg:pb-0"
      >
        {activeHorarios.map((slot) => {
          const showRecreo = slot.hora === activeRecreo + 1;

          return (
            <Fragment key={slot.hora}>
              {showRecreo && (
                <motion.div
                  variants={itemVariants}
                  className="col-span-1 flex h-11 items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 text-sm font-bold text-red-700 lg:col-span-2"
                >
                  <Utensils size={16} />
                  RECREO
                </motion.div>
              )}

              <motion.div variants={itemVariants} className="h-full">
                <ScheduleSlot
                  slot={slot}
                  reserva={reservasPorHora[slot.hora]}
                  isSelected={selectedSlots.includes(slot.hora)}
                  isBlocked={isBlocked}
                  onToggle={onToggleSlot}
                  onRequestDelete={onRequestDelete}
                  onViewPendingRequest={onViewPendingRequest}
                />
              </motion.div>
            </Fragment>
          );
        })}
      </motion.section>
    </AnimatePresence>
  );
}
