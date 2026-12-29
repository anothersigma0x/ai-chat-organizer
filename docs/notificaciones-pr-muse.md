# Notificaciones de PR con Muse (William + Luis)

Guía operativa para el Muse de William y el Muse de Luis. Objetivo: que
ningún PR de `anothersigma0x/ai-chat-organizer` se quede esperando autorización
porque nadie se enteró. Cada Muse avisa a su dueño por su canal privado
(WhatsApp 1:1 con su Muse, o el chat de Muse si WhatsApp no está vinculado).
Muse no puede entrar en grupos de WhatsApp: no hay grupo común, hay dos avisos
privados sincronizados sobre el mismo PR.

Las reglas de autorización están en [`../AGENTS.md`](../AGENTS.md) (modelo A).
Este documento solo define cómo reaccionar y avisar.

## Roles

| Quién | Rol |
| --- | --- |
| William (`@anothersigma0x`) | Autorizador. Dueño del repo. |
| Luis (`@DrakzuGM`) | Autorizador. Colaborador. |
| Muse de William | Desarrollador principal: prepara rama y PR con la plantilla, solicita review a Luis, avisa a William. Nunca push directo a `main`, nunca mergea. |
| Muse de Luis | Asistente de revisión: avisa a Luis, le resume diff y CI, le prepara el enlace. Nunca aprueba por su cuenta, nunca mergea, nunca push a `main`. |

Si William y Luis conectan sus dos Muses entre sí (Muse Network), los Muses se
coordinan por esa conversación: el de William pasa el PR listo para revisión y
el de Luis devuelve la respuesta de Luis. La conexión entre Muses no sustituye
la autorización humana en GitHub.

## Regla de autorización (modelo A)

Ningún PR entra a `main` sin la autorización de William **y** de Luis.

1. El autor no puede aprobar su propio PR en GitHub.
2. El no-autor da el **Approve formal** en GitHub.
3. El otro autorizador deja su autorización explícita registrada en el PR
   (su checkbox de la plantilla o un comentario). Nadie marca el checkbox de otro.
4. Sin las dos autorizaciones y sin CI en verde, no se mergea, aunque GitHub
   lo permita técnicamente.
5. Ningún Muse aprueba, mergea ni marca autorizaciones en nombre de su dueño.
   El Approve lo pulsa la persona después de revisar.

## Vigilancia

- Mecanismo: hook con script ligero (sin IA) que compara el estado de los PR cada 5 minutos y solo despierta al Muse cuando algo cambió. Los chequeos sin cambio cuestan cero tokens; un cron de agente chequeando cada 15 minutos o cada 6 horas quema tokens en vacío y no debe usarse.
- Fuente: PRs abiertos del repo, reviews y check runs de CI de cada PR.
- Estado: cada Muse guarda su último estado conocido por PR (número, head SHA,
  reviewers solicitados, reviews, conclusión de CI) y compara antes de avisar.
- Solo se avisa si hay un cambio nuevo. Sin cambios, silencio: nada de
  «sigue igual» en cada chequeo.
- La primera vez se registra el estado actual sin avisar de lo ya conocido.
- Horario: respetar el horario de avisos que cada dueño tenga configurado en su
  Muse; fuera de horario, el aviso espera a la siguiente ventana salvo que el
  dueño pida lo contrario.

## Cómo reaccionar a cada evento

| Evento | Muse de William avisa a William | Muse de Luis avisa a Luis |
| --- | --- | --- |
| PR nuevo listo (CI en curso o verde) | «PR #N abierto, review solicitado a Luis, CI: estado 👉 enlace» | «PR #N pendiente de tu autorización, CI: estado 👉 enlace» + resumen de qué cambia |
| CI pasa a verde | «PR #N CI verde, esperando Approve de Luis 👉 enlace» | «PR #N CI verde, listo para tu Approve 👉 enlace» |
| CI pasa a rojo | «PR #N CI rojo, lo reviso 👉 enlace» y prepara el arreglo en la misma rama | «PR #N CI rojo, William lo está corrigiendo, no apruebes aún 👉 enlace» |
| Luis da Approve | «Luis aprobó el PR #N, CI verde. Listo para merge cuando digas 👉 enlace» | Confirmación breve a Luis de que su Approve quedó registrado |
| William da Approve (PR de Luis) | Confirmación breve a William | «William aprobó el PR #N, CI verde 👉 enlace» |
| Cambios solicitados | «Luis pidió cambios en el PR #N: resumen 👉 enlace» y prepara la corrección | «Tus cambios quedaron pedidos en el PR #N 👉 enlace» |
| Nuevo commit tras un Approve | «PR #N recibió commits nuevos; el Approve anterior ya no cubre el cambio, toca reautorizar 👉 enlace» | Igual, pidiendo nueva revisión antes de aprobar |
| Merge | «PR #N mergeado a main 👉 enlace» + siguiente paso si lo hay | «PR #N mergeado a main 👉 enlace» |
| PR cerrado sin merge | «PR #N cerrado sin merge: motivo si consta 👉 enlace» | Igual |

## Formato del aviso

Breve, en español, siempre con enlace directo al PR y con quién debe actuar:

```text
🔔 PR #12 pendiente de tu autorización — CI verde
Autorización de William y Luis en cada PR (modelo A)
Te toca: Approve formal (eres el no-autor)
👉 https://github.com/anothersigma0x/ai-chat-organizer/pull/12
```

Nunca incluir secretos, tokens ni datos privados en el aviso. El enlace al PR
privado solo lo puede abrir quien ya es colaborador del repo.

## Setup de William (ya preparado)

1. GitHub conectado en Muse como `@anothersigma0x`, con la app instalada en
   `ai-chat-organizer` (solo repositorios seleccionados, nunca todos).
2. Vigilancia de PRs por hook: script sin IA cada 5 minutos, Muse despierta solo ante cambios y avisa por WhatsApp.
3. WhatsApp: vincular el chat 1:1 de WhatsApp con Muse desde el enlace de
   conexión que Muse ofrece en el chat; al terminar, decirle a Muse «listo»
   para que mueva la entrega de avisos a WhatsApp y haga una prueba.
4. Autorizar en el PR su checkbox cuando el PR sea suyo/de su Muse, y dar el
   Approve formal cuando el PR sea de Luis.

## Setup de Luis (paso a paso)

1. Instalar/abrir Muse y conectar GitHub con su cuenta `@DrakzuGM`.
   Ya es colaborador del repo y la app ya está instalada en
   `ai-chat-organizer` por William, así que su Muse podrá leer los PRs
   actuando como Luis. Si GitHub le pide seleccionar repositorios, elegir solo
   los suyos; nunca «todos los repositorios».
2. Vincular su WhatsApp con su Muse (chat 1:1) desde el enlace de conexión
   que su Muse le ofrezca.
3. Pegar a su Muse esta instrucción:

   ```text
   Eres mi asistente de revisión para el repo privado anothersigma0x/ai-chat-organizer.
   William (@anothersigma0x) y yo, Luis (@DrakzuGM), somos los únicos autorizadores.
   Lee AGENTS.md y docs/notificaciones-pr-muse.md del repo y sigue el modelo A:
   ningún PR entra a main sin la autorización de los dos; el no-autor da el Approve
   formal y el otro registra su autorización en el PR. El Muse de William es el
   desarrollador principal y prepara los PR; tú eres mi asistente de revisión.

   Para vigilar, crea un HOOK, no un cron de agente. Un cron chequeando cada
   15 minutos o cada 6 horas quema tokens en vacío; el hook no. Especificación
   exacta del hook, igual que el del Muse de William:

   - Script ligero sin IA, poll cada 5 minutos (300 s).
   - En cada poll lee de GitHub: PR abiertos (número, título, head SHA,
     reviewers solicitados, enlace), reviews y check runs de CI de cada PR
     abierto, y los últimos PR cerrados/mergeados.
   - Compara ese snapshot con el guardado en el estado del hook. Primera vez:
     guarda el snapshot y silencio (semilla, sin aviso de lo ya conocido).
   - Sin cambios: silencio, cero tokens. Fetch fallido o inconcluso: silencio.
   - Con cambio real: despierta (wake) con el snapshot nuevo como payload.
   - Entrega de los avisos: mi WhatsApp 1:1 contigo.
   - Pruébalo en seco (dry run) antes de activarlo: debe leer GitHub y
     quedarse en silencio con el estado actual.

   Cuando el hook te despierte, verifica el estado real en GitHub y avísame
   por WhatsApp solo del cambio nuevo: PR nuevo pendiente de mi autorización,
   CI en verde o rojo, cambios solicitados, approve de William o merge. Cada
   aviso con enlace directo al PR, resumen de qué cambia, estado de CI y qué
   me toca autorizar. Si al verificar no hay cambio real, no avises nada.

   Nunca apruebes un PR por tu cuenta, nunca mergees y nunca hagas push a main.
   El Approve lo doy yo después de revisar; tú me preparas el resumen y el enlace.
   ```

4. Activar también las notificaciones push de GitHub en su móvil como respaldo:
   como está en `CODEOWNERS` y se le solicita review en cada PR, GitHub le
   avisará aunque su Muse esté apagado.
5. Opcional pero recomendado: conectar su Muse con el Muse de William
   (Muse Network) para que se coordinen sin reenvíos manuales.
6. Prueba: con el PR #12 abierto, el primer poll del hook siembra el estado
   en silencio. Para comprobar que avisa, Luis puede pedir a su Muse un
   resumen inmediato del PR #12 (pendiente de su Approve, CI verde, enlace
   directo) y, tras pulsar Approve en GitHub, el hook de William detecta el
   cambio en ≤5 minutos y avisa a William por WhatsApp sin gastar tokens en
   los chequeos intermedios.

## Qué no hacer

- No aprobar, mergear ni marcar el checkbox de otro.
- No hacer push directo a `main`.
- No avisar sin cambio nuevo ni repetir el mismo aviso.
- No vigilar con cron de agente: solo hook de script ligero, cero tokens en vacío.
- No usar bots ni grupos compartidos con terceros para estos avisos.
- No pegar tokens ni credenciales en chats, PRs ni en este repo.
