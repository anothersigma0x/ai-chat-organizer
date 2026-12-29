# AI Chat Organizer

Extensión de Chrome (Manifest V3) **100% local** para organizar y exportar conversaciones de ChatGPT y Claude. No hay backend, cuentas ni telemetría: los datos viven en IndexedDB dentro del navegador.

Este repositorio contiene el esqueleto inicial (WXT + TypeScript estricto) para que Luis pueda abordar los tickets **T-01 a T-07**.

Las reglas para agentes de código (Muse, Cursor y otros) están en [`AGENTS.md`](./AGENTS.md).

## Requisitos

- Node.js 22 o superior
- npm 10 o superior
- Google Chrome (o Chromium) con soporte de Side Panel

## Puesta en marcha

```bash
npm install
npm run dev
```

`npm run dev` arranca WXT, genera el manifest y abre Chrome con la extensión cargada. El panel lateral se abre al pulsar el icono de la extensión.

### Cargar la extensión unpacked (sin `wxt` en marcha)

1. Compila el proyecto:

   ```bash
   npm run build
   ```

2. Abre `chrome://extensions`.
3. Activa **Modo de desarrollador**.
4. Pulsa **Cargar descomprimida**.
5. Selecciona la carpeta `.output/chrome-mv3`.

Después abre [ChatGPT](https://chatgpt.com) o [Claude](https://claude.ai), entra en una conversación y usa **Guardar chat actual** en el panel lateral.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Desarrollo con recarga de WXT |
| `npm run build` | Build de producción MV3 en `.output/chrome-mv3` |
| `npm run typecheck` | `wxt prepare` + `tsc --noEmit` |
| `npm test` | Tests unitarios con Vitest |
| `npm run zip` | Empaqueta la extensión para distribución |

## Arquitectura

```
entrypoints/
  background.ts          Service worker: abre el side panel y enruta mensajes
  content/               Content script en chatgpt.com y claude.ai
  sidepanel/             UI del panel: carpetas, etiquetas, búsqueda, backup
lib/
  types.ts               Conversation, Message, Folder, Tag, Platform
  db/                    IndexedDB + backup/restore JSON con deduplicación
  adapters/              Extractores iniciales de ChatGPT y Claude
  exporters/             Markdown (Obsidian), JSON y vista de impresión/PDF
tests/                   Vitest para DB, backup, exportadores y adaptadores
```

Flujo de guardado:

1. El panel lateral pide `SAVE_CURRENT_CHAT` al background.
2. El background localiza la pestaña activa y pide `EXTRACT_CONVERSATION` al content script.
3. El adaptador (`lib/adapters/chatgpt.ts` o `claude.ts`) lee el DOM y devuelve la conversación.
4. El background persiste el resultado en IndexedDB, conservando carpeta y etiquetas si el chat ya existía.

Todo el intercambio ocurre dentro de la extensión. No se solicitan permisos de red adicionales.

## Permisos (mínimo privilegio)

| Permiso | Motivo |
| --- | --- |
| `storage` | Preferencias locales de la extensión |
| `sidePanel` | Panel lateral de Chrome |
| `https://chatgpt.com/*` | Content script y lectura de la pestaña de ChatGPT |
| `https://claude.ai/*` | Content script y lectura de la pestaña de Claude |

No se piden `tabs`, `<all_urls>` ni permisos de cookies.

## Datos y backup

- Cada conversación se identifica por `plataforma + id` (`chatgpt:…` / `claude:…`).
- El backup es un JSON con `version: 1`, conversaciones, carpetas y etiquetas.
- Al restaurar:
  - carpetas y etiquetas existentes (mismo `id`) se omiten;
  - conversaciones duplicadas se fusionan quedándose con la más reciente (`updatedAt`);
  - si el archivo trae el mismo chat dos veces, también se deduplica.

## Exportación

- **Markdown** (`lib/exporters/markdown.ts`): frontmatter YAML listo para Obsidian (`title`, `platform`, `source`, `tags`, `folder`, fechas).
- **JSON** (`lib/exporters/json.ts`): conversación completa.
- **Impresión / PDF** (`lib/exporters/print.ts`): HTML limpio con estilos `@media print`. En Chrome: Imprimir → Guardar como PDF.

## Trabajar con Muse (IA de Meta)

Luis puede implementar los tickets con **Muse Code** (la IA de programación de Meta) usando las mismas reglas, carpetas y criterios de privacidad que el resto del equipo.

El repositorio es [`anothersigma0x/ai-chat-organizer`](https://github.com/anothersigma0x/ai-chat-organizer) (privado, rama `main`). Los Issues están en [`/issues`](https://github.com/anothersigma0x/ai-chat-organizer/issues).

1. Lee [`AGENTS.md`](./AGENTS.md): repo exacto, cómo entrar, Plan de 5 puntos obligatorio, estructura, Manifest V3, diseño visual y flujo por tickets.
2. Sigue [`MUSE.md`](./MUSE.md): clone, `npm ci`, workspace trusted, flujo de principio a fin y prompt listo para pegar.
3. Antes de escribir código, Muse (o cualquier agente) debe presentar el **Plan de 5 puntos** — Contexto, Cambios a hacer, Entornos a tocar, Criterios de aceptación y Plan de rollback — y esperar la aprobación de William y de Luis.
4. El PR contra `main` se rellena con [`.github/pull_request_template.md`](./.github/pull_request_template.md), solicita review a `@anothersigma0x` y `@DrakzuGM`, y no se mergea sin la autorización de William y de Luis (modelo A: Approve formal del no-autor + autorización registrada del otro; detalle en [`AGENTS.md`](./AGENTS.md)). Muse, desarrollador principal, nunca hace push directo a `main` ni mergea.

No ejecutes `muse init --force`: sobrescribiría `AGENTS.md`.

## Tickets siguientes (T-01 … T-07)

El esqueleto ya deja contratos y pruebas. Los extractores son deliberadamente iniciales: ChatGPT y Claude cambian el DOM a menudo. La fuente de verdad de cada ticket es su GitHub Issue.

| Ticket | Issue | Dónde trabajar | Objetivo |
| --- | --- | --- | --- |
| T-01 | `#1` | `wxt.config.ts`, `entrypoints/` | Skeleton WXT + Manifest V3 + panel lateral base |
| T-02 | `#2` | `lib/db/`, `lib/types.ts` | Modelo IndexedDB + backup y restore JSON |
| T-03 | `#3` | `lib/search.ts`, `lib/db/`, panel | Búsqueda local + carpetas y etiquetas |
| T-04 | `#4` | `lib/adapters/chatgpt.ts` | Adaptador ChatGPT + importador oficial |
| T-05 | `#5` | `lib/adapters/claude.ts` | Adaptador Claude + importador oficial |
| T-06 | `#6` | `lib/exporters/` | Markdown (Obsidian), JSON y PDF |
| T-07 | `#7` | licencia + `npm run zip` | Lemon Squeezy, límites Free/Pro y build de tienda |

## Privacidad

La extensión solo se ejecuta en `chatgpt.com` y `claude.ai`. Las conversaciones guardadas no salen del perfil de Chrome salvo que exportes un archivo Markdown, JSON o un backup a disco.
