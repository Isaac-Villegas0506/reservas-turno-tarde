'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, MessageCircle, Save, Sun, Sunset } from 'lucide-react';
import { updateAppSettings } from '@/lib/actions/settings';
import { AdminSection, AdminShell } from '@/components/admin-shell';
import { AppSettings, Turno } from '@/types';

interface ConfiguracionClientProps {
  settings: AppSettings;
}

export function ConfiguracionClient({ settings }: ConfiguracionClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [turno, setTurno] = useState<Turno>(settings.turno);
  const [appTitle, setAppTitle] = useState(settings.app_title);
  const [phone, setPhone] = useState(settings.callmebot_phone || '');
  const [apiKey, setApiKey] = useState(settings.callmebot_api_key || '');
  const [enabled, setEnabled] = useState(settings.callmebot_enabled);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleTurnoChange = (nextTurno: Turno) => {
    setTurno(nextTurno);
    setAppTitle(nextTurno === 'mañana' ? 'Turno Mañana' : 'Turno Tarde');
  };

  const handleSubmit = () => {
    setMessage('');
    setError('');

    startTransition(async () => {
      const result = await updateAppSettings({
        turno,
        app_title: appTitle,
        callmebot_phone: phone,
        callmebot_api_key: apiKey,
        callmebot_enabled: enabled,
      });

      if (result.success) {
        setMessage('Configuración guardada.');
        router.refresh();
      } else {
        setError(result.error || 'No se pudo guardar la configuración');
      }
    });
  };

  return (
    <AdminShell
      title="Configuración"
      description="Define qué turno usa este repo y activa las notificaciones personales por WhatsApp."
      eyebrow={`Instancia ${settings.instance_id}`}
      actions={
        <button onClick={handleSubmit} disabled={isPending} className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60">
          <Save size={18} />
          {isPending ? 'Guardando...' : 'Guardar'}
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
        <AdminSection title="Turno del proyecto" description="Este valor cambia horarios, reservas, reportes y vista pública.">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <button
              type="button"
              onClick={() => handleTurnoChange('mañana')}
              className={`rounded-2xl border p-4 text-left transition-colors ${turno === 'mañana' ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              <Sun size={22} />
              <p className="mt-3 font-bold">Turno Mañana</p>
              <p className={`mt-1 text-sm ${turno === 'mañana' ? 'text-slate-300' : 'text-slate-500'}`}>07:15 a 12:45</p>
            </button>
            <button
              type="button"
              onClick={() => handleTurnoChange('tarde')}
              className={`rounded-2xl border p-4 text-left transition-colors ${turno === 'tarde' ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              <Sunset size={22} />
              <p className="mt-3 font-bold">Turno Tarde</p>
              <p className={`mt-1 text-sm ${turno === 'tarde' ? 'text-slate-300' : 'text-slate-500'}`}>13:05 a 18:35</p>
            </button>
          </div>

          <label className="mt-5 block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Título visible</span>
            <input
              value={appTitle}
              onChange={(event) => setAppTitle(event.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
            />
          </label>
        </AdminSection>

        <AdminSection title="WhatsApp" description="CallMeBot avisará cuando se registre una reserva o solicitud.">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">Teléfono</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+51999999999"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">API key</span>
              <input
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder="123456"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <span className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-white text-slate-700">
                  {enabled ? <Bell size={19} /> : <MessageCircle size={19} />}
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-950">Activar avisos</span>
                  <span className="block text-xs text-slate-500">Requiere teléfono y API key.</span>
                </span>
              </span>
              <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} className="size-5 accent-slate-950" />
            </label>
          </div>
        </AdminSection>
      </div>

      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{message}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}
    </AdminShell>
  );
}
