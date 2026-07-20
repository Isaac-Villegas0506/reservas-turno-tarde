'use client';

import { useState, useCallback, useEffect } from 'react';
import { format, isWeekend } from 'date-fns';
import { Header } from '@/components/header';
import { ClassroomSelector } from '@/components/classroom-selector';
import { DateSelector } from '@/components/date-selector';
import { ScheduleList } from '@/components/schedule-list';
import { ReservationSheet } from '@/components/reservation-sheet';
import { BottomNav } from '@/components/bottom-nav';
import { HolidayBanner, BlockedBanner } from '@/components/holiday-banner';
import { DeleteRequestModal } from '@/components/delete-request-modal';
import { PendingRequestModal } from '@/components/pending-request-modal';
import { getReservasPorFechaYAula } from '@/lib/actions/reservas';
import { getBloqueoByFecha } from '@/lib/actions/bloqueos';
import { getPublicAppSettings } from '@/lib/actions/settings';
import { getFeriado } from '@/lib/holidays';
import { APP_TURNO } from '@/lib/app-config';
import { Reserva, Bloqueo, Turno } from '@/types';

function getNextReservationDate(date = new Date()) {
  const nextDate = new Date(date);
  nextDate.setHours(0, 0, 0, 0);

  const day = nextDate.getDay();
  if (day === 6) nextDate.setDate(nextDate.getDate() + 2);
  if (day === 0) nextDate.setDate(nextDate.getDate() + 1);

  return nextDate;
}

export default function Home() {
  const [selectedDate, setSelectedDate] = useState<Date>(() => getNextReservationDate());
  const [selectedAula, setSelectedAula] = useState<number>(1);
  const [selectedSlots, setSelectedSlots] = useState<number[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [bloqueo, setBloqueo] = useState<Bloqueo | null>(null);
  const [turno, setTurno] = useState<Turno>(APP_TURNO);
  const [appTitle, setAppTitle] = useState('');
  const [deleteRequestReserva, setDeleteRequestReserva] = useState<Reserva | null>(null);
  const [pendingInfoReserva, setPendingInfoReserva] = useState<Reserva | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const fechaStr = format(selectedDate, 'yyyy-MM-dd');
  const feriado = getFeriado(fechaStr);
  const isWeekendDay = isWeekend(selectedDate);
  const isDayBlocked = !!bloqueo || !!feriado || isWeekendDay;

  const loadData = useCallback(async (fecha: string, aulaId: number) => {
    await Promise.resolve();
    setIsLoading(true);
    setLoadError('');

    try {
      const [reservasResult, bloqueoResult] = await Promise.all([
        getReservasPorFechaYAula(fecha, aulaId),
        getBloqueoByFecha(fecha),
      ]);

      if (reservasResult.success) {
        setReservas(reservasResult.data || []);
      } else {
        setReservas([]);
        setLoadError(reservasResult.error || 'No se pudieron cargar las reservas.');
      }
      setBloqueo(bloqueoResult);
    } catch {
      setReservas([]);
      setBloqueo(null);
      setLoadError('No se pudo conectar con la base de datos.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData(fechaStr, selectedAula);
  }, [fechaStr, selectedAula, loadData]);

  useEffect(() => {
    getPublicAppSettings().then((settings) => {
      setTurno(settings.turno);
      setAppTitle(settings.app_title);
      setSelectedSlots([]);
    });
  }, []);

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlots([]);
  };

  const handleAulaChange = (aula: number) => {
    setSelectedAula(aula);
    setSelectedSlots([]);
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
    void loadData(fechaStr, selectedAula);
  };

  const handleRequestDelete = (reserva: Reserva) => {
    setDeleteRequestReserva(reserva);
  };

  const aulaKey = `${selectedAula}-${fechaStr}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] pb-20 lg:pb-0">
      <Header fecha={selectedDate} title={appTitle} />

      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col gap-5 px-4 py-5 lg:flex-row lg:gap-6 lg:px-6 lg:py-7">
        <aside className="w-full shrink-0 lg:sticky lg:top-24 lg:h-fit lg:w-[320px]">
          <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-5">
            <div className="flex flex-col gap-2">
              <h2 className="hidden text-lg font-bold text-slate-950 lg:block">Reserva rápida</h2>
              <p className="hidden text-sm leading-6 text-slate-600 lg:block">
                Elige aula, fecha y un horario disponible.
              </p>
              <ClassroomSelector selected={selectedAula} onChange={handleAulaChange} />
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="hidden text-xs font-bold uppercase text-slate-500 lg:block">
                Fecha de reserva
              </h3>
              <DateSelector selectedDate={selectedDate} onDateChange={handleDateChange} />
            </div>
          </div>
        </aside>

        <section className="flex flex-1 flex-col gap-5">
          {isLoading && (
            <div className="flex justify-center py-12">
              <span className="material-symbols-outlined animate-spin text-4xl text-primary">
                progress_activity
              </span>
            </div>
          )}

          {!isLoading && loadError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 shadow-sm">
              {loadError}
            </div>
          )}

          {!isLoading && feriado && <HolidayBanner nombreFeriado={feriado} />}
          {!isLoading && !feriado && bloqueo && <BlockedBanner motivo={bloqueo.motivo} />}
          {!isLoading && isWeekendDay && !feriado && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
              <p className="text-sm font-medium text-slate-600">
                Los fines de semana no tienen reservas disponibles.
              </p>
            </div>
          )}

          {!isLoading && (
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:p-5">
              <ScheduleList
                reservas={reservas}
                selectedSlots={selectedSlots}
                isBlocked={isDayBlocked}
                aulaKey={aulaKey}
                turno={turno}
                onToggleSlot={handleToggleSlot}
                onRequestDelete={handleRequestDelete}
                onViewPendingRequest={setPendingInfoReserva}
              />
            </div>
          )}
        </section>
      </main>

      <ReservationSheet
        selectedSlots={selectedSlots}
        aulaId={selectedAula}
        fecha={selectedDate}
        turno={turno}
        onClose={handleCloseSheet}
        onSuccess={handleReservaSuccess}
      />

      <DeleteRequestModal
        reserva={deleteRequestReserva}
        turno={turno}
        onClose={() => setDeleteRequestReserva(null)}
        onSubmitted={() => {
          setDeleteRequestReserva(null);
          void loadData(fechaStr, selectedAula);
        }}
      />

      <PendingRequestModal
        reserva={pendingInfoReserva}
        onClose={() => setPendingInfoReserva(null)}
      />

      <BottomNav
        aulaSeleccionada={selectedAula}
        onAulaChange={handleAulaChange}
        onHoy={() => {
          setSelectedDate(getNextReservationDate());
        }}
      />
    </div>
  );
}
