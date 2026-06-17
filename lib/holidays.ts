/**
 * Sistema de feriados peruanos con cálculo automático por año.
 * Incluye feriados fijos y móviles (Semana Santa basada en algoritmo de Pascua).
 */

interface Feriado {
  fecha: string; // YYYY-MM-DD
  nombre: string;
}

/**
 * Algoritmo de Meeus/Jones/Butcher para calcular la fecha de Pascua.
 */
function calcularPascua(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getFeriadosDelAno(year: number): Feriado[] {
  const pascua = calcularPascua(year);
  const juevesSanto = addDays(pascua, -3);
  const viernesSanto = addDays(pascua, -2);

  const feriados: Feriado[] = [
    // Feriados fijos
    { fecha: `${year}-01-01`, nombre: 'Año Nuevo' },
    { fecha: formatDate(juevesSanto), nombre: 'Jueves Santo' },
    { fecha: formatDate(viernesSanto), nombre: 'Viernes Santo' },
    { fecha: `${year}-05-01`, nombre: 'Día del Trabajo' },
    { fecha: `${year}-06-29`, nombre: 'San Pedro y San Pablo' },
    { fecha: `${year}-07-28`, nombre: 'Fiestas Patrias' },
    { fecha: `${year}-07-29`, nombre: 'Fiestas Patrias' },
    { fecha: `${year}-08-30`, nombre: 'Santa Rosa de Lima' },
    { fecha: `${year}-10-08`, nombre: 'Combate de Angamos' },
    { fecha: `${year}-11-01`, nombre: 'Todos los Santos' },
    { fecha: `${year}-12-08`, nombre: 'Inmaculada Concepción' },
    { fecha: `${year}-12-09`, nombre: 'Batalla de Ayacucho' },
    { fecha: `${year}-12-25`, nombre: 'Navidad' },
  ];

  return feriados;
}

/**
 * Verifica si una fecha es feriado y retorna el nombre del feriado, o null si no lo es.
 */
export function getFeriado(fecha: string): string | null {
  const year = parseInt(fecha.split('-')[0]);
  const feriados = getFeriadosDelAno(year);
  const feriado = feriados.find((f) => f.fecha === fecha);
  return feriado ? feriado.nombre : null;
}

/**
 * Verifica si una fecha es feriado.
 */
export function esFeriado(fecha: string): boolean {
  return getFeriado(fecha) !== null;
}
