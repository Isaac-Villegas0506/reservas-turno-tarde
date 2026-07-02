-- ============================================
-- SCRIPT SQL PARA SUPABASE — AIP RESERVAS
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================

-- 1. Tabla de aulas
CREATE TABLE IF NOT EXISTS aulas (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL
);

-- Insertar aulas
INSERT INTO aulas (nombre) VALUES ('AIP 1'), ('AIP 2')
ON CONFLICT DO NOTHING;

-- 2. Tabla de reservas
CREATE TABLE IF NOT EXISTS reservas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL,
  aula_id INTEGER NOT NULL REFERENCES aulas(id) ON DELETE CASCADE,
  turno TEXT NOT NULL DEFAULT 'mañana' CHECK (turno IN ('mañana', 'tarde')),
  hora INTEGER NOT NULL CHECK (hora BETWEEN 1 AND 14),
  docente TEXT NOT NULL,
  grado TEXT NOT NULL,
  seccion TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para consultas frecuentes
CREATE INDEX IF NOT EXISTS idx_reservas_fecha_aula ON reservas(fecha, aula_id);
CREATE INDEX IF NOT EXISTS idx_reservas_fecha ON reservas(fecha);
CREATE INDEX IF NOT EXISTS idx_reservas_turno_fecha_aula ON reservas(turno, fecha, aula_id);

-- Restricción única: no duplicar hora+fecha+aula
ALTER TABLE reservas
  ADD CONSTRAINT reservas_fecha_aula_hora_unique
  UNIQUE (fecha, aula_id, hora);

-- 3. Tabla de bloqueos
CREATE TABLE IF NOT EXISTS bloqueos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL UNIQUE,
  motivo TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabla de configuración (contraseña admin)
CREATE TABLE IF NOT EXISTS configuracion (
  id INTEGER PRIMARY KEY DEFAULT 1,
  admin_password_hash TEXT NOT NULL
);

-- Insertar contraseña por defecto: "admin2025"
-- Hash bcrypt generado con cost factor 12
-- Para cambiarla, genera un nuevo hash en: https://bcrypt-generator.com/
INSERT INTO configuracion (id, admin_password_hash)
VALUES (1, '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCdZTjO7RM1sPcvr9O5p9Pi')
ON CONFLICT (id) DO NOTHING;

-- 5. Configuración por instancia/repositorio
-- Cada repo/deploy comparte la misma BD, pero tiene su propia fila usando instance_id.
CREATE TABLE IF NOT EXISTS app_settings (
  instance_id TEXT PRIMARY KEY,
  turno TEXT NOT NULL DEFAULT 'mañana' CHECK (turno IN ('mañana', 'tarde')),
  app_title TEXT NOT NULL DEFAULT 'Turno Mañana',
  callmebot_phone TEXT,
  callmebot_api_key TEXT,
  callmebot_enabled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO app_settings (instance_id, turno, app_title)
VALUES ('aip-manana', 'mañana', 'Turno Mañana')
ON CONFLICT (instance_id) DO NOTHING;

-- 6. Solicitudes de eliminación de reservas
CREATE TABLE IF NOT EXISTS solicitudes_eliminacion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_id UUID NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
  instance_id TEXT NOT NULL REFERENCES app_settings(instance_id) ON DELETE CASCADE,
  turno TEXT NOT NULL CHECK (turno IN ('mañana', 'tarde')),
  solicitante TEXT NOT NULL,
  motivo TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobada', 'rechazada')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_solicitudes_eliminacion_estado
  ON solicitudes_eliminacion(instance_id, estado, created_at DESC);

-- ============================================
-- POLÍTICAS DE SEGURIDAD (Row Level Security)
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE aulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloqueos ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracion ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE solicitudes_eliminacion ENABLE ROW LEVEL SECURITY;

-- Aulas: lectura pública
CREATE POLICY "aulas_public_read" ON aulas
  FOR SELECT USING (true);

-- Reservas: lectura pública, escritura solo con service role
CREATE POLICY "reservas_public_read" ON reservas
  FOR SELECT USING (true);

-- Bloqueos: lectura pública
CREATE POLICY "bloqueos_public_read" ON bloqueos
  FOR SELECT USING (true);

-- Configuracion: sin acceso público (solo service role)
-- No se crea política pública para configuracion

-- ============================================
-- NOTA IMPORTANTE
-- ============================================
-- La contraseña por defecto es: admin2025
-- Para cambiarla:
-- 1. Genera un hash bcrypt en https://bcrypt-generator.com/
-- 2. Ejecuta: UPDATE configuracion SET admin_password_hash = 'nuevo_hash' WHERE id = 1;
-- ============================================
