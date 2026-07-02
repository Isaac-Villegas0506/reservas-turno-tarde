# AIP Reservas

Sistema de reservas para aulas AIP separado por dominio/turno.

## Base de datos compartida

Ejecuta primero la migración:

```sql
-- Supabase Dashboard > SQL Editor
-- Copiar y ejecutar supabase/shared-turnos-migration.sql
```

La migración permite que el turno mañana y tarde compartan la misma base de datos sin pisarse:

- agrega `turno` a `reservas`;
- permite horas `1..14`;
- crea `app_settings` por instancia/repositorio;
- crea `solicitudes_eliminacion`.

## Instancia del repo

Cada repo/deploy debe tener un identificador único:

Repo mañana:

```env
NEXT_PUBLIC_APP_INSTANCE_ID=aip-manana
```

Repo tarde:

```env
NEXT_PUBLIC_APP_INSTANCE_ID=aip-tarde
```

Luego entra a `Admin > Configuración` y elige el turno de ese repo. Esa elección se guarda en `app_settings`, así ambos repos pueden usar la misma Supabase.

`NEXT_PUBLIC_APP_TURNO` y `NEXT_PUBLIC_APP_TITLE` quedan como fallback inicial si la tabla todavía no existe.

## Desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Notificaciones WhatsApp

En `Admin > Configuración` puedes guardar:

- teléfono con código de país;
- API key de CallMeBot;
- estado activado/desactivado.

La app envía una notificación cuando se crea una reserva y cuando un usuario solicita eliminar una reserva.
