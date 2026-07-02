'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarCheck2, CheckCircle2, DoorOpen, Loader2, UserRound, X } from 'lucide-react';
import { format } from 'date-fns';
import { GRADOS, getHorariosByTurno, SECCIONES } from '@/lib/schedule';
import { reservaSchema, ReservaFormData } from '@/lib/validations';
import { crearReservas } from '@/lib/actions/reservas';
import { Turno } from '@/types';

interface ReservationSheetProps {
  selectedSlots: number[];
  aulaId: number;
  fecha: Date;
  turno: Turno;
  onClose: () => void;
  onSuccess: () => void;
}

export function ReservationSheet({
  selectedSlots,
  aulaId,
  fecha,
  turno,
  onClose,
  onSuccess,
}: ReservationSheetProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReservaFormData>({
    resolver: zodResolver(reservaSchema),
    defaultValues: {
      aula_id: aulaId,
      horas: selectedSlots,
      fecha: format(fecha, 'yyyy-MM-dd'),
    },
  });

  useEffect(() => {
    setValue('horas', selectedSlots);
    setValue('aula_id', aulaId);
    setValue('fecha', format(fecha, 'yyyy-MM-dd'));

    if (selectedSlots.length > 0) {
      setSuccessMsg('');
      setErrorMsg('');
      reset({
        aula_id: aulaId,
        horas: selectedSlots,
        fecha: format(fecha, 'yyyy-MM-dd'),
      });
    }
  }, [selectedSlots, aulaId, fecha, setValue, reset]);

  const selectedGrado = watch('grado');
  const selectedSeccion = watch('seccion');
  const isOpen = selectedSlots.length > 0;

  const selectedHorario = useMemo(
    () =>
      selectedSlots
        .map((hora) => getHorariosByTurno(turno).find((slot) => slot.hora === hora))
        .filter(Boolean),
    [selectedSlots, turno]
  );

  const slotsText = selectedHorario
    .map((slot) => `${slot?.label} (${slot?.inicio} - ${slot?.fin})`)
    .join(', ');

  const onSubmit = async (data: ReservaFormData) => {
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const result = await crearReservas({
        ...data,
        fecha: format(fecha, 'yyyy-MM-dd'),
        aula_id: aulaId,
        horas: selectedSlots,
      });

      if (result.success) {
        setSuccessMsg('Reserva registrada correctamente');
        setTimeout(onSuccess, 1100);
      } else {
        setErrorMsg(result.error || 'No se pudo crear la reserva');
      }
    } catch {
      setErrorMsg('No se pudo conectar. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-40 bg-slate-950/45"
            onClick={onClose}
          />

          <div className="fixed inset-0 z-50 flex items-end justify-center p-0 pointer-events-none lg:items-center lg:p-4">
            <motion.div
              key="sheet"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="pointer-events-auto max-h-[95dvh] lg:max-h-[90svh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-xl lg:max-w-[720px] lg:rounded-3xl lg:p-8"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Paso final</p>
                  <h2 className="mt-1 text-xl font-bold text-slate-950">Confirmar reserva</h2>
                  <p className="mt-1 text-sm text-slate-500 text-pretty">
                    Completa los datos del docente y confirma el horario seleccionado.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
                  aria-label="Cerrar reserva"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  <DoorOpen size={17} className="text-slate-500" />
                  <span className="font-semibold">Aula AIP {aulaId}</span>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarCheck2 size={17} className="mt-0.5 text-slate-500" />
                  <span>{slotsText}</span>
                </div>
              </div>

              {successMsg ? (
                <motion.div
                  initial={{ scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-3 py-8 text-center"
                >
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <CheckCircle2 size={30} />
                  </div>
                  <p className="text-lg font-bold text-slate-950">{successMsg}</p>
                  <p className="text-sm text-slate-500">La disponibilidad se actualizará en unos segundos.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                  <div>
                    <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <UserRound size={17} />
                      Nombre del docente
                    </label>
                    <input
                      {...register('docente')}
                      type="text"
                      placeholder="Ej. Juan Pérez"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition-colors focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                    />
                    {errors.docente && <p className="mt-1 text-sm text-error">{errors.docente.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                    <p className="mb-2 text-sm font-semibold text-slate-700">Grado</p>
                    <div className="grid grid-cols-5 gap-2">
                      {GRADOS.map((grado) => (
                        <button
                          key={grado}
                          type="button"
                          onClick={() => setValue('grado', grado)}
                          className={`h-10 rounded-xl border text-sm font-semibold transition-colors ${
                            selectedGrado === grado
                              ? 'border-slate-950 bg-slate-950 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {grado}
                        </button>
                      ))}
                    </div>
                    {errors.grado && <p className="mt-1 text-sm text-error">{errors.grado.message}</p>}
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-semibold text-slate-700">Sección</p>
                    <div className="grid grid-cols-5 gap-2">
                      {SECCIONES.map((seccion) => (
                        <button
                          key={seccion}
                          type="button"
                          onClick={() => setValue('seccion', seccion)}
                          className={`h-10 rounded-xl border text-sm font-semibold transition-colors ${
                            selectedSeccion === seccion
                              ? 'border-slate-950 bg-slate-950 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {seccion}
                        </button>
                      ))}
                    </div>
                    {errors.seccion && <p className="mt-1 text-sm text-error">{errors.seccion.message}</p>}
                  </div>
                  </div>

                  {errorMsg && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-bold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:opacity-60"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <CalendarCheck2 size={18} />}
                    {isSubmitting ? 'Registrando reserva...' : 'Confirmar reserva'}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
