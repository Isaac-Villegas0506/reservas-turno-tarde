'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { reservaSchema } from '@/lib/validations';
import { esFeriado } from '@/lib/holidays';
import { ActionResult, Reserva } from '@/types';
import { revalidatePath } from 'next/cache';

export async function getReservasPorFechaYAula(
  fecha: string,
  aulaId: number
): Promise<ActionResult<Reserva[]>> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from('reservas')
      .select('*')
      .eq('fecha', fecha)
      .eq('aula_id', aulaId)
      .order('hora', { ascending: true });

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error al obtener reservas:', error);
    return { success: false, error: 'Error al obtener reservas' };
  }
}

export async function getAllReservas(filters?: {
  fecha?: string;
  docente?: string;
  aulaId?: number;
  grado?: string;
  seccion?: string;
}): Promise<ActionResult<Reserva[]>> {
  try {
    const supabase = await createServiceClient();
    let query = supabase
      .from('reservas')
      .select('*, aulas(nombre)')
      .order('fecha', { ascending: false })
      .order('hora', { ascending: true });

    if (filters?.fecha) query = query.eq('fecha', filters.fecha);
    if (filters?.docente) query = query.ilike('docente', `%${filters.docente}%`);
    if (filters?.aulaId) query = query.eq('aula_id', filters.aulaId);
    if (filters?.grado) query = query.eq('grado', filters.grado);
    if (filters?.seccion) query = query.eq('seccion', filters.seccion);

    const { data, error } = await query;
    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error al obtener reservas:', error);
    return { success: false, error: 'Error al obtener reservas' };
  }
}

export async function crearReservas(input: {
  fecha: string;
  aula_id: number;
  horas: number[];
  docente: string;
  grado: string;
  seccion: string;
}): Promise<ActionResult<Reserva[]>> {
  try {
    // Validar datos
    const validated = reservaSchema.safeParse(input);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const { fecha, aula_id, horas, docente, grado, seccion } = validated.data;

    // Verificar que no sea fecha pasada (Ajustando a hora local aprox UTC-5)
    const now = new Date();
    const todayISO = new Date(now.getTime() - 5 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    if (fecha < todayISO) {
      return { success: false, error: 'No se pueden reservar fechas pasadas' };
    }

    // Verificar feriado
    if (esFeriado(fecha)) {
      return { success: false, error: 'Esta fecha es un feriado nacional' };
    }

    // Verificar fin de semana
    const fechaDate = new Date(fecha + 'T00:00:00');
    const diaSemana = fechaDate.getDay();
    if (diaSemana === 0 || diaSemana === 6) {
      return { success: false, error: 'No se pueden reservar fines de semana' };
    }

    const supabase = await createServiceClient();

    // Verificar bloqueo de fecha
    const { data: bloqueo } = await supabase
      .from('bloqueos')
      .select('id, motivo')
      .eq('fecha', fecha)
      .maybeSingle();

    if (bloqueo) {
      return { success: false, error: `Esta fecha está bloqueada: ${bloqueo.motivo}` };
    }

    // Verificar que las horas estén disponibles
    const { data: existentes } = await supabase
      .from('reservas')
      .select('hora')
      .eq('fecha', fecha)
      .eq('aula_id', aula_id)
      .in('hora', horas);

    if (existentes && existentes.length > 0) {
      const horasOcupadas = existentes.map((r: { hora: number }) => r.hora);
      return {
        success: false,
        error: `Las horas ${horasOcupadas.join(', ')} ya están reservadas`,
      };
    }

    // Crear reservas
    const reservasACrear = horas.map((hora) => ({
      fecha,
      aula_id,
      hora,
      docente: docente.trim(),
      grado,
      seccion,
    }));

    const { data, error } = await supabase
      .from('reservas')
      .insert(reservasACrear)
      .select();

    if (error) {
      console.error('Supabase Insert Error:', error);
      return { success: false, error: 'Error BD: ' + error.message };
    }

    revalidatePath('/');
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error al crear reserva:', error);
    return { success: false, error: 'Error interno al crear la reserva' };
  }
}

export async function eliminarReserva(id: string): Promise<ActionResult> {
  try {
    const supabase = await createServiceClient();
    const { error } = await supabase.from('reservas').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin/dashboard/reservas');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar reserva:', error);
    return { success: false, error: 'Error al eliminar la reserva' };
  }
}

export async function editarReserva(
  id: string,
  data: { docente: string; grado: string; seccion: string }
): Promise<ActionResult> {
  try {
    const supabase = await createServiceClient();
    const { error } = await supabase.from('reservas').update(data).eq('id', id);
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin/dashboard/reservas');
    return { success: true };
  } catch (error) {
    console.error('Error al editar reserva:', error);
    return { success: false, error: 'Error al editar la reserva' };
  }
}

export async function getEstadisticas() {
  try {
    const supabase = await createServiceClient();
    const hoy = new Date().toISOString().split('T')[0];

    // Inicio de semana (lunes)
    const ahora = new Date();
    const diaSemana = ahora.getDay();
    const diasDesdeElLunes = diaSemana === 0 ? 6 : diaSemana - 1;
    const lunes = new Date(ahora);
    lunes.setDate(ahora.getDate() - diasDesdeElLunes);
    const inicioSemana = lunes.toISOString().split('T')[0];

    const viernes = new Date(lunes);
    viernes.setDate(lunes.getDate() + 4);
    const finSemana = viernes.toISOString().split('T')[0];

    const [reservasHoy, reservasSemana, reservasAula1, reservasAula2] = await Promise.all([
      supabase.from('reservas').select('*').eq('fecha', hoy),
      supabase
        .from('reservas')
        .select('*')
        .gte('fecha', inicioSemana)
        .lte('fecha', finSemana),
      supabase.from('reservas').select('*').eq('aula_id', 1),
      supabase.from('reservas').select('*').eq('aula_id', 2),
    ]);

    return {
      success: true,
      data: {
        hoy: reservasHoy.data || [],
        semana: reservasSemana.data || [],
        aula1: reservasAula1.data || [],
        aula2: reservasAula2.data || [],
      },
    };
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return { success: false, error: 'Error al obtener estadísticas' };
  }
}
