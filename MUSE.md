# Trabajar con Muse (IA de Meta)

Guía corta para que Luis desarrolle **AI Chat Organizer** con **Muse Code** bajo las mismas reglas que el resto de agentes.

Las reglas permanentes están en [`AGENTS.md`](./AGENTS.md). Este archivo solo explica cómo arrancar una sesión.

## Antes de la primera sesión

1. Clona el repositorio y entra en la raíz (`ai-chat-organizer`), donde están `AGENTS.md`, `package.json` y `.git`.
2. Instala dependencias:

   ```bash
   npm install
   ```

3. Arranca Muse Code desde esa raíz (`muse`).
4. Marca el workspace como de confianza. Muse Code **no carga** el `AGENTS.md` del proyecto hasta que confías en el checkout.
5. No ejecutes `muse init` ni `muse init --force`. `AGENTS.md` ya existe; `--force` lo sobrescribiría.

Muse Code busca, en este orden, `AGENTS.md`, `CLAUDE.md`, `.agents/AGENTS.md` y `.claude/CLAUDE.md`. En este repo gana el `AGENTS.md` de la raíz.

Comprueba que lo cargó preguntando: `¿Qué instrucciones de proyecto has leído?` Debe citar `AGENTS.md`.

## Arranque de cada sesión

1. Abre Muse en la raíz del repo, sobre `main` actualizado.
2. Pega el prompt de abajo.
3. Sustituye `N` por el número del GitHub Issue (`1` a `7`).
4. Deja que Muse lea `AGENTS.md` y el Issue **antes** de escribir código.
5. Trabaja un solo ticket. Rama: `feat/t-0N-...`. PR pequeño contra `main`.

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

Copia este bloque al inicio de la sesión. Cambia `#N` y `T-0N` por el ticket real (por ejemplo `#4` y `T-04`):

```
Lee AGENTS.md completo en la raíz de este repositorio y síguelo al pie de la letra. Después lee el GitHub Issue #N (ticket T-0N) de anothersigma0x/ai-chat-organizer, incluido el criterio de aceptación.

No escribas código hasta haber leído ambos.

Trabaja solo ese ticket. Crea la rama feat/t-0N-descripcion-corta desde main. Respeta la estructura de carpetas: UI en entrypoints/sidepanel/, persistencia solo en lib/db/, un adaptador por plataforma en lib/adapters/, exportadores en lib/exporters/. No vuelques lógica en los componentes de UI.

Privacidad: Manifest V3 con permisos mínimos (storage, sidePanel, hosts https://chatgpt.com/* y https://claude.ai/*). IndexedDB local. No envíes conversaciones a ningún servidor. No scrapees en segundo plano ni eludas el login de ChatGPT o Claude. La única red externa permitida en el MVP v1 es Lemon Squeezy en T-07.

UI: tema claro editorial según AGENTS.md (#FAFAF9 / #FFFFFF, tinta #18181B / #52525B, borde #E4E4E7, acento #14532D). Sin degradados neón, glows, glassmorphism ni emojis decorativos.

Cuando termines, ejecuta npm run typecheck, npm test y npm run build. No commitees secretos ni .output/. Resume qué cambió y el resultado de esos tres comandos.
```

Ejemplo para el adaptador de ChatGPT: Issue `#4`, ticket `T-04`, rama `feat/t-04-chatgpt-adapter`.

## Checks obligatorios antes del PR

```bash
npm run typecheck
npm test
npm run build
```

`npm run typecheck` ejecuta `wxt prepare && tsc --noEmit`. `npm test` ejecuta `vitest run`. `npm run build` ejecuta `wxt build`.

Para el paquete de Chrome Web Store (T-07): `npm run zip`.

## Si Muse se desvía

- Si propone otro bundler, un backend o permisos amplios, detén la sesión y vuelve a pegar el prompt.
- Si ignora `AGENTS.md`, confirma que el workspace está trusted y que Muse se abrió en la raíz del repo.
- Si un comentario del código y el Issue no coinciden, ganan el Issue y `AGENTS.md`. ChatGPT es T-04 / `#4`; Claude es T-05 / `#5`.
