'use client';

import { useMemo } from 'react';
import { format, addDays, isWeekend, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { esFeriado } from '@/lib/holidays';

interface DateSelectorProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
}

export function DateSelector({ selectedDate, onDateChange }: DateSelectorProps) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Mostrar 14 días desde hoy
  const dates = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => addDays(today, i));
  }, [today]);

  return (
    <section className="flex gap-2 overflow-x-auto lg:overflow-visible lg:flex-wrap pb-2 -mx-gutter px-gutter lg:mx-0 lg:px-0 hide-scrollbar snap-x lg:snap-none">
      {dates.map((date) => {
        const isSelected = isSameDay(date, selectedDate);
        const isWeekendDay = isWeekend(date);
        const isFeriado = esFeriado(format(date, 'yyyy-MM-dd'));
        const isPast = date < today;

        const dayName = format(date, 'EEE', { locale: es });
        const dayNum = format(date, 'd');
        const dayNameCap = dayName.charAt(0).toUpperCase() + dayName.slice(1, 3);

        return (
          <motion.button
            key={date.toISOString()}
            whileTap={{ scale: 0.92 }}
            onClick={() => !isPast && onDateChange(date)}
            className={`snap-start shrink-0 flex flex-col items-center justify-center w-14 h-16 rounded-xl transition-all duration-200 ${
              isSelected
                ? 'bg-primary-container text-on-primary-container shadow-md'
                : isPast
                ? 'border border-outline-variant bg-surface opacity-40 cursor-not-allowed'
                : isWeekendDay || isFeriado
                ? 'border border-outline-variant bg-surface opacity-50 cursor-not-allowed'
                : 'border border-outline-variant bg-surface hover:bg-surface-container cursor-pointer'
            }`}
          >
            <span
              className={`text-label-sm font-medium ${
                isSelected ? 'opacity-90' : 'text-secondary'
              }`}
            >
              {dayNameCap}
            </span>
            <span
              className={`text-body-lg mt-0.5 ${
                isSelected ? 'font-bold' : 'font-semibold'
              }`}
            >
              {dayNum}
            </span>
            {isFeriado && !isSelected && (
              <span className="w-1 h-1 rounded-full bg-error mt-0.5" />
            )}
          </motion.button>
        );
      })}
    </section>
  );
}
