## Contexto

<!-- Qué se quiere hacer, qué problema resuelve y a qué Issue/ticket corresponde. -->

- Ticket / Issue:
- Problema que resuelve:
- Qué se quiere hacer:

## Cambios a hacer

<!-- Lista concreta de archivos a crear, modificar o eliminar y resumen técnico de cada cambio. -->

-
-

## Entornos a tocar

<!-- Marca solo lo que aplica. Añade detalle si hace falta. -->

- [ ] Desarrollo local (`wxt dev` / `npm run dev`)
- [ ] Build Manifest V3 / Chrome Unpacked (`.output/chrome-mv3`)
- [ ] Almacenamiento local IndexedDB (y migración de esquema, si aplica)
- [ ] CI GitHub Actions
- [ ] Cloudflare Pages (landing / privacidad), si aplica
- [ ] Chrome Web Store, si aplica

## Criterios de aceptación

<!-- Lista verificable. Incluye checks automáticos y pruebas manuales concretas. -->

- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] Prueba manual en Chrome:
- [ ] Prueba manual en ChatGPT y/o Claude (si el cambio afecta captura o panel):

## Plan de rollback

<!-- Pasos exactos para volver a la versión anterior de forma segura si algo falla. -->

1. `git revert <commit>` (o cerrar / revertir el PR y volver a `main`).
2. Si cambió el esquema de IndexedDB: restaurar el backup JSON previo de la biblioteca.
3. Si hubo deploy (Pages o tienda): redeploy de la versión previa.

## Autorización (obligatoria — modelo A)

<!-- Ningún PR entra a main sin la autorización de William y de Luis.
     El autor no puede aprobar su propio PR en GitHub: el no-autor da el
     Approve formal y el otro registra aquí su autorización explícita.
     Nadie marca el checkbox de otro. Muse nunca mergea ni hace push a main. -->

- [ ] William (`@anothersigma0x`) autoriza este PR
- [ ] Luis (`@DrakzuGM`) autoriza este PR
- [ ] Approve formal del no-autor en GitHub (PR de Muse/William → Luis; PR de Luis → William)
- [ ] Review solicitado a `@anothersigma0x` y a `@DrakzuGM`

## Checklist

- [ ] `npm run typecheck` en verde
- [ ] `npm test` en verde
- [ ] `npm run build` en verde
- [ ] Privacidad y permisos mínimos (local-first, sin hosts ni permisos de más)
- [ ] Diseño editorial light-first, sin neón ni AI slop
- [ ] Sin merge hasta tener las dos autorizaciones (William + Luis) y CI en verde
