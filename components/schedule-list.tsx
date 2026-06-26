'use client';

import { Fragment } from 'react';

import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { HORARIOS_MANANA, HORARIOS_TARDE, RECREO_DESPUES_DE_HORA } from '@/lib/schedule';
import { Reserva, Turno } from '@/types';
import { ScheduleSlot } from './schedule-slot';

interface ScheduleListProps {
  reservas: Reserva[];
  selectedSlots: number[];
  isBlocked: boolean;
  aulaKey: string; // Para re-animar al cambiar aula/fecha
  turno?: Turno;
  onToggleSlot: (hora: number) => void;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export function ScheduleList({
  reservas,
  selectedSlots,
  isBlocked,
  aulaKey,
  turno = 'mañana',
  onToggleSlot,
}: ScheduleListProps) {
  const reservasPorHora = reservas.reduce(
    (acc, r) => {
      acc[r.hora] = r;
      return acc;
    },
    {} as Record<number, Reserva>
  );

  const activeHorarios = turno === 'mañana' ? HORARIOS_MANANA : HORARIOS_TARDE;
  const activeRecreo = turno === 'mañana' ? RECREO_DESPUES_DE_HORA.manana : RECREO_DESPUES_DE_HORA.tarde;

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={aulaKey}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-3 pb-24 lg:pb-0"
      >
        {activeHorarios.map((slot) => {
          const showRecreo = slot.hora === activeRecreo + 1;

          return (
            <Fragment key={slot.hora}>
              {showRecreo && (
                <motion.div
                  variants={itemVariants}
                  className="col-span-1 lg:col-span-2 bg-[#FEE2E2] rounded-xl p-3 flex flex-col md:flex-row items-center justify-center gap-2 border border-[#FCA5A5]"
                >
                  <span className="material-symbols-outlined text-[#DC2626]">
                    restaurant
                  </span>
                  <p className="text-sm font-semibold text-[#B91C1C]">
                    RECREO
                  </p>
                </motion.div>
              )}

              <motion.div variants={itemVariants}>
                <ScheduleSlot
                  slot={slot}
                  reserva={reservasPorHora[slot.hora]}
                  isSelected={selectedSlots.includes(slot.hora)}
                  isBlocked={isBlocked}
                  onToggle={onToggleSlot}
                />
              </motion.div>
            </Fragment>
          );
        })}
      </motion.section>
    </AnimatePresence>
  );
}
