# ProspectAI — AGENTS.md

## Architecture

- **Server**: Express + ESM (`"type": "module"`), entry `server/src/app.js`, port 3001
- **Client**: React 19 + Vite + Tailwind v4, entry `client/src/main.jsx`, dev port 5173, proxies `/api` → localhost:3001
- **Database**: Supabase local (CLI), project `prospectai`, port 54421
- **WhatsApp**: Baileys (self-hosted) — única integración. Cloud API eliminado completamente.

## Dev commands

```sh
# Server (with auto-reload + workers in same process)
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

- **Workers** (`server/src/workers/`): BullMQ jobs, se importan en `app.js` y corren en el mismo proceso que Express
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

- `feat(server)`: mensajes únicos por prospecto con IA en envío de campañas — `campaign.worker.js` usa `OpenAIIntegration.generateMessage()` con fallback a template si falla; controlado por `campaign.ai_enabled`
- `feat(client)`: integración de IA directa en ChatView — textarea + botón "Mejorar" + selector de tono; reemplaza `AIMessageModal` eliminado; flag `ai_generated` al enviar
- `feat(client+server)`: autocompletado de ubicaciones vía Nominatim OSM — nuevo componente `LocationAutocomplete` con input + sugerencias + pill con X; endpoint `GET /api/places/search` que consulta Nominatim con filtro Colombia; integrado en CampaignForm reemplazando input text
- `feat(client+server)`: mejora de template mensaje con IA — botón "Mejorar" + selector de tono en CampaignForm; endpoint `POST /api/ai/generate-template` en `ai.controller.js`/`openai.client.js`; función `generateTemplate` en campaignService
- `feat(client)`: modal de confirmación en "Enviar mensajes a prospectos" en CampaignDetailPage; historial de mensajes recientes y botón eliminar con modal en LeadDetailPage
- `fix(client)`: extraer `err.response?.data?.error` en todos los catch de CampaignDetailPage para mostrar mensajes reales del servidor
- `feat(server)`: validar prospectos nuevos y límite diario en `campaign.controller.sendMessages` antes de encolar job BullMQ; response enriquecida con `{totalNew, toSend, sentToday, dailyLimit}`
- `feat(client)`: `deleteLead` en leadStore y leadService con optimistic update
- `feat(server/utils)`: crear `normalizePhone()` en `phone.js` — elimina todo excepto dígitos
- `feat(server)`: normalizar teléfono en Apify (Google Maps + LinkedIn), prospect create/update y migración SQL para datos existentes
- `feat(client)`: mostrar hora formateada y etiquetas de estado (enviado/entregado/leído/fallido) en ChatView
- `fix(server)`: extraer `result.data` de `prospectRepo.findAll()` en `campaign.worker.js` — arregla envío de campañas que no encolaba mensajes porque trataba objeto paginado como array
- `fix(client)`: agregar `await` a `handleSendMessages()` en `handleToggleStatus` de `CampaignDetailPage.jsx`
- `fix(server)`: validar sesión WhatsApp activa en `campaign.controller.sendMessages` antes de encolar (retorna 400)
- `fix(server)`: aumentar `attempts` de 1 a 3 con backoff exponencial en `addCampaignJob` (BullMQ)
- `perf(client)`: aislar estado del modal IA en `AIMessageModal.jsx` para eliminar re-renders de toda la página al escribir en template; memoizar `ChatView` con `React.memo`
- `perf(server)`: paginación en `GET /prospects` con `page`/`limit`, `range()` y `count: exact`, retorna `{data, total, page, limit, totalPages}`
- `feat(client)`: paginación en tabla de leads con botón "Cargar más" y contador `Mostrando X de Y leads`
- `fix(client)`: `getLeads().then(res => setLeads(res.data))` — extraer array del objeto paginado, arregla `leads.find is not a function`
- `feat(client)`: delay aleatorio en CampaignForm (delayMinMinutes/delayMaxMinutes en vez de segundos fijos); filtro de campaña en LeadFilters
- `feat(server)`: delay aleatorio entre min-max minutos en `campaign.worker.js` (evita patrón de spam)
- `fix(server)`: `safeJsonParse` robusto en `openai.client.js` para respuestas inválidas de IA (fallback con valores por defecto)
- `refactor(server)`: eliminar Cloud API por completo — workers corren en mismo proceso que Express; `message.worker.js` y `ai.worker.js` envían vía Baileys; eliminar `WhatsAppClient`, webhook routes, whatsapp routes, settings `whatsapp_phone_id`/`whatsapp_token`; agregar `getFirstActiveSessionId()` en `WhatsAppSessionService`
- `refactor(client)`: eliminar componente `WhatsAppConfig` (no usado)
- `feat(migrations)`: `20260725120200_drop_cloud_api_settings.sql`
- `feat(client)`: indicador de estado WhatsApp (`WhatsAppStatusIndicator`) en Sidebar; flag `ai_generated` al enviar mensajes desde modal IA
- `fix(server)`: validar sesión WhatsApp conectada antes de enviar mensaje individual (retorna 400 si no hay QR escaneado)
- `fix(client)`: mejorar filtrado de mensaje optimista en fallo de envío (evitar duplicados por content+direction)
- `chore(server)`: workers consolidados en `server/src/workers/index.js`, importados desde `app.js`
- `feat(server)`: configurar envío masivo de campañas — endpoint `POST /:id/send-messages`, worker `campaign.worker.js`, dailyLimit/delayBetweenMessages/delayBetweenSameLead en `message_config`; skip prospectos no-`new` en `message.worker.js`; auto-update de prospect status + notify admin en `ai.worker.js` según intent
- `feat(client)`: formulario `message_config` en CampaignForm; auto-scroll en ChatView; suscripción Realtime a UPDATE events en conversationStore; campo admin_phone en SettingsPage
- `fix(server)`: AI generation — max_tokens 300→1000 para modelo reasoning; retry con backoff (2 reintentos, jitter); guard null content; logging finish_reason/usage
- `fix(client)`: AI modal — reemplazar alert por Toast; selector de tono (professional/casual/formal); limpiar aiMessage al cerrar modal; manejar respuesta vacía de IA
- `feat(migrations)`: `20260725120000_add_campaign_message_config.sql`, `20260725120100_add_admin_phone_to_settings.sql`
- `perf(client)`: implementar Zustand stores (auth, leads, campaigns, conversation, UI/Toast) reemplazando React Context + useState local; code splitting con `React.lazy` en todas las páginas; debounce 300ms en LeadFilters; envío optimista de mensajes sin re-fetch
- `perf(server)`: autenticación JWT local vía `supabase.auth.getUser()`; `getStats()` solo descarga columnas `status,source`; `findById` usa `messages(count)` en vez de eager-load; eliminar doble query (findById+update) en writes; paralelizar `generateBulkMessages` con concurrencia=5; mover sendBulk a BullMQ workers; mover análisis IA a `ai-queue` worker; hacer conexiones Redis lazy con `lazyConnect: true`
- `feat(server)`: endpoint `POST /prospects` para crear lead manualmente; fuente `manual` en `SOURCE_LABELS`
- `fix(client)`: reemplazar `window.location.reload/href` por optimistic updates + toast + `useNavigate`; arreglar Toast (era object, ahora componente funcional)
- `chore`: instalar `zustand`; eliminar `recharts` (client) y `qrcode` (server) como dependencias muertas