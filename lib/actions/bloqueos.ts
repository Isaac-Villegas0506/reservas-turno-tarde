'use server';

import { createServiceClient } from '@/lib/supabase/server';
import { bloqueoSchema } from '@/lib/validations';
import { ActionResult, Bloqueo } from '@/types';
import { revalidatePath } from 'next/cache';

export async function getBloqueos(): Promise<ActionResult<Bloqueo[]>> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from('bloqueos')
      .select('*')
      .order('fecha', { ascending: true });
    if (error) throw error;
    return { success: true, data: data || [] };
  } catch (error) {
    console.error('Error al obtener bloqueos:', error);
    return { success: false, error: 'Error al obtener bloqueos' };
  }
}

export async function getBloqueoByFecha(fecha: string): Promise<Bloqueo | null> {
  try {
    const supabase = await createServiceClient();
    const { data } = await supabase
      .from('bloqueos')
      .select('*')
      .eq('fecha', fecha)
      .maybeSingle();
    return data || null;
  } catch {
    return null;
  }
}

export async function crearBloqueo(input: {
  fecha: string;
  motivo: string;
}): Promise<ActionResult<Bloqueo>> {
  try {
    const validated = bloqueoSchema.safeParse(input);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const supabase = await createServiceClient();

    // Verificar si ya existe un bloqueo para esa fecha
    const { data: existente } = await supabase
      .from('bloqueos')
      .select('id')
      .eq('fecha', validated.data.fecha)
      .maybeSingle();

    if (existente) {
      return { success: false, error: 'Ya existe un bloqueo para esta fecha' };
    }

    const { data, error } = await supabase
      .from('bloqueos')
      .insert(validated.data)
      .select()
      .single();

    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin/dashboard/bloqueos');
    return { success: true, data };
  } catch (error) {
    console.error('Error al crear bloqueo:', error);
    return { success: false, error: 'Error al crear el bloqueo' };
  }
}

export async function editarBloqueo(
  id: string,
  data: { fecha: string; motivo: string }
): Promise<ActionResult> {
  try {
    const validated = bloqueoSchema.safeParse(data);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const supabase = await createServiceClient();
    const { error } = await supabase.from('bloqueos').update(validated.data).eq('id', id);
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin/dashboard/bloqueos');
    return { success: true };
  } catch (error) {
    console.error('Error al editar bloqueo:', error);
    return { success: false, error: 'Error al editar el bloqueo' };
  }
}

export async function eliminarBloqueo(id: string): Promise<ActionResult> {
  try {
    const supabase = await createServiceClient();
    const { error } = await supabase.from('bloqueos').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/');
    revalidatePath('/admin/dashboard/bloqueos');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar bloqueo:', error);
    return { success: false, error: 'Error al eliminar el bloqueo' };
  }
}
