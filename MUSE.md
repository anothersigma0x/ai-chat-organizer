# Trabajar con Muse (IA de Meta)

Guía autocontenida para que Luis desarrolle **AI Chat Organizer** con **Muse Code**. Muse debe saber a qué repo conectarse, cómo entrar y cuál es el flujo de trabajo de principio a fin.

Las reglas permanentes están en [`AGENTS.md`](./AGENTS.md). Este archivo explica el onboarding, el flujo y el prompt listo para pegar.

## Repositorio exacto

| Dato | Valor |
| --- | --- |
| Repositorio | `https://github.com/anothersigma0x/ai-chat-organizer` |
| Visibilidad | Privado |
| Rama principal | `main` |
| Issues | `https://github.com/anothersigma0x/ai-chat-organizer/issues` |
| Clone HTTPS | `https://github.com/anothersigma0x/ai-chat-organizer.git` |
| Clone SSH | `git@github.com:anothersigma0x/ai-chat-organizer.git` |

Muse trabaja **solo** en este repositorio. Si el clone falla por permisos, falta el acceso de colaborador que concede `@anothersigma0x`.

## Cómo entrar y conectar el entorno local

### Requisitos

- Node.js LTS (22 o superior) y npm 10+
- Git
- Google Chrome o Chromium con Side Panel
- Acceso de colaborador en GitHub, concedido por `@anothersigma0x`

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

1. Abre la carpeta `ai-chat-organizer` en Muse Code. Debe ser la raíz, donde están `AGENTS.md`, `package.json` y `.git`.
2. Marca el workspace como **trusted**. Muse Code **no carga** el `AGENTS.md` del proyecto hasta que confías en el checkout.
3. Verifica `git status` (debe estar en `main`, limpio o solo con cambios esperados) y que `npm test` termina en verde.
4. No ejecutes `muse init` ni `muse init --force`. `AGENTS.md` ya existe; `--force` lo sobrescribiría.

Muse Code busca, en este orden, `AGENTS.md`, `CLAUDE.md`, `.agents/AGENTS.md` y `.claude/CLAUDE.md`. En este repo gana el `AGENTS.md` de la raíz.

Comprueba que lo cargó preguntando: `¿Qué instrucciones de proyecto has leído?` Debe citar `AGENTS.md`.

## Flujo de trabajo completo (de principio a fin)

Sigue estos pasos en cada ticket. Un ticket = una rama = un PR pequeño contra `main`.

1. **Sincronizar `main`:**

   ```bash
   git checkout main && git pull origin main
   ```

2. **Revisar el Issue asignado** en `https://github.com/anothersigma0x/ai-chat-organizer/issues`. Tickets habituales: `#1`–`#7`, o el Issue que se defina sobre la marcha.

3. **Redactar y acordar el Plan de 5 puntos** antes de tocar código. Muse presenta las cinco secciones y **espera la aprobación de William y de Luis**:

   1. **Contexto:** qué se quiere hacer, qué problema resuelve y a qué Issue/ticket corresponde.
   2. **Cambios a hacer:** archivos a crear, modificar o eliminar y resumen técnico de cada cambio.
   3. **Entornos a tocar:** desarrollo local `wxt dev`, build Manifest V3 / Chrome Unpacked, `IndexedDB` y posibles migraciones, CI GitHub Actions, Cloudflare Pages (landing/privacidad) si aplica, o Chrome Web Store.
   4. **Criterios de aceptación:** `npm run typecheck`, `npm test`, `npm run build` y pruebas manuales concretas en Chrome / ChatGPT / Claude.
   5. **Plan de rollback:** `git revert <commit>`, vuelta atrás en rama/PR, respaldo y restauración JSON de IndexedDB si cambia el esquema, o redeploy de la versión previa.

4. **Crear rama dedicada:** `feat/t-0X-descripcion` o `fix/...`. Ejemplo: `feat/t-04-chatgpt-adapter`.

5. **Implementar** respetando la estructura de carpetas, la privacidad local-first y el diseño editorial light-first (cero neón / cero AI slop). Detalle en [`AGENTS.md`](./AGENTS.md).

6. **Validar localmente** y probar la extensión cargada en Chrome:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

   Luego: `chrome://extensions` → Modo de desarrollador → **Cargar descomprimida** (`Load unpacked`) → carpeta `.output/chrome-mv3`.

7. **Abrir PR contra `main`** rellenando [`.github/pull_request_template.md`](./.github/pull_request_template.md) con los 5 apartados. Esperar CI en verde y la autorización de William y de Luis (modelo A, ver abajo). No mergear sin las dos.

## Autorización de MR/PR (modelo A, obligatorio)

Muse es el desarrollador principal. Los únicos autorizadores son William (`@anothersigma0x`) y Luis (`@DrakzuGM`): ningún PR entra a `main` sin la autorización de los dos.

1. Muse trabaja en rama dedicada, abre el PR contra `main` con `.github/pull_request_template.md` rellena (Plan de 5 puntos) y solicita review a `@anothersigma0x` y `@DrakzuGM`. Muse nunca hace push directo a `main` y nunca mergea.
2. El no-autor da el Approve formal en GitHub (el autor no puede aprobar su propio PR): PR de Muse/William → aprueba Luis; PR de Luis → aprueba William.
3. El otro autorizador registra su autorización explícita en el PR (su checkbox de la plantilla o un comentario). Nadie marca el checkbox de otro.
4. Sin las dos autorizaciones y CI en verde, no se mergea.

Detalle completo y protección de rama requerida en [`AGENTS.md`](./AGENTS.md). Avisos de PR por WhatsApp 1:1 de cada Muse a su dueño y setup de Luis en [`docs/notificaciones-pr-muse.md`](./docs/notificaciones-pr-muse.md).

Tickets e Issues:

| Ticket | Issue | Tema |
| --- | --- | --- |
| T-01 | `#1` | Skeleton WXT + Manifest V3 + panel lateral |
| T-02 | `#2` | IndexedDB + backup/restore JSON |
| T-03 | `#3` | Búsqueda local + carpetas y etiquetas |
| T-04 | `#4` | Adaptador ChatGPT + importador oficial |
| T-05 | `#5` | Adaptador Claude + importador oficial |
| T-06 | `#6` | Exportadores Markdown, JSON y PDF |
| T-07 | `#7` | Licencia Lemon Squeezy + límites Free/Pro + zip de tienda |

## Prompt listo para pegar

Copia este bloque al inicio de la sesión. Cambia `#N` y `T-0N` por el ticket real (por ejemplo `#4` y `T-04`). El prompt es autocontenido: indica el repo, cómo orientarse y obliga a Muse a producir el Plan de 5 puntos antes de programar.

```
Trabajas en el repositorio privado https://github.com/anothersigma0x/ai-chat-organizer (rama principal main). Issues: https://github.com/anothersigma0x/ai-chat-organizer/issues.

Si aún no estás dentro del repo, entra así:
- Requisitos: Node.js LTS, Git, y acceso de colaborador en GitHub concedido por @anothersigma0x.
- git clone https://github.com/anothersigma0x/ai-chat-organizer.git
  (o SSH: git clone git@github.com:anothersigma0x/ai-chat-organizer.git)
- cd ai-chat-organizer
- npm ci
- Abre esa carpeta en Muse Code, marca el workspace como trusted, y verifica git status + npm test.

Lee AGENTS.md completo en la raíz y síguelo al pie de la letra. Después lee MUSE.md y el GitHub Issue #N (ticket T-0N), incluido el criterio de aceptación.

NO escribas ni modifiques código todavía.

Primero sincroniza main (git checkout main && git pull origin main) y presenta el Plan de 5 puntos obligatorio, con estas secciones exactas:

1. Contexto: qué se quiere hacer, qué problema resuelve y a qué Issue/ticket corresponde.
2. Cambios a hacer: lista concreta de archivos a crear, modificar o eliminar y resumen técnico de cada cambio.
3. Entornos a tocar: desarrollo local wxt dev, build Manifest V3 / Chrome Unpacked, IndexedDB y posibles migraciones de esquema, CI GitHub Actions, Cloudflare Pages landing/privacidad si aplica, o Chrome Web Store.
4. Criterios de aceptación: npm run typecheck, npm test, npm run build y pruebas manuales concretas en Chrome / ChatGPT / Claude.
5. Plan de rollback: git revert <commit>, vuelta atrás en rama/PR, respaldo y restauración JSON de IndexedDB si cambia el esquema de datos, o redeploy de la versión previa.

Espera la aprobación de William y de Luis. Solo después de esa aprobación crea la rama feat/t-0N-descripcion-corta (o fix/...) desde main e implementa.

Trabaja solo ese ticket. Respeta la estructura de carpetas: UI en entrypoints/sidepanel/, persistencia solo en lib/db/, un adaptador por plataforma en lib/adapters/, exportadores en lib/exporters/. No vuelques lógica en los componentes de UI.

Privacidad: Manifest V3 con permisos mínimos (storage, sidePanel, hosts https://chatgpt.com/* y https://claude.ai/*). IndexedDB local. No envíes conversaciones a ningún servidor. No scrapees en segundo plano ni eludas el login de ChatGPT o Claude. La única red externa permitida en el MVP v1 es Lemon Squeezy en T-07.

UI: tema claro editorial según AGENTS.md (#FAFAF9 / #FFFFFF, tinta #18181B / #52525B, borde #E4E4E7, acento #14532D). Cero neón, cero AI slop: sin degradados neón, glows, glassmorphism ni emojis decorativos.

Cuando termines, ejecuta npm run typecheck, npm test y npm run build. Carga la extensión en Chrome (chrome://extensions → Load unpacked → .output/chrome-mv3) y prueba el flujo del ticket. No commitees secretos ni .output/. Abre el PR contra main rellenando .github/pull_request_template.md con los 5 apartados, solicita review a @anothersigma0x y @DrakzuGM, y no mergees: el merge exige la autorización de William y de Luis (modelo A en AGENTS.md). Resume qué cambió y el resultado de esos tres comandos.
```

Ejemplo para el adaptador de ChatGPT: Issue `#4`, ticket `T-04`, rama `feat/t-04-chatgpt-adapter`.

## Checks obligatorios antes del PR

```bash
npm run typecheck
npm test
npm run build
```

`npm run typecheck` ejecuta `wxt prepare && tsc --noEmit`. `npm test` ejecuta `vitest run`. `npm run build` ejecuta `wxt build`.

Carga unpacked: `chrome://extensions` → **Load unpacked** → `.output/chrome-mv3`.

Para el paquete de Chrome Web Store (T-07): `npm run zip`.

## Si Muse se desvía

- Si empieza a escribir código sin el Plan de 5 puntos aprobado por William y Luis, detén la sesión y vuelve a pegar el prompt.
- Si propone otro bundler, un backend o permisos amplios, detén la sesión y vuelve a pegar el prompt.
- Si ignora `AGENTS.md`, confirma que el workspace está trusted y que Muse se abrió en la raíz del repo.
- Si clona o edita otro repositorio, detén la sesión: el único repo válido es `anothersigma0x/ai-chat-organizer`.
- Si un comentario del código y el Issue no coinciden, ganan el Issue y `AGENTS.md`. ChatGPT es T-04 / `#4`; Claude es T-05 / `#5`.
