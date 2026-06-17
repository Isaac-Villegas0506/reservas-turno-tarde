import { SlotHorario } from '@/types';

export const HORARIOS: SlotHorario[] = [
  { hora: 1, label: '1ra Hora', inicio: '07:15', fin: '08:00' },
  { hora: 2, label: '2da Hora', inicio: '08:00', fin: '08:45' },
  { hora: 3, label: '3ra Hora', inicio: '08:45', fin: '09:30' },
  { hora: 4, label: '4ta Hora', inicio: '09:30', fin: '10:15' },
  // RECREO entre hora 4 y 5
  { hora: 5, label: '5ta Hora', inicio: '10:30', fin: '11:15' },
  { hora: 6, label: '6ta Hora', inicio: '11:15', fin: '12:00' },
  { hora: 7, label: '7ma Hora', inicio: '12:00', fin: '12:45' },
];

export const RECREO_DESPUES_DE_HORA = 4;

export const GRADOS = ['1ro', '2do', '3ro', '4to', '5to'] as const;
export const SECCIONES = ['A', 'B', 'C', 'D', 'E'] as const;

export const MOTIVOS_BLOQUEO = [
  'Simulacro',
  'Aniversario',
  'Actividad institucional',
  'Mantenimiento',
  'Otros',
] as const;

export type Grado = typeof GRADOS[number];
export type Seccion = typeof SECCIONES[number];
export type MotivosBloqueo = typeof MOTIVOS_BLOQUEO[number];
