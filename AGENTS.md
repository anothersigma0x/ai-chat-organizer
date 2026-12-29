# Instrucciones para agentes de código

Este archivo es la fuente de verdad para Muse (IA de Meta) y para cualquier otro agente que trabaje en `anothersigma0x/ai-chat-organizer`. Léelo entero antes de editar código. Los identificadores de código, rutas y comandos van en inglés, tal como existen en el repositorio.

Si una instrucción de este archivo choca con un comentario del código, prevalece este archivo y el GitHub Issue oficial (`#1`–`#7`).

## Repositorio exacto y cómo entrar

Trabaja **solo** en este repositorio:

| Dato | Valor |
| --- | --- |
| Repositorio | `https://github.com/anothersigma0x/ai-chat-organizer` |
| Visibilidad | Privado |
| Rama principal | `main` |
| Issues | `https://github.com/anothersigma0x/ai-chat-organizer/issues` |
| Clone HTTPS | `https://github.com/anothersigma0x/ai-chat-organizer.git` |
| Clone SSH | `git@github.com:anothersigma0x/ai-chat-organizer.git` |

No clones otro repo, no inventes un fork público y no trabajes sobre una copia sin `.git`.

### Requisitos

- Node.js LTS (22 o superior) y npm 10+
- Git
- Google Chrome o Chromium con Side Panel
- Acceso de colaborador en GitHub, concedido por `@anothersigma0x`. Sin ese acceso el clone del repo privado falla.

### Comandos exactos de entrada

```bash
git clone https://github.com/anothersigma0x/ai-chat-organizer.git
# o, si usas SSH:
# git clone git@github.com:anothersigma0x/ai-chat-organizer.git

cd ai-chat-organizer
npm ci
git status
npm test
```

Después:

1. Abre la carpeta `ai-chat-organizer` en Muse Code (la raíz, donde están `AGENTS.md`, `package.json` y `.git`).
2. Marca el workspace como **trusted**. Muse Code no carga este `AGENTS.md` hasta que confías en el checkout.
3. No ejecutes `muse init` ni `muse init --force`: `--force` sobrescribiría este archivo.

Comprueba que Muse cargó las reglas preguntando: `¿Qué instrucciones de proyecto has leído?` Debe citar `AGENTS.md`.

La guía de sesión para Luis está en [`MUSE.md`](./MUSE.md). La plantilla de PR está en [`.github/pull_request_template.md`](./.github/pull_request_template.md).

## Regla fija: Plan de 5 puntos (obligatorio)

Antes de escribir o modificar **cualquier** código de un ticket o de un cambio, Muse (y cualquier desarrollador o agente) **debe** presentar un plan estructurado con estas **cinco secciones exactas** y **esperar la aprobación de William y de Luis** antes de editar:

1. **Contexto:** descripción clara de qué se quiere hacer, qué problema resuelve y a qué Issue/ticket corresponde.
2. **Cambios a hacer:** lista concreta de archivos a crear, modificar o eliminar y resumen técnico de cada cambio.
3. **Entornos a tocar:** qué entornos o superficies se ven afectados. Ejemplos: desarrollo local `wxt dev`, build Manifest V3 / Chrome Unpacked, almacenamiento local `IndexedDB` y posibles migraciones de esquema, CI GitHub Actions, Cloudflare Pages (landing/privacidad) si aplica, o Chrome Web Store.
4. **Criterios de aceptación:** lista verificable de condiciones que deben cumplirse: checks automáticos `npm run typecheck`, `npm test`, `npm run build` y pruebas manuales concretas en Chrome / ChatGPT / Claude.
5. **Plan de rollback:** pasos exactos para volver a la versión anterior de forma segura si algo falla. Ejemplos: `git revert <commit>`, vuelta atrás en rama/PR, respaldo y restauración JSON de IndexedDB si cambia el esquema de datos, o redeploy de la versión previa.

Sin ese plan aprobado **no se toca código**, no se crea la rama de implementación y no se abre el PR.

El mismo plan de 5 puntos se rellena otra vez en el cuerpo del PR, con la plantilla [`.github/pull_request_template.md`](./.github/pull_request_template.md).

## Autorización de MR/PR (modelo A, obligatorio)

Muse es el desarrollador principal de este proyecto. Los únicos autorizadores son William (`@anothersigma0x`) y Luis (`@DrakzuGM`). Ningún MR/PR entra a `main` sin la autorización de los dos.

Modelo A (aprobado por William el 2026-12-29), porque en GitHub el autor no puede aprobar su propio PR y Muse actúa bajo la cuenta de William:

1. Muse prepara el cambio en una rama dedicada y abre el PR contra `main` rellenando `.github/pull_request_template.md` con el Plan de 5 puntos. Muse nunca hace push directo a `main` y nunca mergea.
2. El PR solicita review a `@anothersigma0x` y a `@DrakzuGM` (ambos, siempre).
3. El no-autor da el **Approve formal** en GitHub: si el PR lo abre Muse/William, aprueba Luis; si lo abre Luis, aprueba William.
4. El otro autorizador deja su autorización explícita registrada en el PR (checkbox de la plantilla marcado por él o comentario de autorización). Marcar el checkbox de otro no vale.
5. Sin las dos autorizaciones y sin CI en verde, el PR no se mergea, aunque GitHub lo permita técnicamente.

`.github/CODEOWNERS` declara a William y Luis como owners de todo el repo. Para que la barrera sea automática, `main` debe tener activa la protección de rama: PR obligatorio, al menos 1 aprobación, review de code owners obligatorio, aprobaciones caducadas al subir commits nuevos, check de CI obligatorio, conversaciones resueltas, sin force-push ni borrado de rama. Mientras esa protección no conste activa, la regla 5 sigue siendo obligatoria de forma manual.

Cómo avisa cada Muse a su dueño (William y Luis) cuando un PR espera autorización, y el setup de cada uno, está en [`docs/notificaciones-pr-muse.md`](./docs/notificaciones-pr-muse.md).

## Flujo de trabajo completo (de principio a fin)

Sigue estos pasos en orden. Un ticket = una rama = un PR pequeño contra `main`.

1. **Sincronizar `main`:**

   ```bash
   git checkout main && git pull origin main
   ```

2. **Revisar el Issue asignado** en `https://github.com/anothersigma0x/ai-chat-organizer/issues`. Tickets habituales: `#1`–`#7`, o el Issue que se defina sobre la marcha. Lee el objetivo y el criterio de aceptación.

3. **Redactar y acordar el Plan de 5 puntos** (Contexto, Cambios a hacer, Entornos a tocar, Criterios de aceptación, Plan de rollback) **antes de tocar código**. Espera la aprobación de William y de Luis.

4. **Crear rama dedicada:** `feat/t-0X-descripcion` o `fix/...`. Ejemplo: `feat/t-04-chatgpt-adapter`.

5. **Implementar** respetando la estructura de carpetas, la privacidad local-first y el diseño editorial light-first (cero neón / cero AI slop).

6. **Validar localmente** y probar la extensión cargada en Chrome:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

   Luego: `chrome://extensions` → Modo de desarrollador → **Cargar descomprimida** → carpeta `.output/chrome-mv3`. Prueba el flujo concreto del ticket en ChatGPT y/o Claude.

7. **Abrir PR contra `main`** rellenando la plantilla de PR con los 5 apartados. Esperar CI en verde y la autorización de William y de Luis (modelo A, ver abajo). No mergear sin las dos.

No mezcles dos tickets en el mismo PR.

## Contexto del proyecto

**AI Chat Organizer** es una extensión de Chrome (Manifest V3) construida con **WXT** y **TypeScript** estricto. Es **100% local-first**: las conversaciones se guardan en `IndexedDB` dentro del perfil de Chrome. No hay backend, cuentas de usuario ni telemetría.

Organiza y exporta conversaciones de:

- ChatGPT: `https://chatgpt.com/*`
- Claude: `https://claude.ai/*`

El esqueleto ya está en `main`. Muse (desarrollo principal) completa los tickets **T-01 a T-07** (GitHub Issues `#1` a `#7`). El Issue `#8` (T-08, landing y ficha de tienda) queda fuera del alcance de desarrollo de la extensión salvo que se pida de forma explícita.

Requisitos de entorno: Node.js LTS (22+), npm 10+, Git, Google Chrome o Chromium con Side Panel.

## Estructura exacta de carpetas y responsabilidades

Árbol real del repositorio (no inventes carpetas paralelas):

```
.
├── .github/
│   ├── pull_request_template.md
│   └── workflows/ci.yml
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
| `.github/pull_request_template.md` | Plantilla de PR con el Plan de 5 puntos y el checklist. |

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

## Tickets (T-01 a T-07)

Fuente de verdad: los GitHub Issues en `https://github.com/anothersigma0x/ai-chat-organizer/issues`.

| Ticket | Issue | Título | Dónde trabajar |
| --- | --- | --- | --- |
| T-01 | `#1` | Skeleton WXT + Manifest V3 + panel lateral base | `wxt.config.ts`, `entrypoints/` |
| T-02 | `#2` | Modelo de datos IndexedDB + Backup y Restore en JSON | `lib/db/`, `lib/types.ts` |
| T-03 | `#3` | Búsqueda local instantánea + Carpetas y Etiquetas | `lib/search.ts`, `lib/db/`, `entrypoints/sidepanel/` |
| T-04 | `#4` | Adaptador ChatGPT + importador de exportación oficial | `lib/adapters/chatgpt.ts` |
| T-05 | `#5` | Adaptador Claude + importador de exportación oficial | `lib/adapters/claude.ts` |
| T-06 | `#6` | Exportadores Markdown (Obsidian), JSON y PDF | `lib/exporters/` |
| T-07 | `#7` | Licencia Pro (Lemon Squeezy) + límites Free/Pro + build tienda | licencia local, límites, `npm run zip` |

Nombres de rama: `feat/t-01-...`, `feat/t-02-...`, y así hasta `feat/t-07-...`. Ejemplo: `feat/t-04-chatgpt-adapter`. Correcciones: `fix/...`.

Antes de abrir cualquier PR, ejecuta y deja en verde:

```bash
npm run typecheck
npm test
npm run build
```

Scripts reales de `package.json` (no inventes otros):

| Script | Comando real | Qué hace |
| --- | --- | --- |
| `npm run dev` | `wxt` | Desarrollo con recarga (`wxt dev`) |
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

El PR describe el ticket con el Plan de 5 puntos, los archivos tocados y el resultado de los tres checks. No mezcles dos tickets en el mismo PR.

## Qué no hacer

- No escribas ni modifiques código antes de presentar el Plan de 5 puntos y recibir la aprobación de William y de Luis.
- No reescribas el esqueleto ni cambies WXT por otro bundler.
- No introduzcas React, Vue u otro framework de UI salvo que un ticket lo pida.
- No añadas un backend, una base remota ni un proxy.
- No copies conversaciones de prueba reales de un usuario al repositorio.
- No ejecutes `muse init --force`: sobrescribiría este `AGENTS.md`.
- No trabajes en otro repositorio distinto de `anothersigma0x/ai-chat-organizer`.
