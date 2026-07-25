# ProspectAI — AGENTS.md

## Architecture

- **Server**: Express + ESM (`"type": "module"`), entry `server/src/app.js`, port 3001
- **Client**: React 19 + Vite + Tailwind v4, entry `client/src/main.jsx`, dev port 5173, proxies `/api` → localhost:3001
- **Database**: Supabase local (CLI), project `prospectai`, port 54421
- **WhatsApp**: two integrations — Baileys (self-hosted, primary) and Cloud API (webhook, secondary)

## Dev commands

```sh
# Server (with auto-reload)
cd server && npm run dev

# Client
cd client && npm run dev

# Build client
cd client && npm run build

# Lint client
cd client && npm run lint

# Supabase migrations
supabase db push --workdir .
supabase db reset --workdir .
supabase db query --workdir . "SELECT ..."
```

## Key structural facts

- **Workers** (`server/src/workers/`): BullMQ jobs (`message.worker.js`, `scraping.worker.js`, `ai.worker.js`)
- **Integrations**: Baileys socket + auth store via Supabase (`whatsapp.auth.supabase.js`), Cloud API webhook at `POST /api/webhooks/whatsapp`
- **Real-time**: SSE for WhatsApp QR/status stream (`/api/whatsapp/session/qr-stream/:sessionId`); Supabase Realtime for message updates (subscription in `useConversation`)
- **Routes**: 10 route files in `server/src/routes/`, all under `/api/`

## WhatsApp quirks

- Outgoing messages construct JID as `phone@s.whatsapp.net`; contacts may reply from `@lid` JIDs
- `messages.upsert` handler in `whatsapp.baileys.js:155-159` resolves `@lid` → phone JID via `msg.key.remoteJidAlt`
- Device suffixes (`:0@`, `:N@`) stripped from JID with regex `/:(\d+)@/g`
- SSE stream pushes `type: 'message'` but client only consumes `type: 'qr'` and `type: 'status'`

## Supabase Realtime

- Required for live message UI updates
- Table `messages` must be in `supabase_realtime` publication with `REPLICA IDENTITY FULL`
- Migration `004_enable_realtime_messages.sql` handles this (idempotent)

## Env

- `server/.env.example` has all required vars; defaults point to local Supabase
- `client/.env` needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- No tests exist in the repo (no test runner configured)

### Notes

- Nunca hacer commit sin mi autorizacion explicita antes
- Los commit siempre en español
- Nunca modificar el `CONTEXT.md` y `TASKS.md` si mi autorizacion del antes, solo procedes cuando mencione /commit, editas `CONTEXT.md` agregando de forma compacta y técnica los nuevos cambios aplicados en la sesión.

### Reglas de migraciones

- **NUNCA ejecutar migraciones directamente.** Solo crear el archivo `.sql` en `supabase/migrations/` y reportarlo.
- las migraciones deben incluir en el nombre la hora, minutos y segundos del momento en que se crea, ejemplo `20260702152000_add_payment_method_and_past_due.sql`
- **El usuario ejecuta las migraciones manualmente** cuando lo decida.


## Últimos cambios

- `fix(whatsapp.baileys.js)`: resolver `@lid` JIDs a phone JIDs via `remoteJidAlt` para que mensajes entrantes de contactos matcheen el prospecto correcto; normalizar sufijos de dispositivo (`:0@` → `@`)
- `fix(useConversation.js)`: suscripción Supabase Realtime a INSERT en `messages` filtrado por `prospect_id` para actualización instantánea sin recargar página
- `feat(migrations)`: migración `004_enable_realtime_messages.sql` (idempotente) que habilita Realtime en tabla `messages` (publication + REPLICA IDENTITY FULL)
- `docs`: creación de `AGENTS.md` con hechos clave del repo