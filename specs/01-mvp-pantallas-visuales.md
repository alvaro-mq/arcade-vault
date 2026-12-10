# SPEC 01 — MVP visual de Arcade Vault (todas las pantallas)

> **Estado:** Implementado
> **Depende de:** ninguna
> **Fecha:** 2026-12-10
> **Objetivo:** Portar a Next.js (App Router) las cinco pantallas del prototipo de `resources/templates/` (biblioteca, detalle, reproductor simulado, salón de la fama y auth) con su aspecto original y sin implementar ningún juego.

## Por qué existe esta spec

El prototipo en `resources/templates/` vive en un HTML con React en el navegador y routing por hash. Esta spec lo convierte en rutas reales de Next.js 16 sin cambiar el diseño. Los estilos ya están portados en `app/globals.css` (rama `01-styles`), así que el trabajo es de estructura, rutas y estado cliente, no de CSS.

## Alcance

**Dentro:**

- Rutas del App Router: `/` (biblioteca), `/juegos/[id]` (detalle), `/juegos/[id]/jugar` (reproductor), `/salon` y `/auth`.
- Nav (con menú móvil), footer y layout compartido.
- Datos mock tipados (`GAMES`, `CATS`, `seededScores`) portados de `data.jsx`.
- Sesión falsa en `localStorage["av_user"]` y guardado de puntaje en `localStorage["av_scores"]`.
- Reproductor con HUD, pausa, botón FIN, modal de fin de juego y puntaje simulado por `setInterval`, sobre la arena CRT decorativa.
- Reutilizar las clases existentes de `app/globals.css` sin reescribirlas.
- Estado 404 para un `id` de juego inexistente.

**Fuera de alcance (para futuras specs):**

- Cualquier juego real (lógica, canvas, controles).
- Backend, base de datos y autenticación real (OAuth Google/GitHub, hash de contraseñas, validación).
- Leer `av_scores` en el Salón o el Detalle. Se escribe, pero no se muestra.
- Migrar `globals.css` a utilidades Tailwind.
- Tests automatizados (el proyecto no tiene runner).
- i18n: la interfaz queda solo en español.

## Modelo de datos

```ts
// lib/games.ts
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type GameColor = "cyan" | "magenta" | "yellow" | "green";

export interface Game {
  id: string;          // slug de la ruta, ej. "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string;       // clase CSS existente, ej. "cover-bricks"
  color: GameColor;
  best: number;
  plays: string;       // ya formateado, ej. "12.4K"
}

export const CATS = ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"] as const;

// lib/scores.ts
export interface ScoreRow { rank: number; name: string; score: number; date: string } // date: "DD/MM/2026"

// lib/session.ts
export interface User { name: string }                       // localStorage["av_user"], JSON; null = invitado
export interface SavedScore { game: string; score: number; name: string; at: number } // localStorage["av_scores"], array JSON
```

Convenciones:

- Los 8 juegos y sus textos se copian literalmente de `data.jsx`.
- `seededScores(seed, count)` conserva el generador congruencial del prototipo para que los datos sean deterministas entre renders y entre servidor y cliente.
- Los números se formatean con `toLocaleString("es-ES")`.
- Las claves de `localStorage` no llevan versión: son las mismas del prototipo.

## Plan de implementación

1. Crear `lib/games.ts` y `lib/scores.ts` con los tipos y los datos portados de `data.jsx`. Verificación: `npm run lint` y `npx tsc --noEmit` sin errores.
2. Crear `lib/session.ts` con `readUser`/`writeUser`/`clearUser`/`appendScore` y un `SessionProvider` cliente (`components/session-provider.tsx`) basado en `useSyncExternalStore`, que evite desajuste de hidratación. Montarlo en `app/layout.tsx`.
3. Crear `components/nav.tsx` (cliente: enlace activo con `usePathname`, menú móvil, botón de sesión) y `components/footer.tsx`. Montarlos en `app/layout.tsx` dentro de `<main className="av-main">`. Verificación: `/` muestra nav y footer con el fondo existente.
4. Reemplazar `app/page.tsx` por la biblioteca: `components/game-card.tsx` (inclinación 3D en hover, navega a `/juegos/[id]`) y `components/library.tsx` (hero, búsqueda, chips de categoría, estado vacío "NO HAY RESULTADOS").
5. Crear `app/juegos/[id]/page.tsx` (detalle: portada, etiquetas, estadísticas, tabla "MEJORES PUNTUACIONES", botones JUGAR AHORA y VOLVER AL VAULT) con `generateStaticParams` y `notFound()` si el `id` no existe.
6. Crear `app/salon/page.tsx` y `components/hall-of-fame.tsx` (pestañas por juego, podio, tabla, fila "TU MEJOR MARCA" solo con sesión, botón de volver).
7. Crear `app/auth/page.tsx` y `components/auth-form.tsx` (pestañas entrar/crear cuenta, campo de correo solo en "crear", entrar, invitado, botones sociales sin acción). Al enviar, guarda el usuario y navega a `/`.
8. Crear `app/juegos/[id]/jugar/page.tsx` y `components/game-player.tsx` (HUD, pausa, FIN, arena CRT decorativa, modal de fin con guardado en `av-scores`, JUGAR DE NUEVO, VOLVER AL VAULT, SALIR al detalle).
9. Actualizar `metadata` por ruta (título por juego con `generateMetadata`) y añadir `app/not-found.tsx` con el estilo del sitio. Eliminar `public/next.svg` y otros restos del scaffold si ya no se usan.

## Criterios de aceptación

- [ ] `npm run build` y `npm run lint` terminan sin errores.
- [ ] `/` muestra las 8 tarjetas de juego con portada, categoría, mejor puntuación y botón JUGAR.
- [ ] Escribir "serp" en el buscador deja solo la tarjeta SERPENTINA; una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] El chip SHOOTER muestra exactamente INVASORES y ROCAS; el chip TODOS muestra las 8.
- [ ] Hacer clic en una tarjeta o en JUGAR navega a `/juegos/<id>` y el título, descripción larga, partidas y mejor global coinciden con `GAMES`.
- [ ] `/juegos/inexistente` y `/juegos/inexistente/jugar` muestran la página 404.
- [ ] El detalle lista 10 puntuaciones ordenadas de mayor a menor, y son las mismas tras recargar.
- [ ] `/juegos/<id>/jugar` muestra el HUD con la puntuación subiendo sola cada ~220 ms; PAUSA la detiene y muestra "EN PAUSA"; REANUDAR la retoma.
- [ ] FIN abre el modal con la puntuación final; GUARDAR PUNTUACIÓN añade una entrada a `localStorage["av_scores"]` con `game`, `score`, `name` y `at`, y muestra "PUNTUACIÓN GUARDADA".
- [ ] El campo de iniciales del modal convierte a mayúsculas y limita a 10 caracteres.
- [ ] JUGAR DE NUEVO reinicia puntuación, vidas y nivel; VOLVER AL VAULT va a `/`; SALIR va a `/juegos/<id>`.
- [ ] `/salon` muestra 12 filas y un podio con 01, 02 y 03; cambiar de pestaña cambia los datos.
- [ ] En `/salon` la fila "TU MEJOR MARCA" aparece solo con sesión iniciada.
- [ ] En `/auth`, la pestaña CREAR CUENTA muestra el campo de correo y INICIAR SESIÓN lo oculta.
- [ ] Enviar el formulario de `/auth` guarda `{ name }` en `localStorage["av_user"]` (mayúsculas, máximo 10 caracteres, "PLAYER1" si está vacío) y redirige a `/`.
- [ ] Tras iniciar sesión, la nav muestra el nombre y, al pulsarlo, cierra la sesión y borra `av_user`.
- [ ] JUGAR COMO INVITADO redirige a `/` sin sesión.
- [ ] Recargar la página conserva la sesión y no genera avisos de hidratación en la consola.
- [ ] En ancho < 768 px aparece el botón ≡, y el panel móvil abre y cierra con su fondo.
- [ ] La nav marca "Biblioteca" como activa en `/`, `/juegos/*` y `/juegos/*/jugar`, y "Salón de la Fama" en `/salon`.
- [ ] No existe ningún archivo de lógica de juego ni dependencia nueva en `package.json`.

## Decisiones tomadas y descartadas

- **Sí:** rutas reales del App Router. URLs compartibles y es lo idiomático en Next.
- **No:** replicar el routing por hash JSON del prototipo. No aporta nada y rompe SSR y metadata.
- **Sí:** reusar `app/globals.css` y sus clases tal cual. Ya está portado en la rama `01-styles` y garantiza fidelidad visual.
- **No:** migrar a utilidades Tailwind. Es costoso y arriesga el aspecto sin valor para el MVP.
- **Sí:** reproductor simulado con puntaje aleatorio. Permite probar HUD, pausa, modal y guardado sin ningún juego.
- **No:** pantalla estática "Próximamente". Dejaría sin ejercitar el flujo de guardar puntaje.
- **Sí:** `localStorage` con las claves `av_user` y `av_scores` del prototipo. No hay backend y el esquema es trivial.
- **No:** mostrar `av_scores` en Salón y Detalle. El prototipo no lo hace y exigiría lógica de ranking; queda para otra spec.
- **Sí:** autenticación falsa (cualquier usuario entra, sin validar contraseña). Es solo UI; la real irá con backend.
- **Sí:** páginas de servidor y componentes cliente solo donde hay estado (`library`, `hall-of-fame`, `auth-form`, `game-player`, `nav`, `game-card`). Menos JavaScript en el cliente.
- **Sí:** `useSyncExternalStore` para leer `av_user`. Evita el desajuste de hidratación sin un `useEffect` que parpadee.

## Riesgos identificados

| Riesgo | Mitigación |
| ------ | ---------- |
| `cacheComponents` cambia la semántica de renderizado dinámico y `params` es una `Promise` en Next 16 | Consultar `node_modules/next/dist/docs/` antes del paso 5. Hacer `await params` y usar `generateStaticParams` para los 8 juegos. |
| Desajuste de hidratación por leer `localStorage` | El snapshot del servidor es `null` (invitado) y la nav se actualiza tras montar. |
| `localStorage` bloqueado o con JSON corrupto | `try/catch` en `lib/session.ts`; ante error se trata como invitado y no se rompe la UI. |
| `seededScores` produce nombres repetidos si `count` se acerca a los 18 jugadores | Se conserva el límite del prototipo (12 filas máximo) y se usa `key` con índice. |
| El modal de fin de juego y el temporizador sobreviven a la navegación | Limpiar el `setInterval` en el cleanup del `useEffect`. |

## Qué **no** está en esta spec

- Ningún juego jugable.
- Backend, base de datos o autenticación real.
- Ranking real con los puntajes guardados.
- Migración de estilos a Tailwind.
- Tests automatizados.
- Versión en otros idiomas.

Cada uno de estos puntos, si se aborda, va en su propia spec.
