import { SlotHorario, Turno } from '@/types';
import { APP_TURNO } from '@/lib/app-config';

export const HORARIOS_TARDE: SlotHorario[] = [
  { hora: 8, label: '1ra Hora', inicio: '13:05', fin: '13:50' },
  { hora: 9, label: '2da Hora', inicio: '13:50', fin: '14:35' },
  { hora: 10, label: '3ra Hora', inicio: '14:35', fin: '15:20' },
  { hora: 11, label: '4ta Hora', inicio: '15:20', fin: '16:05' },
  { hora: 12, label: '5ta Hora', inicio: '16:20', fin: '17:05' },
  { hora: 13, label: '6ta Hora', inicio: '17:05', fin: '17:50' },
  { hora: 14, label: '7ma Hora', inicio: '17:50', fin: '18:35' },
];

export const getHorariosByTurno = (turno: Turno = APP_TURNO) => HORARIOS_TARDE;

export const getHorasByTurno = (turno: Turno = APP_TURNO) =>
  getHorariosByTurno(turno).map((slot) => slot.hora);

export const getAllHorarios = () => getHorariosByTurno();

export const RECREO_DESPUES_DE_HORA = {
  tarde: 11
};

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
