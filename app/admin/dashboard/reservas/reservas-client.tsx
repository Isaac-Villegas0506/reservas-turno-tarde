'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { eliminarReserva, editarReserva } from '@/lib/actions/reservas';
import { Reserva } from '@/types';
import { ConfirmModal } from '@/components/confirm-modal';
import { GRADOS, SECCIONES, getAllHorarios } from '@/lib/schedule';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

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

interface EditModalProps {
  reserva: Reserva;
  onClose: () => void;
  onSave: (id: string, data: { docente: string; grado: string; seccion: string }) => void;
}

function EditModal({ reserva, onClose, onSave }: EditModalProps) {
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
    <div className="fixed inset-0 bg-on-background/40 z-50 flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl w-full max-w-sm p-6 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="text-headline-md font-semibold">Editar reserva</h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-container">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div>
          <label className="block text-label-md text-on-surface-variant mb-1">Docente</label>
          <input
            type="text"
            value={docente}
            onChange={(e) => setDocente(e.target.value)}
            className="w-full h-10 px-3 bg-[#F3F4F6] rounded-lg text-body-md focus:bg-white focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-label-md text-on-surface-variant mb-2">Grado</label>
          <div className="flex flex-wrap gap-2">
            {GRADOS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrado(g)}
                className={`chip ${grado === g ? 'chip-selected' : ''}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-label-md text-on-surface-variant mb-2">Sección</label>
          <div className="flex flex-wrap gap-2">
            {SECCIONES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeccion(s)}
                className={`chip ${seccion === s ? 'chip-selected' : ''}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isLoading}
          className="w-full h-11 bg-primary-container text-on-primary font-medium rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {isLoading ? (
            <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
          ) : (
            <span className="material-symbols-outlined text-[18px]">save</span>
          )}
          Guardar cambios
        </button>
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

  const handleDelete = (id: string) => {
    setReservaToDelete(id);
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
      {editingReserva && (
        <EditModal
          reserva={editingReserva}
          onClose={() => setEditingReserva(null)}
          onSave={handleEdit}
        />
      )}

      <ConfirmModal
        isOpen={!!reservaToDelete}
        title="Eliminar reserva"
        message="¿Estás seguro de que deseas eliminar esta reserva? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        isDestructive={true}
        onConfirm={confirmDelete}
        onCancel={() => setReservaToDelete(null)}
      />

      <div className="min-h-screen bg-[#F8F8F6]">
        {/* Header */}
        <header className="bg-surface sticky top-0 z-40 px-container-padding py-stack-md border-b border-outline-variant">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <div>
              <h1 className="text-headline-lg-mobile font-bold text-on-surface">Reservas</h1>
              <p className="text-label-sm text-secondary">{reservas.length} reservas encontradas</p>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-gutter py-stack-md flex flex-col gap-4">
          {/* Filtros */}
          <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-3">
            <h2 className="text-body-md font-semibold text-on-surface">Filtros</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Fecha</label>
                <input
                  type="date"
                  value={localFilters.fecha || ''}
                  onChange={(e) => setLocalFilters({ ...localFilters, fecha: e.target.value })}
                  className="w-full h-9 px-2 bg-[#F3F4F6] rounded-lg text-label-md focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Docente</label>
                <input
                  type="text"
                  placeholder="Nombre..."
                  value={localFilters.docente || ''}
                  onChange={(e) => setLocalFilters({ ...localFilters, docente: e.target.value })}
                  className="w-full h-9 px-2 bg-[#F3F4F6] rounded-lg text-label-md focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Aula</label>
                <select
                  value={localFilters.aula || ''}
                  onChange={(e) => setLocalFilters({ ...localFilters, aula: e.target.value })}
                  className="w-full h-9 px-2 bg-[#F3F4F6] rounded-lg text-label-md focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="">Todas</option>
                  <option value="1">AIP 1</option>
                  <option value="2">AIP 2</option>
                </select>
              </div>
              <div>
                <label className="block text-label-sm text-on-surface-variant mb-1">Grado</label>
                <select
                  value={localFilters.grado || ''}
                  onChange={(e) => setLocalFilters({ ...localFilters, grado: e.target.value })}
                  className="w-full h-9 px-2 bg-[#F3F4F6] rounded-lg text-label-md focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="">Todos</option>
                  {GRADOS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>
            <button
              onClick={handleFilter}
              className="w-full h-9 bg-primary-container text-on-primary font-medium rounded-lg flex items-center justify-center gap-2 text-label-md"
            >
              <span className="material-symbols-outlined text-[16px]">filter_list</span>
              Aplicar filtros
            </button>
          </div>

          {/* Lista de reservas */}
          {reservas.length === 0 ? (
            <div className="text-center py-12">
              <span className="material-symbols-outlined text-[48px] text-outline-variant">event_busy</span>
              <p className="text-body-md text-secondary mt-2">No se encontraron reservas</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 pb-8">
              {reservas.map((reserva) => {
                const rWithAula = reserva as Reserva & { aulas?: { nombre: string } };
                const fecha = reserva.fecha;
                let fechaLabel = fecha;
                try {
                  const d = new Date(fecha + 'T00:00:00');
                  fechaLabel = format(d, "d 'de' MMMM", { locale: es });
                } catch {}

                return (
                  <div
                    key={reserva.id}
                    className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-2"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-body-md font-semibold text-on-surface">{reserva.docente}</p>
                        <p className="text-label-sm text-secondary">
                          {reserva.grado} {reserva.seccion} • {getHoraLabel(reserva.hora)}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setEditingReserva(reserva)}
                          className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(reserva.id)}
                          disabled={deletingId === reserva.id}
                          className="p-1.5 rounded-lg hover:bg-error-container text-error transition-colors disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {deletingId === reserva.id ? 'progress_activity' : 'delete'}
                          </span>
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <span className="text-label-sm bg-primary-container/30 text-primary px-2 py-0.5 rounded-full">
                        {rWithAula.aulas?.nombre || `AIP ${reserva.aula_id}`}
                      </span>
                      <span className="text-label-sm bg-surface-container text-secondary px-2 py-0.5 rounded-full">
                        {fechaLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
