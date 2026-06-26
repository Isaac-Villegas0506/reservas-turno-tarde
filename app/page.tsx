'use client';

import { useState, useCallback, useEffect, useTransition } from 'react';
import { format, isWeekend } from 'date-fns';
import { Header } from '@/components/header';
import { ClassroomSelector } from '@/components/classroom-selector';
import { DateSelector } from '@/components/date-selector';
import { ScheduleList } from '@/components/schedule-list';
import { ReservationSheet } from '@/components/reservation-sheet';
import { BottomNav } from '@/components/bottom-nav';
import { HolidayBanner, BlockedBanner } from '@/components/holiday-banner';
import { HorariosAIP } from '@/components/horarios-aip';
import { getReservasPorFechaYAula } from '@/lib/actions/reservas';
import { getBloqueoByFecha } from '@/lib/actions/bloqueos';
import { getFeriado } from '@/lib/holidays';
import { Reserva, Bloqueo, Turno } from '@/types';

export default function Home() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [selectedAula, setSelectedAula] = useState<number>(1);
  const [selectedSlots, setSelectedSlots] = useState<number[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [bloqueo, setBloqueo] = useState<Bloqueo | null>(null);
  const [turno, setTurno] = useState<Turno>('mañana');
  const [isPending, startTransition] = useTransition();

  const fechaStr = format(selectedDate, 'yyyy-MM-dd');
  const feriado = getFeriado(fechaStr);
  const isWeekendDay = isWeekend(selectedDate);
  const isDayBlocked = !!bloqueo || !!feriado || isWeekendDay;

  // Cargar datos cuando cambia fecha o aula
  const loadData = useCallback(async (fecha: string, aulaId: number) => {
    startTransition(async () => {
      const [reservasResult, bloqueoResult] = await Promise.all([
        getReservasPorFechaYAula(fecha, aulaId),
        getBloqueoByFecha(fecha),
      ]);
      if (reservasResult.success) {
        setReservas(reservasResult.data || []);
      }
      setBloqueo(bloqueoResult);
    });
  }, []);

  useEffect(() => {
    loadData(fechaStr, selectedAula);
    setSelectedSlots([]);
  }, [fechaStr, selectedAula, loadData]);

  useEffect(() => {
    const savedTurno = localStorage.getItem('aip_turno');
    if (savedTurno === 'mañana' || savedTurno === 'tarde') {
      setTurno(savedTurno);
    }
  }, []);

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlots([]);
  };

  const handleAulaChange = (aula: number) => {
    setSelectedAula(aula);
    setSelectedSlots([]);
  };

  const handleTurnoChange = (newTurno: Turno) => {
    setTurno(newTurno);
    setSelectedSlots([]);
    localStorage.setItem('aip_turno', newTurno);
  };

  const handleToggleSlot = (hora: number) => {
    if (isDayBlocked) return;
    setSelectedSlots((prev) =>
      prev.includes(hora) ? prev.filter((h) => h !== hora) : [...prev, hora]
    );
  };

  const handleCloseSheet = () => {
    setSelectedSlots([]);
  };

  const handleReservaSuccess = () => {
    setSelectedSlots([]);
    loadData(fechaStr, selectedAula);
  };

  const aulaKey = `${selectedAula}-${fechaStr}`;

  return (
    <div className="flex flex-col min-h-screen pb-20 lg:pb-0 bg-[#F8F8F6]">
      <Header fecha={selectedDate} turno={turno} onChangeTurno={handleTurnoChange} />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-gutter py-stack-md flex flex-col lg:flex-row gap-stack-lg lg:gap-8">
        
        {/* Columna Izquierda (Controles) */}
        <div className="w-full lg:w-80 xl:w-96 flex flex-col gap-stack-lg shrink-0 lg:bg-surface lg:rounded-2xl lg:shadow-sm lg:p-6 lg:border lg:border-outline-variant/30 lg:h-fit">
          <div className="flex flex-col gap-2">
            <h2 className="hidden lg:block text-headline-sm font-semibold text-on-surface mb-2">Filtros</h2>
            <ClassroomSelector selected={selectedAula} onChange={handleAulaChange} />
          </div>
          
          <div className="flex flex-col gap-2">
            <h3 className="hidden lg:block text-label-lg font-medium text-on-surface-variant">Fecha de reserva</h3>
            <DateSelector selectedDate={selectedDate} onDateChange={handleDateChange} />
          </div>
          
          {/* Opcional: Podríamos poner un mini-calendario aquí en el futuro */}
        </div>

        {/* Columna Derecha (Contenido Principal) */}
        <div className="flex-1 flex flex-col gap-stack-lg">
          {/* Loading state */}
          {isPending && (
            <div className="flex justify-center py-12">
              <span className="material-symbols-outlined animate-spin text-primary text-4xl">
                progress_activity
              </span>
            </div>
          )}

          {/* Banners de advertencia */}
          {!isPending && feriado && <HolidayBanner nombreFeriado={feriado} />}
          {!isPending && !feriado && bloqueo && <BlockedBanner motivo={bloqueo.motivo} />}
          {!isPending && isWeekendDay && !feriado && (
            <div className="bg-surface-container rounded-xl p-4 text-center">
              <p className="text-body-md text-secondary">
                Los fines de semana no tienen reservas disponibles
              </p>
            </div>
          )}

          {/* Lista de horarios */}
          {!isPending && (
            <div className="lg:bg-surface lg:rounded-2xl lg:shadow-sm lg:p-6 lg:border lg:border-outline-variant/30">
              <ScheduleList
                reservas={reservas}
                selectedSlots={selectedSlots}
                isBlocked={isDayBlocked}
                aulaKey={aulaKey}
                turno={turno}
                onToggleSlot={handleToggleSlot}
              />
            </div>
          )}
        </div>
      </main>


      {/* Bottom Sheet de reserva */}
      <ReservationSheet
        selectedSlots={selectedSlots}
        aulaId={selectedAula}
        fecha={selectedDate}
        onClose={handleCloseSheet}
        onSuccess={handleReservaSuccess}
      />

      {/* Navegación inferior móvil */}
      <BottomNav
        aulaSeleccionada={selectedAula}
        onAulaChange={handleAulaChange}
        onHoy={() => {
          const now = new Date();
          now.setHours(0, 0, 0, 0);
          setSelectedDate(now);
        }}
      />
    </div>
  );
}
