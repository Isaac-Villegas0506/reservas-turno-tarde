'use client';

import { FormEvent, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock3,
  Loader2,
  MessageSquareText,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { solicitarEliminacionReserva } from '@/lib/actions/reservas';
import { getHorariosByTurno } from '@/lib/schedule';
import { Reserva, Turno } from '@/types';

interface DeleteRequestModalProps {
  reserva: Reserva | null;
  turno: Turno;
  onClose: () => void;
  onSubmitted: () => void;
}

interface DeleteRequestContentProps {
  reserva: Reserva;
  turno: Turno;
  onClose: () => void;
  onSubmitted: () => void;
}

function DeleteRequestContent({
  reserva,
  turno,
  onClose,
  onSubmitted,
}: DeleteRequestContentProps) {
  const [solicitante, setSolicitante] = useState('');
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const slot = useMemo(
    () => getHorariosByTurno(turno).find((horario) => horario.hora === reserva.hora) || null,
    [reserva.hora, turno]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nombre = solicitante.trim();
    if (nombre.length < 3) {
      setError('Escribe tu nombre para que el administrador sepa quien solicita.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    const result = await solicitarEliminacionReserva({
      reservaId: reserva.id,
      solicitante: nombre,
      motivo: motivo.trim() || undefined,
    });

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'No se pudo enviar la solicitud.');
      return;
    }

    setIsSuccess(true);
  };

  return (
    <motion.div
      className="relative flex flex-col w-full max-w-[520px] lg:max-w-[720px] max-h-[95dvh] lg:max-h-[90svh] overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-2xl"
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        aria-label="Cerrar solicitud"
      >
        <X size={20} />
      </button>

      {!isSuccess ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-5 sm:p-6 overflow-y-auto">
          <div className="flex items-start gap-3 pr-10">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={21} />
            </span>
            <div>
              <h2 id="delete-request-title" className="text-xl font-extrabold text-slate-950">
                Solicitar eliminacion
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Envia la solicitud al administrador. El horario se libera cuando sea aprobado.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-slate-950">
                  {slot?.label || `Hora ${reserva.hora}`} - Aula AIP {reserva.aula_id}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {slot ? `${slot.inicio} - ${slot.fin}` : reserva.fecha}
                </p>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700">
                <Clock3 size={18} />
              </span>
            </div>
            <div className="mt-3 grid gap-2 rounded-xl bg-white p-3 text-sm">
              <p className="font-bold text-slate-900">{reserva.docente}</p>
              <p className="font-medium text-slate-600">
                {reserva.grado} {reserva.seccion}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-slate-800">Tu nombre</span>
              <span className="relative">
                <UserRound
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <input
                  value={solicitante}
                  onChange={(event) => setSolicitante(event.target.value)}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm font-semibold outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
                  placeholder="Ej. Rosa Mori"
                  autoFocus
                />
              </span>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-slate-800">Motivo opcional</span>
              <span className="relative">
                <MessageSquareText className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <textarea
                  value={motivo}
                  onChange={(event) => setMotivo(event.target.value)}
                  className="min-h-[92px] w-full resize-none rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
                  placeholder="Ej. Me equivoque de horario"
                />
              </span>
            </label>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-extrabold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-extrabold text-white shadow-lg shadow-primary/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
              Enviar solicitud
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col items-center px-6 py-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={34} />
          </span>
          <h2 id="delete-request-title" className="mt-4 text-xl font-extrabold text-slate-950">
            Solicitud enviada
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
            El administrador la revisara. Cuando se apruebe, ese horario quedara libre para una nueva reserva.
          </p>
          <button
            type="button"
            onClick={onSubmitted}
            className="mt-6 h-12 rounded-2xl bg-primary px-6 text-sm font-extrabold text-white shadow-lg shadow-primary/20 transition hover:brightness-105"
          >
            Entendido
          </button>
        </div>
      )}
    </motion.div>
  );
}

export function DeleteRequestModal({
  reserva,
  turno,
  onClose,
  onSubmitted,
}: DeleteRequestModalProps) {
  return (
    <AnimatePresence>
      {reserva && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 px-3 pb-3 pt-10 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-request-title"
        >
          <DeleteRequestContent
            key={reserva.id}
            reserva={reserva}
            turno={turno}
            onClose={onClose}
            onSubmitted={onSubmitted}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
