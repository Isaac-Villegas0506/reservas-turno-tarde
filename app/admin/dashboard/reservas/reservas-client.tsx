'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Edit3, Filter, Save, Search, Trash2, X } from 'lucide-react';
import { eliminarReserva, editarReserva } from '@/lib/actions/reservas';
import { Reserva } from '@/types';
import { ConfirmModal } from '@/components/confirm-modal';
import { AdminSection, AdminShell } from '@/components/admin-shell';
import { GRADOS, SECCIONES, getAllHorarios } from '@/lib/schedule';

interface ReservasAdminClientProps {
  reservas: (Reserva & { aulas?: { nombre: string } })[];
  filters: {
    fecha?: string;
    docente?: string;
    aula?: string;
    grado?: string;
    seccion?: string;
  };
}

function EditModal({
  reserva,
  onClose,
  onSave,
}: {
  reserva: Reserva;
  onClose: () => void;
  onSave: (id: string, data: { docente: string; grado: string; seccion: string }) => void;
}) {
  const [docente, setDocente] = useState(reserva.docente);
  const [grado, setGrado] = useState(reserva.grado);
  const [seccion, setSeccion] = useState(reserva.seccion);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    await onSave(reserva.id, { docente, grado, seccion });
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-950">Editar reserva</h3>
            <p className="mt-1 text-sm text-slate-500">Actualiza solo los datos del docente.</p>
          </div>
          <button onClick={onClose} className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Docente</span>
            <input
              type="text"
              value={docente}
              onChange={(event) => setDocente(event.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
            />
          </label>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Grado</p>
            <div className="grid grid-cols-5 gap-2">
              {GRADOS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setGrado(item)}
                  className={`h-10 rounded-xl border text-sm font-semibold ${grado === item ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Sección</p>
            <div className="grid grid-cols-5 gap-2">
              {SECCIONES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSeccion(item)}
                  className={`h-10 rounded-xl border text-sm font-semibold ${seccion === item ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={isLoading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Save size={18} />
            {isLoading ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReservasAdminClient({ reservas, filters }: ReservasAdminClientProps) {
  const router = useRouter();
  const [editingReserva, setEditingReserva] = useState<Reserva | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reservaToDelete, setReservaToDelete] = useState<string | null>(null);
  const [localFilters, setLocalFilters] = useState(filters);

  const handleFilter = () => {
    const params = new URLSearchParams();
    if (localFilters.fecha) params.set('fecha', localFilters.fecha);
    if (localFilters.docente) params.set('docente', localFilters.docente);
    if (localFilters.aula) params.set('aula', localFilters.aula);
    if (localFilters.grado) params.set('grado', localFilters.grado);
    if (localFilters.seccion) params.set('seccion', localFilters.seccion);
    router.push(`/admin/dashboard/reservas?${params.toString()}`);
  };

  const confirmDelete = async () => {
    if (!reservaToDelete) return;
    setDeletingId(reservaToDelete);
    await eliminarReserva(reservaToDelete);
    setDeletingId(null);
    setReservaToDelete(null);
    router.refresh();
  };

  const handleEdit = async (id: string, data: { docente: string; grado: string; seccion: string }) => {
    await editarReserva(id, data);
    setEditingReserva(null);
    router.refresh();
  };

  const getHoraLabel = (hora: number) =>
    getAllHorarios().find((h) => h.hora === hora)?.label || `Hora ${hora}`;

  return (
    <>
      {editingReserva && <EditModal reserva={editingReserva} onClose={() => setEditingReserva(null)} onSave={handleEdit} />}

      <ConfirmModal
        isOpen={!!reservaToDelete}
        title="Eliminar reserva"
        message="Esta acción liberará el horario para una nueva reserva."
        confirmText="Eliminar"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setReservaToDelete(null)}
      />

      <AdminShell
        title="Reservas"
        description="Busca, revisa y corrige reservas del turno configurado."
        eyebrow={`${reservas.length} registros encontrados`}
      >
        <AdminSection
          title="Filtros"
          description="Usa solo los campos necesarios para encontrar una reserva rápido."
          actions={<Filter size={19} className="text-slate-400" />}
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
            <input
              type="date"
              value={localFilters.fecha || ''}
              onChange={(event) => setLocalFilters({ ...localFilters, fecha: event.target.value })}
              className="h-11 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
            />
            <div className="relative xl:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-3 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Buscar docente"
                value={localFilters.docente || ''}
                onChange={(event) => setLocalFilters({ ...localFilters, docente: event.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <select value={localFilters.aula || ''} onChange={(event) => setLocalFilters({ ...localFilters, aula: event.target.value })} className="h-11 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900">
              <option value="">Todas las aulas</option>
              <option value="1">AIP 1</option>
              <option value="2">AIP 2</option>
            </select>
            <select value={localFilters.grado || ''} onChange={(event) => setLocalFilters({ ...localFilters, grado: event.target.value })} className="h-11 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900">
              <option value="">Todos los grados</option>
              {GRADOS.map((grado) => <option key={grado} value={grado}>{grado}</option>)}
            </select>
            <button onClick={handleFilter} className="h-11 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white hover:bg-slate-800">
              Aplicar
            </button>
          </div>
        </AdminSection>

        <AdminSection title="Listado" description="Acciones disponibles: editar datos o eliminar una reserva.">
          {reservas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
              No hay reservas con esos filtros.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="hidden grid-cols-[1.2fr_.8fr_.7fr_.7fr_100px] gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold uppercase text-slate-500 lg:grid">
                <span>Docente</span>
                <span>Fecha</span>
                <span>Aula</span>
                <span>Horario</span>
                <span className="text-right">Acciones</span>
              </div>
              <div className="divide-y divide-slate-200">
                {reservas.map((reserva) => {
                  const rWithAula = reserva as Reserva & { aulas?: { nombre: string } };
                  const fechaLabel = format(new Date(reserva.fecha + 'T00:00:00'), "d MMM yyyy", { locale: es });

                  return (
                    <div key={reserva.id} className="grid gap-3 px-4 py-4 text-sm lg:grid-cols-[1.2fr_.8fr_.7fr_.7fr_100px] lg:items-center">
                      <div>
                        <p className="font-bold text-slate-950">{reserva.docente}</p>
                        <p className="mt-0.5 text-xs font-medium text-slate-500">{reserva.grado} {reserva.seccion}</p>
                      </div>
                      <p className="font-medium text-slate-600">{fechaLabel}</p>
                      <p className="font-medium text-slate-600">{rWithAula.aulas?.nombre || `AIP ${reserva.aula_id}`}</p>
                      <p className="font-medium text-slate-600">{getHoraLabel(reserva.hora)}</p>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setEditingReserva(reserva)} className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label="Editar reserva">
                          <Edit3 size={17} />
                        </button>
                        <button onClick={() => setReservaToDelete(reserva.id)} disabled={deletingId === reserva.id} className="flex size-9 items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60" aria-label="Eliminar reserva">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </AdminSection>
      </AdminShell>
    </>
  );
}
