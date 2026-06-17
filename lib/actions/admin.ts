'use server';

import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { createServiceClient } from '@/lib/supabase/server';
import { ActionResult } from '@/types';

const SESSION_COOKIE = 'aip_admin_session';
const SESSION_VALUE = 'authenticated';

export async function loginAdmin(password: string): Promise<ActionResult> {
  try {
    const supabase = await createServiceClient();

    // Obtener hash de la contraseña desde Supabase
    const { data, error } = await supabase
      .from('configuracion')
      .select('admin_password_hash')
      .eq('id', 1)
      .single();

    if (error || !data) {
      return { success: false, error: 'Error de configuración del sistema' };
    }

    // Limpiamos la contraseña por si el usuario dejó un espacio al final sin querer
    const cleanPassword = password.trim();
    let isValid = false;

    // Permitir configurar la contraseña por variable de entorno como prioridad
    if (process.env.ADMIN_PASSWORD && cleanPassword === process.env.ADMIN_PASSWORD) {
      isValid = true;
    } 
    // Si la contraseña en la BD parece ser un hash de bcrypt (empieza por $2a$ o $2b$)
    else if (data.admin_password_hash.startsWith('$2a$') || data.admin_password_hash.startsWith('$2b$')) {
      isValid = await bcrypt.compare(cleanPassword, data.admin_password_hash);
    } 
    // Si el usuario guardó la contraseña en texto plano en la base de datos (fallback)
    else {
      isValid = cleanPassword === data.admin_password_hash.trim();
    }

    if (!isValid) {
      return { success: false, error: 'Contraseña incorrecta' };
    }

    // Crear cookie de sesión HTTP-only
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, SESSION_VALUE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 8, // 8 horas
      path: '/',
    });

    return { success: true };
  } catch (error) {
    console.error('Error en login admin:', error);
    return { success: false, error: 'Error interno del servidor' };
  }
}

export async function logoutAdmin(): Promise<ActionResult> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE);
    return { success: true };
  } catch (error) {
    console.error('Error en logout:', error);
    return { success: false, error: 'Error al cerrar sesión' };
  }
}

export async function verificarSesionAdmin(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get(SESSION_COOKIE);
    return session?.value === SESSION_VALUE;
  } catch {
    return false;
  }
}
