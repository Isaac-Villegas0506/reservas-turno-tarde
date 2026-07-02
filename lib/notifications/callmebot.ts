import { AppSettings } from '@/types';

export function normalizeCallMeBotPhone(phone?: string | null) {
  const digits = phone?.replace(/\D/g, '') || '';
  return digits ? `+${digits}` : '';
}

export async function sendCallMeBotMessage(settings: AppSettings, message: string) {
  const phone = normalizeCallMeBotPhone(settings.callmebot_phone);
  const apiKey = settings.callmebot_api_key?.trim();

  if (!settings.callmebot_enabled || !phone || !apiKey) {
    return { sent: false, reason: 'disabled' };
  }

  const url = new URL('https://api.callmebot.com/whatsapp.php');
  url.searchParams.set('phone', phone);
  url.searchParams.set('text', message);
  url.searchParams.set('apikey', apiKey);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const response = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const body = await response.text();

    if (!response.ok) {
      console.error('CallMeBot HTTP error:', response.status, body);
      return { sent: false, reason: `http_${response.status}` };
    }

    if (/\b(error|invalid|not authorized|not allowed)\b/i.test(body)) {
      console.error('CallMeBot rejected message:', body);
      return { sent: false, reason: body.slice(0, 160) || 'callmebot_rejected' };
    }

    return { sent: true };
  } catch (error) {
    console.error('Error al enviar WhatsApp con CallMeBot:', error);
    return { sent: false, reason: 'network_error' };
  }
}
