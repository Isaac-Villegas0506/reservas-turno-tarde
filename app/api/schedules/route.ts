import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { getHorariosByTurno } from '@/lib/schedule';
import { esFeriado } from '@/lib/holidays';
import { getAppSettings } from '@/lib/actions/settings';
import type { SlotHorario } from '@/types';

type ReservaApi = {
  hora: number;
  aula_id: number;
  docente: string;
  grado: string;
  seccion: string;
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    
    if (!dateParam) {
      return NextResponse.json(
        { error: 'Falta el parámetro date (YYYY-MM-DD)' }, 
        { 
          status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
          }
        }
      );
    }

    const fecha = dateParam;

    // Verificar si es fin de semana
    const fechaDate = new Date(fecha + 'T00:00:00');
    const diaSemana = fechaDate.getDay();
    const esFinDeSemana = diaSemana === 0 || diaSemana === 6;

    if (esFinDeSemana) {
      return NextResponse.json({ 
        fecha, 
        estado: 'fin_de_semana', 
        mensaje: 'No hay horarios disponibles en fines de semana',
        aulas: [] 
      }, {
        headers: { 'Access-Control-Allow-Origin': '*' }
      });
    }

    if (esFeriado(fecha)) {
      return NextResponse.json({ 
        fecha, 
        estado: 'feriado', 
        mensaje: 'Día feriado nacional',
        aulas: [] 
      }, {
        headers: { 'Access-Control-Allow-Origin': '*' }
      });
    }

    const supabase = await createServiceClient();
    const { turno } = await getAppSettings();
    const turnoApiKey = turno === 'mañana' ? 'manana' : 'tarde';

    // Verificar bloqueo
    const { data: bloqueo } = await supabase
      .from('bloqueos')
      .select('id, motivo')
      .eq('fecha', fecha)
      .maybeSingle();

    if (bloqueo) {
      return NextResponse.json({ 
        fecha, 
        estado: 'bloqueado', 
        mensaje: bloqueo.motivo,
        aulas: [] 
      }, {
        headers: { 'Access-Control-Allow-Origin': '*' }
      });
    }

    // Obtener reservas de la fecha para ambas aulas
    const { data: reservas, error } = await supabase
      .from('reservas')
      .select('hora, aula_id, docente, grado, seccion')
      .eq('turno', turno)
      .eq('fecha', fecha)
      .returns<ReservaApi[]>();

    if (error) throw error;

    // Aulas ID 1 (AIP 1) y ID 2 (AIP 2)
    const aulas = [1, 2].map((aulaId) => {
      const reservasAula = reservas?.filter(r => r.aula_id === aulaId) || [];
      
      const mapSlot = (slot: SlotHorario) => {
        const reserva = reservasAula.find(r => r.hora === slot.hora);
        return {
          ...slot,
          estado: reserva ? 'reservado' : 'disponible',
          reserva: reserva || null,
        };
      };

      const horariosDisponibilidad = getHorariosByTurno(turno).map(mapSlot);

      return {
        aula_id: aulaId,
        nombre: `AIP ${aulaId}`,
        horarios: horariosDisponibilidad,
        turnos: {
          [turnoApiKey]: horariosDisponibilidad,
        }
      };
    });

    return NextResponse.json({
      fecha,
      estado: 'abierto',
      aulas,
    }, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    });

  } catch (error: unknown) {
    console.error('API /schedules error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' }, 
      { 
        status: 500,
        headers: { 'Access-Control-Allow-Origin': '*' }
      }
    );
  }
}

export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
