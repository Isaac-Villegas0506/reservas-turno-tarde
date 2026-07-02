'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarOff, Edit3, Plus, Save, Trash2, X } from 'lucide-react';
import { crearBloqueo, editarBloqueo, eliminarBloqueo } from '@/lib/actions/bloqueos';
import { Bloqueo } from '@/types';
import { ConfirmModal } from '@/components/confirm-modal';
import { AdminSection, AdminShell } from '@/components/admin-shell';
import { MOTIVOS_BLOQUEO } from '@/lib/schedule';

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

  const startCreate = () => {
    setEditingBloqueo(null);
    setFormData({ fecha: '', motivo: MOTIVOS_BLOQUEO[0] });
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const result = editingBloqueo
        ? await editarBloqueo(editingBloqueo.id, formData)
        : await crearBloqueo(formData);

      if (result.success) {
        resetForm();
        router.refresh();
      } else {
        setError(result.error || 'No se pudo guardar el bloqueo');
      }
    } catch {
      setError('No se pudo conectar. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (bloqueo: Bloqueo) => {
    setEditingBloqueo(bloqueo);
    setFormData({ fecha: bloqueo.fecha, motivo: bloqueo.motivo });
    setShowForm(true);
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
      return format(new Date(fecha + 'T00:00:00'), "EEEE d 'de' MMMM, yyyy", { locale: es });
    } catch {
      return fecha;
    }
  };

  return (
    <>
      <ConfirmModal
        isOpen={!!bloqueoToDelete}
        title="Eliminar bloqueo"
        message="La fecha volverá a estar disponible para reservas."
        confirmText="Eliminar"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setBloqueoToDelete(null)}
      />

      <AdminShell
        title="Bloqueos"
        description="Cierra fechas completas cuando hay mantenimiento, simulacros o actividades institucionales."
        eyebrow={`${bloqueos.length} fechas bloqueadas`}
        actions={
          <button onClick={startCreate} className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white hover:bg-slate-800">
            <Plus size={18} />
            Nuevo bloqueo
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_1fr]">
          <AdminSection
            title={editingBloqueo ? 'Editar bloqueo' : 'Crear bloqueo'}
            description="Selecciona la fecha y el motivo que verán los docentes."
          >
            {!showForm ? (
              <button onClick={startCreate} className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm font-semibold text-slate-500 hover:bg-slate-100">
                <CalendarOff size={24} />
                Crear un bloqueo
              </button>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-700">{editingBloqueo ? 'Actualizando fecha' : 'Nueva fecha cerrada'}</p>
                  <button type="button" onClick={resetForm} className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">
                    <X size={17} />
                  </button>
                </div>

                <label className="block">
                  <span className="mb-1 block text-sm font-semibold text-slate-700">Fecha</span>
                  <input
                    type="date"
                    required
                    value={formData.fecha}
                    onChange={(event) => setFormData({ ...formData, fecha: event.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
                  />
                </label>

                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700">Motivo</p>
                  <div className="flex flex-wrap gap-2">
                    {MOTIVOS_BLOQUEO.map((motivo) => (
                      <button
                        key={motivo}
                        type="button"
                        onClick={() => setFormData({ ...formData, motivo })}
                        className={`rounded-xl border px-3 py-2 text-sm font-semibold ${formData.motivo === motivo ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                      >
                        {motivo}
                      </button>
                    ))}
                  </div>
                </div>

                {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</div>}

                <button type="submit" disabled={isSubmitting} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60">
                  <Save size={18} />
                  {isSubmitting ? 'Guardando...' : editingBloqueo ? 'Actualizar bloqueo' : 'Crear bloqueo'}
                </button>
              </form>
            )}
          </AdminSection>

          <AdminSection title="Fechas bloqueadas" description="Estas fechas no aceptan reservas en la página pública.">
            {bloqueos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
                No hay fechas bloqueadas.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {bloqueos.map((bloqueo) => (
                  <article key={bloqueo.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-700">
                          <CalendarOff size={19} />
                        </div>
                        <div>
                          <p className="font-bold capitalize text-slate-950">{formatFecha(bloqueo.fecha)}</p>
                          <p className="mt-1 text-sm text-slate-500">{bloqueo.motivo}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(bloqueo)} className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label="Editar bloqueo">
                          <Edit3 size={17} />
                        </button>
                        <button onClick={() => setBloqueoToDelete(bloqueo.id)} disabled={deletingId === bloqueo.id} className="flex size-9 items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60" aria-label="Eliminar bloqueo">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </AdminSection>
        </div>
      </AdminShell>
    </>
  );
}
