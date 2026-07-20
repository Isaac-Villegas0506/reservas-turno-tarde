'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { reservaSchema } from '@/lib/validations';
import { esFeriado } from '@/lib/holidays';
import { getHorariosByTurno, getHorasByTurno } from '@/lib/schedule';
import { getAppSettings } from '@/lib/actions/settings';
import { sendCallMeBotMessage } from '@/lib/notifications/callmebot';
import { APP_INSTANCE_ID } from '@/lib/app-config';
import { ActionResult, Reserva, SolicitudEliminacion } from '@/types';
import { revalidatePath } from 'next/cache';

type ReservaConSolicitudes = Reserva & {
  solicitudes_eliminacion?: Array<{
    estado: string;
    solicitante: string;
    created_at: string;
  }>;
};

export async function getReservasPorFechaYAula(
  fecha: string,
  aulaId: number
): Promise<ActionResult<Reserva[]>> {
  try {
    const supabase = await createServiceClient();
    const settings = await getAppSettings();
    const { turno } = settings;
    const horasTurno = getHorasByTurno(turno);
    const { data, error } = await supabase
      .from('reservas')
      .select('*, solicitudes_eliminacion(estado, solicitante, created_at)')
      .eq('turno', turno)
      .eq('fecha', fecha)
      .eq('aula_id', aulaId)
      .in('hora', horasTurno)
      .order('hora', { ascending: true });

    if (error) throw error;

    const reservasConEstado = (data as ReservaConSolicitudes[] | null)?.map((r) => {
      const pending = r.solicitudes_eliminacion?.find(
        (s) => s.estado === 'pendiente'
      );
      return {
        ...r,
        solicitud_pendiente: pending ? {
          solicitante: pending.solicitante,
          created_at: pending.created_at,
        } : null,
        solicitudes_eliminacion: undefined,
      };
    }) || [];

    return { success: true, data: reservasConEstado };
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
    const { turno } = await getAppSettings();
    const horasTurno = getHorasByTurno(turno);
    let query = supabase
      .from('reservas')
      .select('*, aulas(nombre)')
      .eq('turno', turno)
      .in('hora', horasTurno)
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
    const settings = await getAppSettings();
    const { turno } = settings;
    const horasTurno = getHorasByTurno(turno);

    if (horas.some((hora) => !horasTurno.includes(hora))) {
      return { success: false, error: 'Las horas seleccionadas no pertenecen a este turno' };
    }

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
      .eq('turno', turno)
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
      turno,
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

    const horarios = getHorariosByTurno(turno);
    const horasTexto = horas
      .map((hora) => horarios.find((slot) => slot.hora === hora))
      .filter(Boolean)
      .map((slot) => `${slot?.label} (${slot?.inicio}-${slot?.fin})`)
      .join(', ');

    await sendCallMeBotMessage(
      settings,
      [
        `Nueva reserva AIP - ${settings.app_title}`,
        `Fecha: ${fecha}`,
        `Aula: AIP ${aula_id}`,
        `Horas: ${horasTexto}`,
        `Docente: ${docente.trim()}`,
        `Grado/sección: ${grado} ${seccion}`,
      ].join('\n')
    );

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

export async function solicitarEliminacionReserva(input: {
  reservaId: string;
  solicitante: string;
  motivo?: string;
}): Promise<ActionResult> {
  try {
    const solicitante = input.solicitante.trim();
    if (solicitante.length < 3) {
      return { success: false, error: 'Ingresa tu nombre para solicitar la eliminación' };
    }

    const settings = await getAppSettings();
    const supabase = await createServiceClient();

    const { data: reserva, error: reservaError } = await supabase
      .from('reservas')
      .select('*')
      .eq('id', input.reservaId)
      .eq('turno', settings.turno)
      .single<Reserva>();

    if (reservaError || !reserva) {
      return { success: false, error: 'No se encontró la reserva en este turno' };
    }

    const { data: existente } = await supabase
      .from('solicitudes_eliminacion')
      .select('id')
      .eq('reserva_id', input.reservaId)
      .eq('estado', 'pendiente')
      .maybeSingle();

    if (existente) {
      return { success: false, error: 'Esta reserva ya tiene una solicitud pendiente' };
    }

    const { error } = await supabase.from('solicitudes_eliminacion').insert({
      reserva_id: input.reservaId,
      instance_id: APP_INSTANCE_ID,
      turno: settings.turno,
      solicitante,
      motivo: input.motivo?.trim() || null,
    });

    if (error) throw error;

    const horarios = getHorariosByTurno(settings.turno);
    const slotInfo = horarios.find(h => h.hora === reserva.hora);
    const horaTexto = slotInfo ? `${slotInfo.label} (${slotInfo.inicio} - ${slotInfo.fin})` : String(reserva.hora);

    // Ajustar a la zona horaria de Perú (UTC-5) para el mensaje
    const horaLocal = new Date(new Date().getTime() - 5 * 60 * 60 * 1000);
    const horaSolicitudWeb = horaLocal.toISOString().replace('T', ' ').substring(0, 16);

    await sendCallMeBotMessage(
      settings,
      [
        `Solicitud de eliminación - ${settings.app_title}`,
        `Fecha: ${reserva.fecha}`,
        `Aula: AIP ${reserva.aula_id}`,
        `Bloque: ${horaTexto}`,
        `Reserva de: ${reserva.docente}`,
        `Solicita: ${solicitante}`,
        `Enviado el: ${horaSolicitudWeb}`,
        input.motivo?.trim() ? `Motivo: ${input.motivo.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );

    return { success: true };
  } catch (error) {
    console.error('Error al solicitar eliminación:', error);
    return { success: false, error: 'No se pudo enviar la solicitud de eliminación' };
  }
}

export async function getSolicitudesEliminacion(): Promise<
  ActionResult<(SolicitudEliminacion & { reservas?: Reserva })[]>
> {
  try {
    const settings = await getAppSettings();
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from('solicitudes_eliminacion')
      .select('*, reservas(*)')
      .eq('instance_id', APP_INSTANCE_ID)
      .eq('turno', settings.turno)
      .eq('estado', 'pendiente')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    return { success: false, error: 'Error al obtener solicitudes' };
  }
}

export async function aprobarSolicitudEliminacion(id: string): Promise<ActionResult> {
  try {
    const supabase = await createServiceClient();
    const { data: solicitud, error: solicitudError } = await supabase
      .from('solicitudes_eliminacion')
      .select('reserva_id')
      .eq('id', id)
      .eq('estado', 'pendiente')
      .single<{ reserva_id: string }>();

    if (solicitudError || !solicitud) {
      return { success: false, error: 'Solicitud no encontrada' };
    }

    const { error: deleteError } = await supabase
      .from('reservas')
      .delete()
      .eq('id', solicitud.reserva_id);

    if (deleteError) throw deleteError;

    const { error: updateError } = await supabase
      .from('solicitudes_eliminacion')
      .update({ estado: 'aprobada', resolved_at: new Date().toISOString() })
      .eq('id', id);

    if (updateError) throw updateError;

    revalidatePath('/');
    revalidatePath('/admin/dashboard/solicitudes');
    revalidatePath('/admin/dashboard/reservas');
    return { success: true };
  } catch (error) {
    console.error('Error al aprobar solicitud:', error);
    return { success: false, error: 'No se pudo aprobar la solicitud' };
  }
}

export async function rechazarSolicitudEliminacion(id: string): Promise<ActionResult> {
  try {
    const supabase = await createServiceClient();
    const { error } = await supabase
      .from('solicitudes_eliminacion')
      .update({ estado: 'rechazada', resolved_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;

    revalidatePath('/admin/dashboard/solicitudes');
    return { success: true };
  } catch (error) {
    console.error('Error al rechazar solicitud:', error);
    return { success: false, error: 'No se pudo rechazar la solicitud' };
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
    const { turno } = await getAppSettings();
    const horasTurno = getHorasByTurno(turno);

    const [reservasHoy, reservasSemana, reservasAula1, reservasAula2] = await Promise.all([
      supabase.from('reservas').select('*').eq('turno', turno).eq('fecha', hoy).in('hora', horasTurno),
      supabase
        .from('reservas')
        .select('*')
        .eq('turno', turno)
        .in('hora', horasTurno)
        .gte('fecha', inicioSemana)
        .lte('fecha', finSemana),
      supabase.from('reservas').select('*').eq('turno', turno).eq('aula_id', 1).in('hora', horasTurno),
      supabase.from('reservas').select('*').eq('turno', turno).eq('aula_id', 2).in('hora', horasTurno),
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
