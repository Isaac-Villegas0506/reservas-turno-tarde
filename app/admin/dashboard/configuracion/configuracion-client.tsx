'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, MessageCircle, Save, Send, Sun } from 'lucide-react';
import { testCallMeBotSettings, updateAppSettings } from '@/lib/actions/settings';
import { AdminSection, AdminShell } from '@/components/admin-shell';
import { AppSettings } from '@/types';

interface ConfiguracionClientProps {
  settings: AppSettings;
}

export function ConfiguracionClient({ settings }: ConfiguracionClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isTesting, startTestTransition] = useTransition();
  const [appTitle, setAppTitle] = useState(settings.app_title || 'Turno Mañana');
  const [phone, setPhone] = useState(settings.callmebot_phone || '');
  const [apiKey, setApiKey] = useState(settings.callmebot_api_key || '');
  const [enabled, setEnabled] = useState(settings.callmebot_enabled);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setMessage('');
    setError('');

    startTransition(async () => {
      const result = await updateAppSettings({
        turno: 'mañana',
        app_title: appTitle,
        callmebot_phone: phone,
        callmebot_api_key: apiKey,
        callmebot_enabled: enabled,
      });

      if (result.success) {
        setPhone(result.data?.callmebot_phone || '');
        setMessage('Configuración guardada para Turno Mañana.');
        router.refresh();
      } else {
        setError(result.error || 'No se pudo guardar la configuración');
      }
    });
  };

  const handleTest = () => {
    setMessage('');
    setError('');

    startTestTransition(async () => {
      const saved = await updateAppSettings({
        turno: 'mañana',
        app_title: appTitle,
        callmebot_phone: phone,
        callmebot_api_key: apiKey,
        callmebot_enabled: enabled,
      });

      if (!saved.success) {
        setError(saved.error || 'No se pudo guardar la configuración antes de probar.');
        return;
      }

      const result = await testCallMeBotSettings();
      if (result.success) {
        setPhone(saved.data?.callmebot_phone || '');
        setMessage('Mensaje de prueba enviado por WhatsApp.');
        router.refresh();
      } else {
        setError(result.error || 'No se pudo enviar el mensaje de prueba.');
      }
    });
  };

  return (
    <AdminShell
      title="Configuración"
      description="Este repo está fijo para Turno Mañana. Aquí solo ajustas el título y WhatsApp."
      eyebrow={`Instancia ${settings.instance_id}`}
      actions={
        <button
          onClick={handleSubmit}
          disabled={isPending || isTesting}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          <Save size={18} />
          {isPending ? 'Guardando...' : 'Guardar'}
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
        <AdminSection
          title="Turno del proyecto"
          description="Las reservas, reportes y horarios se manejan únicamente en la mañana."
        >
          <div className="rounded-2xl border border-slate-950 bg-slate-950 p-4 text-white">
            <Sun size={22} />
            <p className="mt-3 font-bold">Turno Mañana</p>
            <p className="mt-1 text-sm text-slate-300">07:15 a 12:45</p>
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
                placeholder="51928669585"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
              />
              <p className="mt-1 text-xs text-slate-500">Usa el mismo número que activó CallMeBot, sin espacios.</p>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">API key</span>
              <input
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder="8645386"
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
              <input
                type="checkbox"
                checked={enabled}
                onChange={(event) => setEnabled(event.target.checked)}
                className="size-5 accent-slate-950"
              />
            </label>
            <button
              type="button"
              onClick={handleTest}
              disabled={isPending || isTesting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
            >
              <Send size={17} />
              {isTesting ? 'Enviando prueba...' : 'Enviar prueba'}
            </button>
          </div>
        </AdminSection>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
    </AdminShell>
  );
}
