# SPEC v1.0 — Calendario de Metas 2027 (Go-Live Hoy)


## Objetivo
App web bilingüe (ES / PT-BR) para planificar metas 2027 por áreas de vida y exportar un calendario vectorial listo para imprimir (Póster A3 + Pack 12 meses Carta/A4) tras compra única vía Hotmart.

## Stack obligatorio (no agregar extras fuera de alcance)
- la estructura de carpetas válida es la MVC de AGENTS.md
- Next.js (App Router) + TypeScript + Tailwind CSS
- PostgreSQL (Neon) + Prisma (`DATABASE_URL` pooled + `DIRECT_URL` directa; si `migrate` da lock timeout en dev, usar `db push`)
- Zod, Zustand (persistencia localStorage), date-fns (solo strings `YYYY-MM-DD`, nunca Date UTC para días del calendario)
- next-intl (`es` default Carta/lunes, `pt-BR` default A4/domingo)
- `@react-pdf/renderer` (SIEMPRE aislado con dynamic import `ssr: false`) + `qrcode` (SVG puro)

## PROHIBIDO en v1.0 (no implementar)
- NO integrar Gemini API ni `ai_usage_logs`
- NO integrar Resend, SMTP ni Magic Link
- NO integrar Turnstile, modo ahorro de tinta, mosaico A3 ni feriados por país
- NO usar `html2canvas` ni `jsPDF` (PDF 100% vectorial)
- NO usar emojis en el PDF (solo formas geométricas SVG: circle, triangle, diamond, square, star, hexagon)
- NO guardar PDFs en BD ni en Storage

## Esquema Prisma (exactamente 4 tablas en v1.0)
1. `users`: id (UUID), full_name, email (unique), locale ('es' | 'pt-BR'), created_at
2. `orders`: id (UUID), user_id (FK), provider ('hotmart'), transaction_code (unique), status ('approved' | 'refunded' | 'chargeback'), raw_payload (JSONB), created_at
3. `calendars`: id (UUID), user_id (FK nullable), draft_token (unique), display_name, locale, paper_size ('letter' | 'a4'), week_start ('monday' | 'sunday'), theme_config (JSONB), is_premium (boolean default false), created_at
4. `goals`: id (UUID), calendar_id (FK cascade), area, title, kind ('milestone' | 'habit' | 'phase'), start_date (Date nullable), end_date (Date nullable), rule_config (JSONB nullable), created_at

## Reglas geométricas e impresión 2027
- Conversión exacta `1 mm = 2.83465 pt` (Letter 215.9x279.4mm, A4 210x297mm, A3 297x420mm). Nunca escalar A4 para simular Letter.
- Margen seguro mínimo 12mm.
- Fuentes `.ttf` locales en `public/fonts` (documentar cuáles descargar si no existen) con soporte `á é í ó ú ñ ¿ ¡ ã õ ç â ê ô` y números tabulares.
- 2 paletas print-safe (evitar neones RGB). Cada área = 1 color + 1 forma SVG.
- Separar cálculo (`src/core/calendar-engine.ts`) de dibujo (`src/pdf/` y `src/components/`).
- Casos borde obligatorios de 2027: 1 ene 2027 = viernes; feb 2027 = 28 días (arranca lunes -> 4 filas exactas en Lun-Dom); mayo 2027 = arranca sábado -> 6 filas en Lun-Dom.
- Overflow por celda: máximo 2 etiquetas cortas + indicador `+N` hacia leyenda.

## Seguridad de pagos
- Checkout Hotmart abre en pestaña nueva pasando `draft_token` por parámetro configurables por env (`NEXT_PUBLIC_HOTMART_URL_ES`, `NEXT_PUBLIC_HOTMART_URL_PT`).
- `POST /api/webhooks/hotmart`: validar `hottok` con `crypto.timingSafeEqual`, transacción idempotente por `transaction_code` único, buscar/crear usuario por email del comprador, vincular `calendar` vía `draft_token` y setear `is_premium = true`.
- `POST /api/calendars` y `PATCH /api/calendars/[id]`: validar con Zod y exigir `draft_token` para editar; nunca sobrescribir un calendario ajeno aunque coincida el email.
- `/gracias`: polling del estado de `is_premium` + `BroadcastChannel` hacia la pestaña del editor para quitar marca de agua y habilitar descarga limpia.

## Plan por Fases (DETENERSE tras cada fase y reportar resultado)
- **Fase A:** Init repo + dependencias + `.env.example` + `prisma/schema.prisma` + `src/lib/prisma.ts` + `src/core/{paper-specs,palettes,schemas,calendar-engine}.ts` + script/tests validando feb 2027 (4 filas) y mayo 2027 (6 filas). Gate: `npx tsc --noEmit` sin errores.
- **Fase B:** `messages/{es,pt-BR}.json` + plantillas curadas ES/PT-BR + `src/pdf/{shapes,AnnualPoster,MonthlyPack,PrintGuidePage}.tsx` + visor aislado con `ssr: false`. Gate: `npm run build` en verde.
- **Fase C:** API routes + webhook Hotmart + `/crear` (3 pasos + preview) + `/c/[id]` + `/gracias`. Gate: `npm run build` en verde + comandos `curl` de prueba (compra aprobada + reenvío duplicado) y checklist manual de lo que falta conectar (Hotmart, Neon, Vercel, `.ttf`).