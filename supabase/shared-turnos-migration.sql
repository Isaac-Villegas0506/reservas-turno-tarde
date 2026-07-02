-- ============================================
-- MIGRACION: BD compartida para Turno Mañana y Turno Tarde
-- Ejecutar en Supabase Dashboard > SQL Editor
-- ============================================

-- 1. Permitir horas del turno tarde (8-14)
ALTER TABLE reservas
  DROP CONSTRAINT IF EXISTS reservas_hora_check;

ALTER TABLE reservas
  ADD CONSTRAINT reservas_hora_check CHECK (hora BETWEEN 1 AND 14);

-- 2. Agregar turno a reservas existentes y futuras
ALTER TABLE reservas
  ADD COLUMN IF NOT EXISTS turno TEXT;

UPDATE reservas
SET turno = CASE WHEN hora BETWEEN 8 AND 14 THEN 'tarde' ELSE 'mañana' END
WHERE turno IS NULL;

ALTER TABLE reservas
  ALTER COLUMN turno SET DEFAULT 'mañana',
  ALTER COLUMN turno SET NOT NULL;

ALTER TABLE reservas
  DROP CONSTRAINT IF EXISTS reservas_turno_check;

ALTER TABLE reservas
  ADD CONSTRAINT reservas_turno_check CHECK (turno IN ('mañana', 'tarde'));

CREATE INDEX IF NOT EXISTS idx_reservas_turno_fecha_aula
  ON reservas(turno, fecha, aula_id);

-- 3. Configuracion por instancia/repositorio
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

-- Cuando crees el repo/deploy de tarde, puedes usar esta fila:
INSERT INTO app_settings (instance_id, turno, app_title)
VALUES ('aip-tarde', 'tarde', 'Turno Tarde')
ON CONFLICT (instance_id) DO NOTHING;

-- 4. Solicitudes de eliminacion de reservas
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

-- 5. RLS
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE solicitudes_eliminacion ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "app_settings_public_read" ON app_settings;

DROP POLICY IF EXISTS "solicitudes_eliminacion_public_insert" ON solicitudes_eliminacion;

-- app_settings guarda la API key de CallMeBot, por eso no tiene lectura publica.
-- El service role usado por Next.js puede leer/actualizar todo sin politicas publicas extra.
