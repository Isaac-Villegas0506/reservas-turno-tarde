'use client';

import { Fragment } from 'react';

import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { HORARIOS, RECREO_DESPUES_DE_HORA } from '@/lib/schedule';
import { Reserva } from '@/types';
import { ScheduleSlot } from './schedule-slot';

interface ScheduleListProps {
  reservas: Reserva[];
  selectedSlots: number[];
  isBlocked: boolean;
  aulaKey: string; // Para re-animar al cambiar aula/fecha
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
  onToggleSlot,
}: ScheduleListProps) {
  const reservasPorHora = reservas.reduce(
    (acc, r) => {
      acc[r.hora] = r;
      return acc;
    },
    {} as Record<number, Reserva>
  );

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
        {HORARIOS.map((slot) => {
          const showRecreo = slot.hora === RECREO_DESPUES_DE_HORA + 1;

          return (
            <Fragment key={slot.hora}>
              {/* Divisor de Recreo */}
              {showRecreo && (
                <motion.div
                  key={`recreo-${slot.hora}`}
                  variants={itemVariants}
                  className="col-span-1 lg:col-span-2 flex items-center justify-center py-2 opacity-50 my-1"
                >
                  <div className="h-px bg-outline-variant flex-1" />
                  <span className="text-label-sm text-secondary px-3 uppercase tracking-wider">
                    Recreo
                  </span>
                  <div className="h-px bg-outline-variant flex-1" />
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
