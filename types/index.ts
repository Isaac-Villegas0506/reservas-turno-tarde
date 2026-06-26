export interface Aula {
  id: number;
  nombre: string;
}

export interface Reserva {
  id: string;
  fecha: string;
  aula_id: number;
  hora: number;
  docente: string;
  grado: string;
  seccion: string;
  created_at: string;
}

export interface Bloqueo {
  id: string;
  fecha: string;
  motivo: string;
  created_at: string;
}

export interface SlotHorario {
  hora: number;
  label: string;
  inicio: string;
  fin: string;
}

export type SlotEstado = 'disponible' | 'reservado' | 'seleccionado';

export type Turno = 'mañana' | 'tarde';
export interface ReservaInput {
  fecha: string;
  aula_id: number;
  horas: number[];
  docente: string;
  grado: string;
  seccion: string;
}

export interface BloqueoInput {
  fecha: string;
  motivo: string;
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
