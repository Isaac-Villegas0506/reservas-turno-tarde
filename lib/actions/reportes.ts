'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { getHorasByTurno } from '@/lib/schedule';
import { getAppSettings } from '@/lib/actions/settings';
import { ActionResult } from '@/types';

interface ReservaReporte {
  id: string;
  fecha: string;
  aula_id: number;
  hora: number;
  docente: string;
  grado: string;
  seccion: string;
  created_at: string;
}

export interface ReporteDatos {
  totalMes: number;
  totalAula1: number;
  totalAula2: number;
  porGrado: Record<string, number>;
  porSeccion: Record<string, number>;
  
  // Datos de la semana seleccionada (dentro de ese mes)
  totalSemana: number;
  porGradoSemana: Record<string, number>;
  porSeccionSemana: Record<string, number>;
  
  // Detalle crudo para exportación
  reservasDetalle: ReservaReporte[];
}

export async function getReportesData(mes: number, anio: number, inicioSemanaISO: string, finSemanaISO: string): Promise<ActionResult<ReporteDatos>> {
  try {
    const supabase = await createServiceClient();
    const { turno } = await getAppSettings();

    // Calcular el inicio y fin del mes
    // Nota: el mes en JS (new Date) es 0-indexed, por lo que mes - 1 es el mes correcto si recibimos 1-12
    const finMesDate = new Date(anio, mes, 0); // último día del mes actual

    // Ajustar para evitar problemas de zona horaria, usamos formato local YYYY-MM-DD
    const pad = (n: number) => n.toString().padStart(2, '0');
    const inicioMesStr = `${anio}-${pad(mes)}-01`;
    const finMesStr = `${anio}-${pad(mes)}-${pad(finMesDate.getDate())}`;

    // Obtener todas las reservas del mes
    const { data: reservasMes, error } = await supabase
      .from('reservas')
      .select('*')
      .eq('turno', turno)
      .in('hora', getHorasByTurno(turno))
      .gte('fecha', inicioMesStr)
      .lte('fecha', finMesStr)
      .returns<ReservaReporte[]>();

    if (error) throw error;

    const data = reservasMes || [];

    // Variables para el mes
    let totalAula1 = 0;
    let totalAula2 = 0;
    const porGrado: Record<string, number> = {};
    const porSeccion: Record<string, number> = {};

    // Variables para la semana
    let totalSemana = 0;
    const porGradoSemana: Record<string, number> = {};
    const porSeccionSemana: Record<string, number> = {};

    data.forEach(reserva => {
      // Contadores del mes
      if (reserva.aula_id === 1) totalAula1++;
      if (reserva.aula_id === 2) totalAula2++;
      
      porGrado[reserva.grado] = (porGrado[reserva.grado] || 0) + 1;
      porSeccion[reserva.seccion] = (porSeccion[reserva.seccion] || 0) + 1;

      // Verificamos si cae en la semana especificada
      if (reserva.fecha >= inicioSemanaISO && reserva.fecha <= finSemanaISO) {
        totalSemana++;
        porGradoSemana[reserva.grado] = (porGradoSemana[reserva.grado] || 0) + 1;
        porSeccionSemana[reserva.seccion] = (porSeccionSemana[reserva.seccion] || 0) + 1;
      }
    });

    return {
      success: true,
      data: {
        totalMes: data.length,
        totalAula1,
        totalAula2,
        porGrado,
        porSeccion,
        totalSemana,
        porGradoSemana,
        porSeccionSemana,
        reservasDetalle: data
      }
    };

  } catch (err) {
    console.error('Error al obtener datos del reporte:', err);
    return { success: false, error: 'No se pudo cargar el reporte' };
  }
}
