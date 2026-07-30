# ProspectAI — AGENTS.md

## Architecture

- **Server**: Express + ESM (`"type": "module"`), entry `server/src/app.js`, port 3001
- **Client**: React 19 + Vite + Tailwind v4, entry `client/src/main.jsx`, dev port 5173, proxies `/api` → localhost:3001
- **Database**: Supabase local (CLI), project `prospectai`, port 54421
- **WhatsApp**: Baileys (self-hosted) — única integración. Cloud API eliminado completamente.

## diseño
- utiliza siempre para los icono la libreria lucide-react, para los iconos de los botones y demas elementos de la aplicacion, no se deben usar iconos de otras librerias, solo lucide-react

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

- `style(client)`: rediseño visual completo — paleta `indigo`→`violet`, `gray`→`slate`; sidebar oscuro (slate-900) con logo gradient, avatar inicial, nav items mejorados; auth layout con fondo dark gradient + glass card + logo marca; tipografía Inter desde Google Fonts
- `style(client)`: componentes refinados — botones con `active:scale-[0.97]` y shadow; modal con `backdrop-blur-sm` y animación fade-in; `StatusBadge` con dot indicator y colores semánticos (slate/blue/amber/emerald/rose); `Toasts` con iconos SVG por tipo; `LoadingSpinner` con `border-t-violet-600`
- `style(client)`: Dashboard — `StatsCards` con iconos SVG + gradientes por tarjeta + hover shadow; `RecentCampaigns` con contador total y hover transition
- `style(client)`: Leads — `LeadTable` con empty state ilustrado (icono), header tracking-wider, paginación bg-slate-50; `LeadFilters` con icono search dentro del input; `LeadKanban` con score bar progreso, column headers con dot + contador pill, hover shadow/border
- `style(client)`: Chat — `ChatView` burbujas outbound con gradient `from-violet-600 to-violet-700`, empty state con icono, input rounded-xl, header con dot verde; `ConversationPage` prospect list con active border, empty state con icono
- `style(client)`: Campaigns — `CampaignForm` secciones agrupadas en cards con bullet violet + rounded-xl inputs; `CampaignDetail` cards con bullets violet, template con bg-slate-50; `CampaignList` empty state ilustrado, lead count pill
- `style(client)`: LeadDetail — tags como pills con bg-slate-100; burbujas gradient en conversación reciente; icono empty state
- `style(client)`: Settings/ConfigForms/WhatsApp — inputs rounded-xl, bullets violet en headers, botones consistentes
- `feat(server+client)`: importar campaña desde JSON — `POST /api/campaigns/import` en `campaign.controller.importJson`; `ImportService.importFromGoogleMaps()` en `import.service.js`; `ImportCampaignModal` con validación de archivo, previsualización y carga; `campaignStore.importFromJson`; `SOURCE_LABELS.apify_import`
- `feat(client)`: SettingsPage reemplaza `alert()` por `addToast` de zustand
- `feat(client)`: CampaignEditPage agrega botón "← Volver"
- `chore(server)`: aumentar límite `express.json({ limit: '10mb' })` para importaciones
- `chore(client)`: eliminar `App.css` (código muerto), renombrar `TAKS.md` → `TASKS.md`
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
- `feat(server)`: agregar `getStatsByCampaign`/`getStatsByCampaigns` en `prospect.repository.js` para stats de prospects por campaña; `findAll` y `findById` en `campaign.controller.js` adjuntan `prospectStats` ({total, byStatus}) a cada campaña
- `feat(client)`: crear `CampaignStatsCards` (6 cards: Total/Nuevos/Contactados/Respondieron/Calificados/Perdidos) con gradientes + iconos
- `feat(client)`: `CampaignListPage` muestra stats agregados de todas las campañas; `CampaignList` usa `prospectStats.total` real (reemplaza `_count?.prospects` roto)
- `feat(client)`: `CampaignDetailPage` agrega `CampaignStatsCards` + tabs Información/Leads con `LeadTable` filtrada por `campaign_id`; botón eliminar todos los leads con modal confirmación
- `refactor(client)`: eliminar ruta `/leads` y `LeadsPage` de App.jsx; eliminar item Leads del Sidebar; mantener `/leads/:id` (LeadDetailPage) para detalle individual
- `fix(client)`: navegación LeadDetailPage — "← Volver" redirige a `/campaigns/:id` con tab Leads activo via `location.state`; delete redirige a `/campaigns`
- `feat(client)`: columna "Sitio Web" en LeadTable con link "Link" que abre en nueva pestaña
- `fix(server)`: corregir métodos stats fuera de clase en `prospect.repository.js` (estaban después del cierre de clase)
- `refactor(client)`: reemplazar todos los iconos inline SVG/emoji/unicode por componentes `lucide-react` en 19 archivos — Sidebar, Toasts, Modal, LocationAutocomplete, StatsCards, CampaignStatsCards, LeadTable, LeadFilters, ChatView, LeadDetailPage, ConversationPage, CampaignForm, CampaignList, ImportCampaignModal, CampaignDetailPage, CampaignEditPage, QRCodeDisplay, WhatsAppConnectionPanel, LeadsPage
- `feat(server+client)`: eliminar leads al borrar campaña — `campaign.service.js` ahora llama a `prospectRepo.deleteByCampaign()` antes de borrar; modal de confirmación actualizado informa que los leads se eliminarán
- `feat(server+client)`: mensajes de campaña usan `business_name` en vez de `name` personal — `renderTemplate()` cambia `{{name}}` → `business_name` con fallback a `name`; IA `generateMessage()` omite "Nombre" y prioriza "Negocio"; IA `generateTemplate()` solo sugiere `{{business_name}}`; placeholders UI actualizados en CampaignForm, ImportCampaignModal y AIMessageModal
- `feat(server+client)`: nombre de campaña visible en sección de mensajes — `ProspectRepository.findAll()` incluye join `campaigns(name)` vía Supabase; sidebar de ConversationPage muestra badge violeta por lead con nombre de campaña; ChatView header muestra campaña como subtítulo debajo del nombre del prospecto
- `fix(client)`: error al editar campaña con `search_config` vacío en BD — `CampaignForm.jsx` ahora mergea defaults profundos con `initial` para evitar `Cannot read properties of undefined (reading 'map')` en `searchStrings`
- `feat(client)`: editar lead desde LeadDetailPage — nuevo componente `EditLeadModal` con formulario para nombre, teléfono, email, negocio, dirección, web, score y tags (pills); botón "Editar" con icono Pencil en acciones; usa `leadStore.updateLead` con optimistic update
- `fix(client)`: `leadStore.updateLead` retorna el lead actualizado para que EditLeadModal pueda refrescar el estado local sin que la página muestre "Lead no encontrado"
- `feat(client)`: botón "Agregar lead" en tab Leads de CampaignDetailPage — `AddLeadModal` acepta `defaultCampaignId` y oculta selector de campaña; omite fetch de campañas cuando `defaultCampaignId` está presente (evita loop de requests)
- `style(client)`: eliminar columna Score de LeadTable — no se usa el campo score en el flujo actual
- `feat(client)`: adicionar iconos lucide-react a todos los botones (22 componentes) — LoginForm, RegisterForm, CampaignForm, CampaignList, ImportCampaignModal, CampaignDetailPage, CampaignEditPage, AddLeadModal, EditLeadModal, LeadTable, LeadDetailPage, LeadsPage, AIMessageModal, ChatView, SettingsPage, WhatsAppConnectionPanel, WhatsAppStatusIndicator; `gap-1.5` en `Button` base para separación icono-texto
- `style(client)`: contenedor consistente al ancho del navegador — `max-w-7xl mx-auto` en MainLayout; eliminar `max-w-*` dispares de CampaignDetailPage, LeadDetailPage, SettingsPage, WhatsAppConnectionPage
- `feat(client)`: mostrar nombre del negocio en lugar del nombre personal en sección de mensajes — sidebar de ConversationPage muestra `business_name`, ChatView header recibe `business_name` como `prospectName`
- `style(client)`: botones de modales a la derecha — `ImportCampaignModal` y `AddLeadModal` ahora con `justify-end` y orden Cancelar→Acción
- `feat(server+client)`: separar paginación de mensajes de leads — nuevo endpoint `GET /api/messages/leads` retorna prospects con mensajes sin paginación; `message.repository.getProspectsWithMessages()` query distinct prospect_ids desde messages; `ConversationPage` usa `getLeadsWithMessages()` en vez de `getLeads()` paginado
- `docs(project)`: crear skill de diseño en `.opencode/skills/frontend-design/SKILL.md` con todas las convenciones visuales del proyecto
- `fix(server)`: reconexión WhatsApp resiliente — `.catch()` → `try/catch` en Supabase delete (no era función en PostgrestFilterBuilder); reorden handler loggedOut (limpia Map antes de DB); validación conexión muerta en `connect()` (skip si `connected=false`); detección error 405 (registration failure) sin auto-reconnect + limpieza de sesión; flag `everOpened` para limpiar DB solo si nunca hubo conexión exitosa; `Browsers.ubuntu()` en lugar de browser string fijo
- `chore(server)`: actualizar `@whiskeysockets/baileys` de `rc13` a `rc14`
- `feat(server+client)`: endpoint `POST /api/whatsapp/session/reset` — `resetByUser()` en service elimina Maps + mata socket + borra DB row; botón "Restablecer" con modal confirmación en WhatsAppConnectionPanel (icono `RefreshCw`); función `reset()` en hook y service del cliente
- `feat(server)`: nuevo prompt IA para mensajes de campaña — estructura 4 pasos (saludo Bykor → mención POS ventas/inventario/reportes → invitación web → CTA) en `generateMessage` y `generateTemplate` de `openai.client.js`; incluye enlace `https://bykor.co` y saltos de línea entre párrafos; `max_tokens` 1000→5000 para modelo deepseek-v4-flash
- `feat(server+client)`: imágenes en mensajes de campaña — campo `images JSONB` en campañas; `StorageService` con Supabase Storage bucket `campaign-images`; endpoints `POST /:id/upload-image` y `DELETE /:id/images/:index` con multer; `sendMessage()` en Baileys soporta array de buffers (1 imagen=caption, 2+=imágenes+texto); `CampaignForm` con galería de thumbnails, upload y delete por imagen; migraciones `20260730120000_add_campaign_images.sql` y `20260730120100_create_storage_bucket_campaign_images.sql` (bucket público + RLS)
- `feat(server+client)`: enviar imágenes en mensajes individuales — endpoint genérico `POST /api/upload` con multer; `sendMessage()` en service acepta images[] y descarga buffers; `MessageController` pasa images del body; campo `images JSONB` en messages; `ChatView` con botón Paperclip + menú adjuntar (Imagen), previews, envío y render de imágenes en burbujas; lightbox `ImageViewer` clicable; manejo de `imageMessage` entrante vía `downloadContentFromMessage` con re-subida a Supabase
- `feat(server+client)`: eliminar mensajes con imágenes en el chat — endpoint `DELETE /api/messages/:id` que elimina imágenes de Storage y la fila en BD; `conversationStore.deleteMessage` con optimistic removal y listener Realtime DELETE; menú hover `MoreVertical` → `Trash2` en cada burbuja
- `feat(client)`: campo de búsqueda + píldoras de filtro por campaña en sidebar de mensajes — `ConversationPage.jsx` con `useMemo` para filtrar leads por texto y campaña; input con icono `Search`/`X`; pills "Todas" + campañas únicas
- `style(client)`: chat ocupa ancho completo del navegador — `MainLayout.jsx` detecta ruta `/messages` con `useLocation`, aplica `p-0 max-w-full`; `ChatView.jsx` sin `rounded-xl shadow-sm border`
- `fix(client)`: menú tres puntos en burbujas del chat — visibilidad condicional (no depende solo de `group-hover` cuando el menú está abierto); color del botón según dirección del mensaje (`text-slate-400` para inbound); `e.stopPropagation()` evita cierre inmediato por listener document
- `style(client)`: formulario de campaña ocupa ancho completo del navegador — eliminar `max-w-2xl` en `CampaignForm.jsx` para que herede el `max-w-7xl mx-auto` de MainLayout, consistente con listado y detalle de campañas
- `fix(client)`: navegación cancelar en edición de campaña redirige a la página de la campaña — `CampaignForm.jsx` cambia `navigate('/campaigns')` por `navigate(initial?.id ? \`/campaigns/\${initial.id}\` : '/campaigns')`
- `feat(client)`: botón "← Volver" en `CampaignCreatePage.jsx` que navega a `/campaigns` — mismo patrón que `CampaignEditPage` con icono `ArrowLeft`
- `feat(server)`: validar teléfono/web y duplicados en cargue masivo de leads — nuevo método `findExistingPhonesInCampaign()` en `prospect.repository.js`; filtro de items sin teléfono ni web en `import.service.js`, `scraping.service.js` y `scraping.worker.js`; deduplicación por teléfono dentro de la misma campaña; reporte `skipped.noContact` y `skipped.duplicates` en respuesta