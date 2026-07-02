-- ============================================
-- MIGRACION PARA TU BD ACTUAL - AIP RESERVAS
-- Ejecutar en: Supabase Dashboard > SQL Editor
--
-- Este script NO borra tus datos actuales.
-- Usa literales Unicode U& para guardar "manana con ene" correctamente.
-- ============================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- 1. TABLAS BASE QUE YA TIENES
-- ============================================

CREATE TABLE IF NOT EXISTS aulas (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL
);

INSERT INTO aulas (id, nombre)
VALUES
  (1, 'AIP 1'),
  (2, 'AIP 2')
ON CONFLICT (id) DO UPDATE
SET nombre = EXCLUDED.nombre;

SELECT setval(
  pg_get_serial_sequence('aulas', 'id'),
  GREATEST((SELECT COALESCE(MAX(id), 0) FROM aulas), 2),
  true
);

CREATE TABLE IF NOT EXISTS bloqueos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL UNIQUE,
  motivo TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS configuracion (
  id INTEGER PRIMARY KEY DEFAULT 1,
  admin_password_hash TEXT NOT NULL
);

INSERT INTO configuracion (id, admin_password_hash)
VALUES (1, '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCdZTjO7RM1sPcvr9O5p9Pi')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 2. RESERVAS COMPARTIDAS POR TURNO
-- ============================================

CREATE TABLE IF NOT EXISTS reservas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha DATE NOT NULL,
  aula_id INTEGER NOT NULL REFERENCES aulas(id) ON DELETE CASCADE,
  hora INTEGER NOT NULL,
  docente TEXT NOT NULL,
  grado TEXT NOT NULL,
  seccion TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tu BD actual no tiene turno. Se agrega sin borrar reservas.
ALTER TABLE reservas
  ADD COLUMN IF NOT EXISTS turno TEXT;

-- Tus reservas actuales usan horas 1-7, por lo tanto quedan como turno manana.
-- Si algun registro tuviera hora 8-14, queda como tarde.
UPDATE reservas
SET turno = CASE
  WHEN hora BETWEEN 8 AND 14 THEN 'tarde'
  ELSE U&'ma\00F1ana'
END
WHERE turno IS NULL;

ALTER TABLE reservas
  ALTER COLUMN turno SET DEFAULT U&'ma\00F1ana',
  ALTER COLUMN turno SET NOT NULL;

-- Reemplazar checks antiguos. El check original probablemente solo permitia 1-7.
ALTER TABLE reservas
  DROP CONSTRAINT IF EXISTS reservas_hora_check;

ALTER TABLE reservas
  DROP CONSTRAINT IF EXISTS reservas_turno_check;

ALTER TABLE reservas
  ADD CONSTRAINT reservas_hora_check CHECK (hora BETWEEN 1 AND 14);

ALTER TABLE reservas
  ADD CONSTRAINT reservas_turno_check CHECK (turno IN (U&'ma\00F1ana', 'tarde'));

CREATE INDEX IF NOT EXISTS idx_reservas_fecha_aula ON reservas(fecha, aula_id);

CREATE INDEX IF NOT EXISTS idx_reservas_fecha ON reservas(fecha);

CREATE INDEX IF NOT EXISTS idx_reservas_turno_fecha_aula ON reservas(turno, fecha, aula_id);

-- Evita doble reserva del mismo horario/aula/fecha.
-- Como tarde usa horas 8-14, no choca con manana.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'reservas_fecha_aula_hora_unique'
      AND conrelid = 'reservas'::regclass
  ) THEN
    ALTER TABLE reservas
      ADD CONSTRAINT reservas_fecha_aula_hora_unique
      UNIQUE (fecha, aula_id, hora);
  END IF;
END $$;

-- ============================================
-- 3. CONFIGURACION POR REPO / DEPLOY
-- ============================================

CREATE TABLE IF NOT EXISTS app_settings (
  instance_id TEXT PRIMARY KEY,
  turno TEXT NOT NULL DEFAULT U&'ma\00F1ana',
  app_title TEXT NOT NULL DEFAULT U&'Turno Ma\00F1ana',
  callmebot_phone TEXT,
  callmebot_api_key TEXT,
  callmebot_enabled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE app_settings
  DROP CONSTRAINT IF EXISTS app_settings_turno_check;

ALTER TABLE app_settings
  ADD CONSTRAINT app_settings_turno_check CHECK (turno IN (U&'ma\00F1ana', 'tarde'));

INSERT INTO app_settings (instance_id, turno, app_title)
VALUES
  ('aip-manana', U&'ma\00F1ana', U&'Turno Ma\00F1ana'),
  ('aip-tarde', 'tarde', 'Turno Tarde')
ON CONFLICT (instance_id) DO NOTHING;

-- ============================================
-- 4. SOLICITUDES DE ELIMINACION
-- ============================================

CREATE TABLE IF NOT EXISTS solicitudes_eliminacion (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_id UUID NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
  instance_id TEXT NOT NULL REFERENCES app_settings(instance_id) ON DELETE CASCADE,
  turno TEXT NOT NULL,
  solicitante TEXT NOT NULL,
  motivo TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

ALTER TABLE solicitudes_eliminacion
  DROP CONSTRAINT IF EXISTS solicitudes_eliminacion_turno_check;

ALTER TABLE solicitudes_eliminacion
  DROP CONSTRAINT IF EXISTS solicitudes_eliminacion_estado_check;

ALTER TABLE solicitudes_eliminacion
  ADD CONSTRAINT solicitudes_eliminacion_turno_check CHECK (turno IN (U&'ma\00F1ana', 'tarde'));

ALTER TABLE solicitudes_eliminacion
  ADD CONSTRAINT solicitudes_eliminacion_estado_check CHECK (estado IN ('pendiente', 'aprobada', 'rechazada'));

CREATE INDEX IF NOT EXISTS idx_solicitudes_eliminacion_estado ON solicitudes_eliminacion(instance_id, estado, created_at DESC);

-- ============================================
-- 5. ROW LEVEL SECURITY
-- ============================================

ALTER TABLE aulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloqueos ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracion ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE solicitudes_eliminacion ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'aulas'
      AND policyname = 'aulas_public_read'
  ) THEN
    CREATE POLICY "aulas_public_read" ON aulas
      FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'reservas'
      AND policyname = 'reservas_public_read'
  ) THEN
    CREATE POLICY "reservas_public_read" ON reservas
      FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'bloqueos'
      AND policyname = 'bloqueos_public_read'
  ) THEN
    CREATE POLICY "bloqueos_public_read" ON bloqueos
      FOR SELECT USING (true);
  END IF;
END $$;

-- Seguridad:
-- configuracion y app_settings NO tienen lectura publica.
-- app_settings guarda la API key de CallMeBot y solo debe leerse con service role.
DROP POLICY IF EXISTS "app_settings_public_read" ON app_settings;
DROP POLICY IF EXISTS "solicitudes_eliminacion_public_insert" ON solicitudes_eliminacion;

-- ============================================
-- 6. VERIFICACION RAPIDA
-- ============================================

SELECT 'reservas_por_turno' AS verificacion, turno, COUNT(*) AS total
FROM reservas
GROUP BY turno
ORDER BY turno;

SELECT 'app_settings' AS verificacion, instance_id, turno, app_title
FROM app_settings
ORDER BY instance_id;

-- ============================================
-- DESPUES DE EJECUTAR
-- ============================================
-- Repo manana:
--   NEXT_PUBLIC_APP_INSTANCE_ID=aip-manana
--
-- Repo tarde:
--   NEXT_PUBLIC_APP_INSTANCE_ID=aip-tarde
--
-- Luego entra a Admin > Configuracion para confirmar turno,
-- titulo y datos de CallMeBot.
-- ============================================
