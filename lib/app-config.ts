import type { Turno } from '@/types';

export const APP_TURNO: Turno = 'mañana';
export const APP_TURNO_LABEL = 'Mañana';
export const APP_TURNO_API_KEY = 'manana';
export const APP_TITLE = process.env.NEXT_PUBLIC_APP_TITLE || `Turno ${APP_TURNO_LABEL}`;
export const APP_INSTANCE_ID =
  process.env.NEXT_PUBLIC_APP_INSTANCE_ID ||
  process.env.APP_INSTANCE_ID ||
  'aip-manana';
