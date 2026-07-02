'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Clock3, UserRound, X, AlertCircle } from 'lucide-react';
import { Reserva } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PendingRequestModalProps {
  reserva: Reserva | null;
  onClose: () => void;
}

export function PendingRequestModal({ reserva, onClose }: PendingRequestModalProps) {
  if (!reserva || !reserva.solicitud_pendiente) return null;

  const { solicitante, created_at } = reserva.solicitud_pendiente;
  const horaSolicitud = new Date(created_at);
  const horaFormateada = format(horaSolicitud, "h:mm a", { locale: es });
  const fechaFormateada = format(horaSolicitud, "d 'de' MMMM", { locale: es });

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 px-3 pb-3 pt-10 backdrop-blur-sm sm:items-center sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
      >
        <motion.div
          className="relative w-full max-w-[420px] overflow-hidden rounded-[1.4rem] border border-amber-200 bg-white shadow-2xl"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>

          <div className="flex flex-col gap-5 p-5 sm:p-6">
            <div className="flex items-start gap-3 pr-10">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <AlertCircle size={21} />
              </span>
              <div>
                <h2 className="text-xl font-extrabold text-slate-950">
                  Cancelación en proceso
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Ya existe una solicitud pendiente para liberar este horario.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
                    <UserRound size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Solicitado por</p>
                    <p className="text-sm font-bold text-slate-900">{solicitante}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
                    <Clock3 size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Fecha y hora</p>
                    <p className="text-sm font-bold text-slate-900">{fechaFormateada} a las {horaFormateada}</p>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-2 h-12 w-full rounded-2xl bg-slate-950 px-5 text-sm font-extrabold text-white shadow-lg transition hover:bg-slate-800"
            >
              Entendido
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
