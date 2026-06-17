import { z } from 'zod';
import { GRADOS, SECCIONES, MOTIVOS_BLOQUEO } from '@/lib/schedule';

export const reservaSchema = z.object({
  fecha: z.string().min(1, 'La fecha es requerida'),
  aula_id: z.number().min(1).max(2),
  horas: z.array(z.number().min(1).max(7)).min(1, 'Selecciona al menos una hora'),
  docente: z
    .string()
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(100, 'El nombre es demasiado largo')
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s.'()-]+$/, 'El nombre solo puede contener letras'),
  grado: z.enum(GRADOS).refine((v) => GRADOS.includes(v as typeof GRADOS[number]), {
    message: 'Selecciona un grado',
  }),
  seccion: z.enum(SECCIONES).refine((v) => SECCIONES.includes(v as typeof SECCIONES[number]), {
    message: 'Selecciona una sección',
  }),
});

export const bloqueoSchema = z.object({
  fecha: z.string().min(1, 'La fecha es requerida'),
  motivo: z.enum(MOTIVOS_BLOQUEO),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, 'La contraseña es requerida'),
});

export const editReservaSchema = z.object({
  docente: z
    .string()
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(100, 'El nombre es demasiado largo'),
  grado: z.enum(GRADOS),
  seccion: z.enum(SECCIONES),
});

export type ReservaFormData = z.infer<typeof reservaSchema>;
export type BloqueoFormData = z.infer<typeof bloqueoSchema>;
export type AdminLoginData = z.infer<typeof adminLoginSchema>;
export type EditReservaData = z.infer<typeof editReservaSchema>;
