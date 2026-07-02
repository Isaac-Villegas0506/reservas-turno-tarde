export interface Aula {
  id: number;
  nombre: string;
}

export interface Reserva {
  id: string;
  fecha: string;
  aula_id: number;
  turno?: Turno;
  hora: number;
  docente: string;
  grado: string;
  seccion: string;
  created_at: string;
  solicitud_pendiente?: {
    solicitante: string;
    created_at: string;
  } | null;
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

export interface AppSettings {
  instance_id: string;
  turno: Turno;
  app_title: string;
  callmebot_phone: string | null;
  callmebot_api_key: string | null;
  callmebot_enabled: boolean;
}

export interface SolicitudEliminacion {
  id: string;
  reserva_id: string;
  instance_id: string;
  turno: Turno;
  solicitante: string;
  motivo: string | null;
  estado: 'pendiente' | 'aprobada' | 'rechazada';
  created_at: string;
  resolved_at: string | null;
}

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
