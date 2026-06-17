'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearBloqueo, editarBloqueo, eliminarBloqueo } from '@/lib/actions/bloqueos';
import { Bloqueo } from '@/types';
import { ConfirmModal } from '@/components/confirm-modal';
import { MOTIVOS_BLOQUEO } from '@/lib/schedule';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface BloqueosAdminClientProps {
  bloqueos: Bloqueo[];
}

export function BloqueosAdminClient({ bloqueos }: BloqueosAdminClientProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingBloqueo, setEditingBloqueo] = useState<Bloqueo | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [bloqueoToDelete, setBloqueoToDelete] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    fecha: '',
    motivo: MOTIVOS_BLOQUEO[0] as string,
  });

  const resetForm = () => {
    setFormData({ fecha: '', motivo: MOTIVOS_BLOQUEO[0] });
    setError('');
    setShowForm(false);
    setEditingBloqueo(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      let result;
      if (editingBloqueo) {
        result = await editarBloqueo(editingBloqueo.id, formData);
      } else {
        result = await crearBloqueo(formData);
      }

      if (result.success) {
        resetForm();
        router.refresh();
      } else {
        setError(result.error || 'Error al guardar bloqueo');
      }
    } catch {
      setError('Error de conexión');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (bloqueo: Bloqueo) => {
    setEditingBloqueo(bloqueo);
    setFormData({ fecha: bloqueo.fecha, motivo: bloqueo.motivo });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setBloqueoToDelete(id);
  };

  const confirmDelete = async () => {
    if (!bloqueoToDelete) return;
    setDeletingId(bloqueoToDelete);
    await eliminarBloqueo(bloqueoToDelete);
    setDeletingId(null);
    setBloqueoToDelete(null);
    router.refresh();
  };

  const formatFecha = (fecha: string) => {
    try {
      const d = new Date(fecha + 'T00:00:00');
      return format(d, "EEEE d 'de' MMMM, yyyy", { locale: es });
    } catch {
      return fecha;
    }
  };

  return (
    <>
      <ConfirmModal
        isOpen={!!bloqueoToDelete}
        title="Eliminar bloqueo"
        message="¿Estás seguro de que deseas eliminar este bloqueo? Las aulas volverán a estar disponibles para reserva."
        confirmText="Eliminar"
        isDestructive={true}
        onConfirm={confirmDelete}
        onCancel={() => setBloqueoToDelete(null)}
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
          <div className="flex-1">
            <h1 className="text-headline-lg-mobile font-bold text-on-surface">Bloqueos</h1>
            <p className="text-label-sm text-secondary">{bloqueos.length} fechas bloqueadas</p>
          </div>
          <button
            onClick={() => { setEditingBloqueo(null); setFormData({ fecha: '', motivo: MOTIVOS_BLOQUEO[0] }); setShowForm(true); }}
            className="flex items-center gap-1.5 bg-primary-container text-on-primary px-3 py-1.5 rounded-full text-label-md font-medium"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Nuevo
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-gutter py-stack-md flex flex-col gap-4">
        {/* Formulario */}
        {showForm && (
          <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-body-md font-semibold text-on-surface">
                {editingBloqueo ? 'Editar bloqueo' : 'Nuevo bloqueo'}
              </h2>
              <button onClick={resetForm} className="p-1 rounded-full hover:bg-surface-container">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={formData.fecha}
                  onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                  className="w-full h-10 px-3 bg-[#F3F4F6] rounded-lg text-body-md focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-label-md text-on-surface-variant mb-2">Motivo</label>
                <div className="flex flex-wrap gap-2">
                  {MOTIVOS_BLOQUEO.map((motivo) => (
                    <button
                      key={motivo}
                      type="button"
                      onClick={() => setFormData({ ...formData, motivo })}
                      className={`chip text-xs ${formData.motivo === motivo ? 'chip-selected' : ''}`}
                    >
                      {motivo}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="bg-error-container text-on-error-container rounded-lg px-3 py-2 text-body-md">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 bg-primary-container text-on-primary font-medium rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                ) : (
                  <span className="material-symbols-outlined text-[18px]">save</span>
                )}
                {editingBloqueo ? 'Actualizar bloqueo' : 'Crear bloqueo'}
              </button>
            </form>
          </div>
        )}

        {/* Lista de bloqueos */}
        {bloqueos.length === 0 ? (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-[48px] text-outline-variant">event_available</span>
            <p className="text-body-md text-secondary mt-2">No hay fechas bloqueadas</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 pb-8">
            {bloqueos.map((bloqueo) => (
              <div
                key={bloqueo.id}
                className="bg-surface border border-outline-variant rounded-xl p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] flex items-center justify-center shrink-0">
                    <span
                      className="material-symbols-outlined text-[#F97316] text-[18px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      block
                    </span>
                  </div>
                  <div>
                    <p className="text-body-md font-semibold text-on-surface capitalize">
                      {formatFecha(bloqueo.fecha)}
                    </p>
                    <p className="text-label-sm text-secondary mt-0.5">{bloqueo.motivo}</p>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => handleEdit(bloqueo)}
                    className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(bloqueo.id)}
                    disabled={deletingId === bloqueo.id}
                    className="p-1.5 rounded-lg hover:bg-error-container text-error disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {deletingId === bloqueo.id ? 'progress_activity' : 'delete'}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
    </>
  );
}
