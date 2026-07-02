'use server';

import { revalidatePath } from 'next/cache';
import { APP_INSTANCE_ID, APP_TITLE, APP_TURNO } from '@/lib/app-config';
import { normalizeCallMeBotPhone, sendCallMeBotMessage } from '@/lib/notifications/callmebot';
import { createServiceClient } from '@/lib/supabase/server';
import { ActionResult, AppSettings, Turno } from '@/types';

const DEFAULT_SETTINGS: AppSettings = {
  instance_id: APP_INSTANCE_ID,
  turno: APP_TURNO,
  app_title: APP_TITLE,
  callmebot_phone: null,
  callmebot_api_key: null,
  callmebot_enabled: false,
};

export async function getAppSettings(): Promise<AppSettings> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from('app_settings')
      .select('instance_id, turno, app_title, callmebot_phone, callmebot_api_key, callmebot_enabled')
      .eq('instance_id', APP_INSTANCE_ID)
      .maybeSingle<AppSettings>();

    if (error) throw error;
    if (data) return data;

    const { data: created, error: insertError } = await supabase
      .from('app_settings')
      .insert(DEFAULT_SETTINGS)
      .select('instance_id, turno, app_title, callmebot_phone, callmebot_api_key, callmebot_enabled')
      .single<AppSettings>();

    if (insertError) throw insertError;
    return created || DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error al obtener configuracion:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function getActiveTurno(): Promise<Turno> {
  const settings = await getAppSettings();
  return settings.turno;
}

export async function getPublicAppSettings(): Promise<
  Pick<AppSettings, 'instance_id' | 'turno' | 'app_title' | 'callmebot_enabled'>
> {
  const settings = await getAppSettings();
  return {
    instance_id: settings.instance_id,
    turno: settings.turno,
    app_title: settings.app_title,
    callmebot_enabled: settings.callmebot_enabled,
  };
}

export async function updateAppSettings(input: {
  turno: Turno;
  app_title: string;
  callmebot_phone?: string;
  callmebot_api_key?: string;
  callmebot_enabled?: boolean;
}): Promise<ActionResult<AppSettings>> {
  try {
    const supabase = await createServiceClient();
    const phone = normalizeCallMeBotPhone(input.callmebot_phone);
    const apiKey = input.callmebot_api_key?.trim() || '';
    const callmebotEnabled = !!input.callmebot_enabled;

    if (callmebotEnabled && (!phone || !apiKey)) {
      return {
        success: false,
        error: 'Para activar WhatsApp ingresa el telefono con codigo de pais y la API key.',
      };
    }

    const payload = {
      instance_id: APP_INSTANCE_ID,
      turno: input.turno,
      app_title: input.app_title.trim() || (input.turno === 'mañana' ? 'Turno Mañana' : 'Turno Tarde'),
      callmebot_phone: phone || null,
      callmebot_api_key: apiKey || null,
      callmebot_enabled: callmebotEnabled,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('app_settings')
      .upsert(payload, { onConflict: 'instance_id' })
      .select('instance_id, turno, app_title, callmebot_phone, callmebot_api_key, callmebot_enabled')
      .single<AppSettings>();

    if (error) throw error;

    revalidatePath('/');
    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/dashboard/configuracion');
    revalidatePath('/admin/dashboard/reservas');
    revalidatePath('/admin/dashboard/reportes');

    return { success: true, data };
  } catch (error) {
    console.error('Error al guardar configuracion:', error);
    return {
      success: false,
      error: 'No se pudo guardar la configuracion. Verifica que ejecutaste la migracion SQL.',
    };
  }
}

export async function testCallMeBotSettings(): Promise<ActionResult> {
  const settings = await getAppSettings();
  const result = await sendCallMeBotMessage(
    settings,
    `Prueba WhatsApp AIP - ${settings.app_title}\nLas notificaciones estan activas.`
  );

  if (result.sent) {
    return { success: true };
  }

  return {
    success: false,
    error:
      result.reason === 'disabled'
        ? 'WhatsApp esta desactivado o faltan credenciales.'
        : `CallMeBot no acepto el envio: ${result.reason}`,
  };
}
