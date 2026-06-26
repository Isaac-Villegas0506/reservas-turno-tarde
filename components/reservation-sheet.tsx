'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { GRADOS, getAllHorarios, SECCIONES } from '@/lib/schedule';
import { reservaSchema, ReservaFormData } from '@/lib/validations';
import { crearReservas } from '@/lib/actions/reservas';
import { format } from 'date-fns';

interface ReservationSheetProps {
  selectedSlots: number[];
  aulaId: number;
  fecha: Date;
  onClose: () => void;
  onSuccess: () => void;
}

export function ReservationSheet({
  selectedSlots,
  aulaId,
  fecha,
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

  // Keep form synced with props and reset state when opening
  useEffect(() => {
    setValue('horas', selectedSlots);
    setValue('aula_id', aulaId);
    setValue('fecha', format(fecha, 'yyyy-MM-dd'));
    
    // Reset success/error messages if the modal is opening for a new selection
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

  const slotsText = selectedSlots
    .map((h) => getAllHorarios().find((s) => s.hora === h)?.label)
    .filter(Boolean)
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
        setSuccessMsg('¡Reserva realizada con éxito!');
        setTimeout(() => {
          onSuccess();
        }, 1500);
      } else {
        setErrorMsg(result.error || 'Error al crear la reserva');
      }
    } catch {
      setErrorMsg('Error de conexión. Inténtalo nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isOpen = selectedSlots.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay/Scrim */}
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-on-background/40 z-40"
            onClick={onClose}
          />

          {/* Bottom Sheet / Modal Container */}
          <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center pointer-events-none">
            <motion.div
              key="sheet"
              initial={{ y: '100vh' }}
              animate={{ y: 0 }}
              exit={{ y: '100vh' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              className="pointer-events-auto w-full lg:max-w-lg bg-surface rounded-t-2xl lg:rounded-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.12)] lg:shadow-2xl px-container-padding lg:px-8 pt-4 lg:pt-6 pb-8 lg:pb-8 flex flex-col gap-4 border-t lg:border border-outline-variant"
              style={{ maxHeight: '90vh', overflowY: 'auto' }}
            >
              {/* Handle (solo móvil) */}
              <div className="lg:hidden w-12 h-1.5 bg-outline-variant/50 rounded-full mx-auto mb-2" />

            <div className="flex justify-between items-center">
              <h2 className="text-headline-md font-semibold text-on-surface">Nueva Reserva</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="text-body-md text-secondary -mt-2">
              {slotsText} — Aula AIP {aulaId}
            </p>

            {successMsg ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-3 py-6"
              >
                <div className="w-16 h-16 rounded-full bg-[#DCFCE7] flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-[32px] text-[#065F46]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                </div>
                <p className="text-headline-md font-semibold text-on-surface">{successMsg}</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                {/* Docente */}
                <div>
                  <label className="block text-label-md text-on-surface-variant mb-1">
                    Docente
                  </label>
                  <input
                    {...register('docente')}
                    type="text"
                    placeholder="Ej. Juan Pérez"
                    className="w-full h-10 px-3 bg-[#F3F4F6] border-none rounded-lg text-body-md focus:bg-white focus:ring-2 focus:ring-primary focus:outline-none transition-colors"
                  />
                  {errors.docente && (
                    <p className="text-label-sm text-error mt-1">{errors.docente.message}</p>
                  )}
                </div>

                {/* Grado */}
                <div>
                  <label className="block text-label-md text-on-surface-variant mb-2">
                    Grado
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {GRADOS.map((grado) => (
                      <button
                        key={grado}
                        type="button"
                        onClick={() => setValue('grado', grado)}
                        className={`chip ${selectedGrado === grado ? 'chip-selected' : ''}`}
                      >
                        {grado}
                      </button>
                    ))}
                  </div>
                  {errors.grado && (
                    <p className="text-label-sm text-error mt-1">{errors.grado.message}</p>
                  )}
                </div>

                {/* Sección */}
                <div>
                  <label className="block text-label-md text-on-surface-variant mb-2">
                    Sección
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SECCIONES.map((seccion) => (
                      <button
                        key={seccion}
                        type="button"
                        onClick={() => setValue('seccion', seccion)}
                        className={`chip ${selectedSeccion === seccion ? 'chip-selected' : ''}`}
                      >
                        {seccion}
                      </button>
                    ))}
                  </div>
                  {errors.seccion && (
                    <p className="text-label-sm text-error mt-1">{errors.seccion.message}</p>
                  )}
                </div>

                {/* Error message */}
                {errorMsg && (
                  <div className="bg-error-container text-on-error-container rounded-lg px-3 py-2 text-body-md">
                    {errorMsg}
                  </div>
                )}

                {/* Submit */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 bg-primary-container text-on-primary font-medium text-body-lg rounded-xl mt-2 hover:bg-primary-container/90 active:scale-[0.98] transition-all flex justify-center items-center gap-2 shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-[20px]">
                        progress_activity
                      </span>
                      Reservando...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[20px]">event_available</span>
                      Reservar Aula
                    </>
                  )}
                </motion.button>
              </form>
            )}
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
