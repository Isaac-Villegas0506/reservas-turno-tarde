'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Trash2, X } from 'lucide-react';
import { aprobarSolicitudEliminacion, rechazarSolicitudEliminacion } from '@/lib/actions/reservas';
import { AdminSection, AdminShell } from '@/components/admin-shell';
import { Reserva, SolicitudEliminacion } from '@/types';

interface SolicitudesClientProps {
  solicitudes: (SolicitudEliminacion & { reservas?: Reserva })[];
}

export function SolicitudesClient({ solicitudes }: SolicitudesClientProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const runAction = (id: string, action: 'aprobar' | 'rechazar') => {
    setPendingId(id);
    startTransition(async () => {
      if (action === 'aprobar') {
        await aprobarSolicitudEliminacion(id);
      } else {
        await rechazarSolicitudEliminacion(id);
      }
      setPendingId(null);
      router.refresh();
    });
  };

  return (
    <AdminShell
      title="Solicitudes"
      description="Revisa pedidos de eliminación. Al aprobar, la reserva se borra y el horario queda libre."
      eyebrow={`${solicitudes.length} pendientes`}
    >
      <AdminSection title="Pendientes" description="Confirma solo si corresponde liberar el horario.">
        {solicitudes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <Trash2 className="mx-auto text-slate-300" size={28} />
            <p className="mt-3 text-sm font-semibold text-slate-600">No hay solicitudes pendientes.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {solicitudes.map((solicitud) => {
              const reserva = solicitud.reservas;
              const loading = isPending && pendingId === solicitud.id;

              return (
                <article key={solicitud.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div>
                      <p className="font-bold text-slate-950">
                        {reserva ? `${reserva.fecha} · AIP ${reserva.aula_id} · Hora ${reserva.hora}` : 'Reserva no disponible'}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Reserva de <span className="font-semibold">{reserva?.docente || 'desconocido'}</span>. Solicita <span className="font-semibold">{solicitud.solicitante}</span>.
                      </p>
                      {solicitud.motivo && <p className="mt-2 text-sm text-slate-500">Motivo: {solicitud.motivo}</p>}
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button
                        onClick={() => runAction(solicitud.id, 'rechazar')}
                        disabled={loading}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                      >
                        <X size={17} />
                        Rechazar
                      </button>
                      <button
                        onClick={() => runAction(solicitud.id, 'aprobar')}
                        disabled={loading}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        <Check size={17} />
                        Eliminar reserva
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </AdminSection>
    </AdminShell>
  );
}
