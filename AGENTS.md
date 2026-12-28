# Instrucciones para agentes de código

Este archivo es la fuente de verdad para Muse (IA de Meta) y para cualquier otro agente que trabaje en `anothersigma0x/ai-chat-organizer`. Léelo entero antes de editar código. Los identificadores de código, rutas y comandos van en inglés, tal como existen en el repositorio.

Si una instrucción de este archivo choca con un comentario del código, prevalece este archivo y el GitHub Issue oficial (`#1`–`#7`).

## Contexto del proyecto

**AI Chat Organizer** es una extensión de Chrome (Manifest V3) construida con **WXT** y **TypeScript** estricto. Es **100% local-first**: las conversaciones se guardan en `IndexedDB` dentro del perfil de Chrome. No hay backend, cuentas de usuario ni telemetría.

Organiza y exporta conversaciones de:

- ChatGPT: `https://chatgpt.com/*`
- Claude: `https://claude.ai/*`

El esqueleto ya está en `main`. Luis (desarrollo) completa los tickets **T-01 a T-07** (GitHub Issues `#1` a `#7`). El Issue `#8` (T-08, landing y ficha de tienda) queda fuera del alcance de desarrollo de la extensión salvo que se pida de forma explícita.

Requisitos de entorno: Node.js 22+, npm 10+, Google Chrome o Chromium con Side Panel.

## Estructura exacta de carpetas y responsabilidades

Árbol real del repositorio (no inventes carpetas paralelas):

```
.
├── .github/workflows/ci.yml
├── .gitignore
├── AGENTS.md
├── MUSE.md
├── README.md
├── entrypoints/
│   ├── background.ts
│   ├── content/
│   │   └── index.ts
│   └── sidepanel/
│       ├── index.html
│       ├── main.ts
│       └── style.css
├── lib/
│   ├── types.ts
│   ├── ids.ts
│   ├── messages.ts
│   ├── search.ts
│   ├── download.ts
│   ├── db/
│   │   ├── index.ts
│   │   ├── schema.ts
│   │   └── backup.ts
│   ├── adapters/
│   │   ├── index.ts
│   │   ├── types.ts
│   │   ├── chatgpt.ts
│   │   └── claude.ts
│   └── exporters/
│       ├── index.ts
│       ├── json.ts
│       ├── markdown.ts
│       └── print.ts
├── public/
│   ├── icon-16.png
│   ├── icon-32.png
│   ├── icon-48.png
│   └── icon-128.png
├── tests/
│   ├── adapters.test.ts
│   ├── backup.test.ts
│   ├── db.test.ts
│   ├── exporters.test.ts
│   ├── helpers.ts
│   ├── search.test.ts
│   └── setup.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── vitest.config.ts
├── web-ext.config.ts
└── wxt.config.ts
```

WXT genera `.wxt/` y el build escribe `.output/`. Esas carpetas están en `.gitignore` y no se commitean.

### Dónde vive cada responsabilidad

| Ruta | Responsabilidad |
| --- | --- |
| `wxt.config.ts` | Manifest V3, permisos y hosts. Único sitio para declarar permisos. |
| `entrypoints/background.ts` | Service worker: abre el side panel y enruta `ExtensionMessage`. Orquesta; no extrae DOM ni pinta UI. |
| `entrypoints/content/index.ts` | Content script en ChatGPT y Claude. Recibe `EXTRACT_CONVERSATION` y delega en `lib/adapters/`. |
| `entrypoints/sidepanel/` | UI del panel: HTML, eventos y estilos. Llama al background por mensajes. No abre IndexedDB ni parsea el DOM de ChatGPT/Claude. |
| `lib/types.ts` | Contratos: `Conversation`, `Message`, `Folder`, `Tag`, `Platform`, backup. |
| `lib/messages.ts` | Tipos de mensajes entre panel, background y content script. |
| `lib/ids.ts` | IDs, clave `plataforma + id` y timestamps ISO. |
| `lib/db/` | Única capa de persistencia: esquema, CRUD y backup/restore JSON. |
| `lib/adapters/` | Un adaptador por plataforma. Contrato en `types.ts`; registro en `index.ts`. |
| `lib/exporters/` | Markdown (Obsidian), JSON e impresión/PDF. Funciones puras. |
| `lib/search.ts` | Búsqueda y filtros locales sobre la biblioteca ya cargada. |
| `lib/download.ts` | Descarga de archivos y apertura de la vista de impresión. |
| `tests/` | Vitest. `tests/setup.ts` carga `fake-indexeddb`. |
| `.github/workflows/ci.yml` | CI: `npm ci`, `npm run typecheck`, `npm test`, `npm run build`. |

### Reglas de colocación de código nuevo

- No vuelques lógica de negocio, IndexedDB, parsing de DOM ni exportadores dentro de `entrypoints/sidepanel/main.ts` ni de `index.html`. El panel solo presenta estado y dispara mensajes.
- Mantén cada plataforma aislada: ChatGPT en `lib/adapters/chatgpt.ts`, Claude en `lib/adapters/claude.ts`. Un cambio en Claude no debe tocar el adaptador de ChatGPT. El contrato `ConversationAdapter` se conserva.
- Toda lectura o escritura de conversaciones, carpetas, etiquetas y backups pasa por `lib/db/`. Ni el panel ni los adaptadores abren IndexedDB por su cuenta.
- Los importadores de la exportación oficial de cada plataforma viven junto a su adaptador (o en un módulo hermano bajo `lib/adapters/`), nunca mezclados en la UI.
- Si añades un tipo de mensaje, actualiza `lib/messages.ts` y el `switch` de `entrypoints/background.ts`.
- TypeScript estricto: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`.
- Tests nuevos o actualizados van en `tests/**/*.test.ts`.

### Flujo de guardado actual

1. El panel envía `SAVE_CURRENT_CHAT` al background.
2. El background localiza la pestaña activa y envía `EXTRACT_CONVERSATION` al content script.
3. El adaptador (`lib/adapters/chatgpt.ts` o `lib/adapters/claude.ts`) lee el DOM y devuelve la conversación.
4. El background persiste el resultado con `saveExtractedConversation` en `lib/db/`, conservando carpeta y etiquetas si el chat ya existía.

La clave de una conversación es `plataforma + id` (`chatgpt:…` / `claude:…`), vía `conversationKey` en `lib/ids.ts`.

## Seguridad, privacidad y Manifest V3

Estas reglas son obligatorias. Un ticket no las relaja.

### Permisos de mínimo privilegio

Permisos actuales en `wxt.config.ts`:

- `permissions`: `storage`, `sidePanel`
- `host_permissions`: `https://chatgpt.com/*`, `https://claude.ai/*`
- Content script `matches`: los mismos dos hosts

Prohibido añadir:

- `<all_urls>`
- `tabs`
- `cookies`
- `webRequest`, `debugger`, `history` u otros permisos amplios
- hosts distintos de ChatGPT y Claude, salvo la excepción de T-07 descrita abajo
- telemetría, analytics, crash reporters o SDKs de terceros

`browser.tabs.query` y `browser.tabs.sendMessage` ya funcionan con los `host_permissions` actuales. No hace falta el permiso `tabs`.

### Datos locales

- El almacenamiento de conversaciones es 100% local en IndexedDB (`lib/db/`, base `ai-chat-organizer`).
- Nunca envíes conversaciones, títulos, mensajes, backups ni metadatos de biblioteca a un servidor externo.
- `chrome.storage` / el permiso `storage` solo vale para preferencias locales de la extensión (por ejemplo el tema). No lo uses como almacén de chats.

### Captura e importación

- Extrae una conversación solo cuando el usuario lo pide (hoy: **Guardar chat actual**) o cuando importa un archivo de exportación oficial.
- No scrapees en segundo plano, no recorras el historial de chats y no automatices clics masivos.
- No eludas el inicio de sesión de ChatGPT o Claude, no reutilices cookies y no llames APIs privadas de esas plataformas.
- Si el DOM cambió, actualiza selectores del adaptador; no inventes un atajo de red.

### Única llamada de red externa permitida en el MVP v1

La única llamada de red externa permitida es la activación y validación de licencia con **Lemon Squeezy** (ticket **T-07**, Issue `#7`).

- Hasta T-07 no añadas `fetch` ni hosts nuevos.
- En T-07, limita esa llamada a activar/validar la clave. No envíes conversaciones ni identificadores de biblioteca.
- Si Lemon Squeezy exige un host permission, añade solo el host mínimo de esa API, documentado en el PR. Sigue prohibido `<all_urls>`.
- Nunca commitees la clave de API, el store id secreto ni licencias reales.

## Diseño visual obligatorio

Aplica a la UI del Side Panel (`entrypoints/sidepanel/`) y a cualquier vista nueva (impresión, licencia, ajustes).

Estilo: limpio, contenido, editorial, **light-first**.

| Token | Valor | Uso |
| --- | --- | --- |
| Superficie de página | `#FAFAF9` | Fondo del panel |
| Superficie elevada | `#FFFFFF` | Tarjetas, toolbar, detalle |
| Tinta primaria | `#18181B` | Títulos y texto principal |
| Tinta secundaria | `#52525B` | Metadatos, ayudas, recuentos |
| Borde | `#E4E4E7` | Hairline de 1px |
| Acento | `#14532D` | Único acento: botones primarios, foco, estados activos |
| Oscuro (opcional) | `#111113` / `#18181B` | Modo grafito sobrio, si se implementa un selector de tema |

Reglas:

- El tema por defecto es claro. Si el sistema o Chrome están en oscuro, el panel no debe quedar negro por accidente: o se fuerza el tema claro, o hay un selector explícito Claro / Oscuro que persiste en `storage`.
- Bordes de 1px `#E4E4E7`. Radios contenidos. Tipografía de sistema, legible, sin display fonts de moda.
- Iconos: SVG monocromos de trazo fino (1.5px). Sin icon fonts decorativos.
- Contraste suficiente entre tinta y superficie, también en modo oscuro.

**Prohibido:**

- Estilos “AI slop” / “vibecoder”
- Degradados neón
- Glows difuminados
- Morados o cianes chillones
- Glassmorphism barato
- Emojis decorativos en botones o cabeceras

El CSS actual (`entrypoints/sidepanel/style.css`) todavía usa una paleta crema (`#f6f1e8`, `#1f4d3a`). Cualquier cambio de UI debe acercarla a los tokens de esta sección, no inventar una tercera paleta.

## Flujo de trabajo por tickets (T-01 a T-07)

Fuente de verdad: los GitHub Issues. Un ticket = una rama = un PR pequeño contra `main`.

| Ticket | Issue | Título | Dónde trabajar |
| --- | --- | --- | --- |
| T-01 | `#1` | Skeleton WXT + Manifest V3 + panel lateral base | `wxt.config.ts`, `entrypoints/` |
| T-02 | `#2` | Modelo de datos IndexedDB + Backup y Restore en JSON | `lib/db/`, `lib/types.ts` |
| T-03 | `#3` | Búsqueda local instantánea + Carpetas y Etiquetas | `lib/search.ts`, `lib/db/`, `entrypoints/sidepanel/` |
| T-04 | `#4` | Adaptador ChatGPT + importador de exportación oficial | `lib/adapters/chatgpt.ts` |
| T-05 | `#5` | Adaptador Claude + importador de exportación oficial | `lib/adapters/claude.ts` |
| T-06 | `#6` | Exportadores Markdown (Obsidian), JSON y PDF | `lib/exporters/` |
| T-07 | `#7` | Licencia Pro (Lemon Squeezy) + límites Free/Pro + build tienda | licencia local, límites, `npm run zip` |

Nombres de rama: `feat/t-01-...`, `feat/t-02-...`, y así hasta `feat/t-07-...`. Ejemplo: `feat/t-04-chatgpt-adapter`.

Antes de abrir cualquier PR, ejecuta y deja en verde:

```bash
npm run typecheck
npm test
npm run build
```

Scripts reales de `package.json` (no inventes otros):

| Script | Comando real | Qué hace |
| --- | --- | --- |
| `npm run dev` | `wxt` | Desarrollo con recarga |
| `npm run build` | `wxt build` | Build MV3 en `.output/chrome-mv3` |
| `npm run zip` | `wxt zip` | Empaqueta para distribución / tienda |
| `npm run typecheck` | `wxt prepare && tsc --noEmit` | Tipos |
| `npm test` | `vitest run` | Tests unitarios |
| `npm run test:watch` | `vitest` | Tests en watch |
| `postinstall` | `wxt prepare` | Genera tipos de WXT |

CI (`.github/workflows/ci.yml`) corre exactamente `npm ci`, `npm run typecheck`, `npm test` y `npm run build` en Node 22.

Nunca commitees:

- secretos, API keys, `.env`, `.pem`
- `node_modules/`, `.output/`, `.wxt/`, `dist/`, `*.zip`, `*.crx`, `coverage/`

El PR describe el ticket, los archivos tocados y el resultado de los tres checks. No mezcles dos tickets en el mismo PR.

## Qué no hacer

- No reescribas el esqueleto ni cambies WXT por otro bundler.
- No introduzcas React, Vue u otro framework de UI salvo que un ticket lo pida.
- No añadas un backend, una base remota ni un proxy.
- No copies conversaciones de prueba reales de un usuario al repositorio.
- No ejecutes `muse init --force`: sobrescribiría este `AGENTS.md`.
