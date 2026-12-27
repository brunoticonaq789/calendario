# Reglas del proyecto — Calendario Metas 2027 (v1.0)

Lee @SPEC.md antes de planificar o editar código. No agregues funciones prohibidas en v1.0.

## Entorno Windows y codificación
- La ruta del proyecto tiene espacios: usa siempre comillas en comandos shell/PowerShell.
- Guarda todos los archivos `.ts`, `.tsx`, `.js`, `.json`, `.css`, `.md` y `.prisma` en **UTF-8 sin BOM**.
- No leas ni modifiques `.env` ni `.env.local`; trabaja únicamente con `.env.example`.

## Arquitectura MVC estricta sobre Next.js App Router
- `src/app/` es SOLO router delgado (delegación HTTP/SSR sin queries Prisma ni lógica de negocio).
- `src/models/` contiene acceso a datos con Prisma (repositorios por entidad) y `schemas/` (Zod).
- `src/controllers/` orquesta reglas de negocio, autorización (`draft_token`), `hottok` e idempotencia.
- `src/views/web/` contiene UI; `src/views/pdf/` contiene `@react-pdf/renderer` aislado con `next/dynamic(..., { ssr: false })`.
- `src/core/` contiene lógica pura (calendario 2027, medidas, paletas, plantillas) sin UI ni BD.

## Prisma 7 + Neon (invariantes)
- Instala SIEMPRE pinned a `@7`: `@prisma/client@7`, `@prisma/adapter-neon@7`, `dotenv` y dev `prisma@7` (NO usar `latest` que apunta a Prisma 8 prerelease).
- En `prisma/schema.prisma`: NO pongas `url` ni `directUrl` en `datasource db`. Usa `provider = "prisma-client"` con `output = "../src/generated/prisma"`.
- Configura `prisma.config.ts` en la raíz con `import "dotenv/config"` y `datasource.url` apuntando a `DIRECT_URL` (unpooled, con fallback seguro o variable documentada en `.env.example` para no romper `prisma generate` sin BD real).
- En `src/lib/prisma.ts`, instancia `PrismaClient` importado desde `@/generated/prisma/client` usando `PrismaNeon` (`@prisma/adapter-neon`) con `DATABASE_URL` (pooled) y singleton en `globalThis`.
- No uses SQLite como reemplazo de pruebas. En Fase A/B solo ejecuta `prisma generate` (sin conectarse a BD real). En Fase C usa Neon directo (`prisma db push` si `migrate` da lock timeout en dev).

## Reglas de dominio y verificación
- Fechas de calendario: strings `YYYY-MM-DD` puros (nunca `Date` en UTC para días).
- Medidas exactas en mm/pt (`1 mm = 2.83465 pt`). Sin emojis, `html2canvas` ni `jsPDF` en PDF.
- Bilingüe: `es` (default Carta/lunes) y `pt-BR` (default A4/domingo).
- Al cerrar cada fase: ejecuta `npx tsc --noEmit` (y `npm run build` en Fases B y C), corrige errores, reporta y **detente**.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
