import type { Turno } from '@/types';

const DEFAULT_TURNO: Turno = 'mañana';
const DEFAULT_INSTANCE_ID = 'aip-manana';

function normalizeTurno(value: string | undefined): Turno {
  if (value === 'tarde') return 'tarde';
  if (value === 'mañana' || value === 'maÃ±ana' || value === 'manana') return 'mañana';
  return DEFAULT_TURNO;
}

export const APP_TURNO = normalizeTurno(process.env.NEXT_PUBLIC_APP_TURNO);
export const APP_TURNO_LABEL = APP_TURNO === 'mañana' ? 'Mañana' : 'Tarde';
export const APP_TURNO_API_KEY = APP_TURNO === 'mañana' ? 'manana' : 'tarde';
export const APP_TITLE =
  process.env.NEXT_PUBLIC_APP_TITLE || `Turno ${APP_TURNO_LABEL}`;
export const APP_INSTANCE_ID =
  process.env.NEXT_PUBLIC_APP_INSTANCE_ID ||
  process.env.APP_INSTANCE_ID ||
  DEFAULT_INSTANCE_ID;
