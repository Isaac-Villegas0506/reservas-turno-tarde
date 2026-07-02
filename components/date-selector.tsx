'use client';

import { useMemo, useState, useEffect } from 'react';
import { format, addDays, isWeekend, isSameDay, startOfWeek } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { esFeriado } from '@/lib/holidays';

interface DateSelectorProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
}

export function DateSelector({ selectedDate, onDateChange }: DateSelectorProps) {
  const [weekOffset, setWeekOffset] = useState(0);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Update the week offset automatically if the user selects a date (e.g. "Hoy" from bottom nav)
  // that is outside the currently viewed week.
  useEffect(() => {
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const selectedWeekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const diffDays = Math.round((selectedWeekStart.getTime() - currentWeekStart.getTime()) / (1000 * 60 * 60 * 24));
    const offset = Math.floor(diffDays / 7);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWeekOffset(offset);
  }, [selectedDate, today]);

  // Mostrar 7 días de la semana según el offset
  const dates = useMemo(() => {
    // startOfWeek with weekStartsOn: 1 (Monday)
    const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const targetWeekStart = addDays(currentWeekStart, weekOffset * 7);
    
    // Mostramos de lunes a viernes (5 días)
    return Array.from({ length: 5 }, (_, i) => addDays(targetWeekStart, i));
  }, [today, weekOffset]);

  const handlePrevWeek = () => setWeekOffset(w => w - 1);
  const handleNextWeek = () => setWeekOffset(w => w + 1);

  // Evitar navegar a semanas anteriores a la actual
  const isPastWeek = weekOffset <= 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center mb-1 px-1">
        <button 
          onClick={handlePrevWeek}
          disabled={isPastWeek}
          className="flex size-10 items-center justify-center rounded-full hover:bg-surface-container text-secondary disabled:opacity-30 transition-colors"
          aria-label="Ver semana anterior"
        >
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <span className="text-label-md font-medium text-secondary capitalize">
          {format(dates[0], 'MMMM yyyy', { locale: es })}
        </span>
        <button 
          onClick={handleNextWeek}
          className="flex size-10 items-center justify-center rounded-full hover:bg-surface-container text-secondary transition-colors"
          aria-label="Ver semana siguiente"
        >
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </div>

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
              className={`snap-start shrink-0 flex flex-col items-center justify-center w-[calc(100%/5-0.4rem)] lg:w-16 h-16 rounded-xl transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ${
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
    </div>
  );
}
