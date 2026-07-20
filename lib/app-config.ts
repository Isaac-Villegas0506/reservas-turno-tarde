import type { Turno } from '@/types';

export const APP_TURNO: Turno = 'tarde';
export const APP_TURNO_LABEL = 'Tarde';
export const APP_TURNO_API_KEY = 'tarde';
export const APP_TITLE = process.env.NEXT_PUBLIC_APP_TITLE || 'Turno Tarde';
export const APP_INSTANCE_ID =
  process.env.NEXT_PUBLIC_APP_INSTANCE_ID ||
  process.env.APP_INSTANCE_ID ||
  'aip-tarde';
