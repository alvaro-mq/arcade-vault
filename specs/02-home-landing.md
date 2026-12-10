# SPEC 02 — Home (landing page) de Arcade Vault

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-10
> **Objetivo:** Portar a Next.js la landing del prototipo `resources/templates/home-about/home.jsx` como nueva página `/`, moviendo la biblioteca a `/juegos` y añadiendo "Inicio" a la nav.

## Por qué existe esta spec

La SPEC 01 dejó la biblioteca en `/`. El diseño de `home-about/` trae una landing (hero, ventajas, juegos, estadísticas, actividad, precios y CTA final) que debe ser la puerta de entrada del sitio. Eso obliga a mover la biblioteca y a retocar los enlaces que hoy apuntan a `/`. La página Acerca de + Contacto (`about.jsx`) vive en la misma carpeta, pero se deja para otra spec.

## Alcance

**Dentro:**

- Nueva página `app/page.tsx` con los 7 bloques de `home.jsx`: hero con siluetas flotantes, "¿POR QUÉ ARCADE VAULT?", "JUEGOS DISPONIBLES AHORA", estadísticas, "ACTIVIDAD EN VIVO", "PRECIOS" (con FAQ) y CTA final.
- Mover la biblioteca de `/` a `/juegos` (`app/juegos/page.tsx`), reutilizando `components/library.tsx` sin cambios de comportamiento.
- Nav: añadir el enlace "Inicio" (desktop y panel móvil). "Biblioteca" pasa a `/juegos`. El logo lleva a `/`.
- Actualizar enlaces de la SPEC 01: post-login, JUGAR COMO INVITADO, VOLVER AL VAULT (reproductor, detalle) y VOLVER A LA BIBLIOTECA (salón) van a `/juegos`. JUGAR DE NUEVO sigue siendo un reinicio, no un enlace. El logo, "Inicio" y el botón de `not-found.tsx` siguen apuntando a `/`.
- Datos mock tipados del home en `lib/home.ts`.
- Animación de aparición al hacer scroll (`.reveal` → `.in`) con `IntersectionObserver` en un componente cliente.
- Portar a `app/globals.css` solo los bloques CSS nuevos de `resources/templates/home-about/styles.css`: `HOME PAGE` (líneas 930–1070) y `ACTIVITY` + `PRICING` (líneas 1621–1744 aprox.), más la utilidad `.fade-in` si falta.
- Metadata de la ruta `/` y de `/juegos`.

**Fuera de alcance (para futuras specs):**

- Página Acerca de + Contacto (`about.jsx`, `ABOUT PAGE` del CSS). La nav no muestra "Acerca de" hasta esa spec.
- El CSS `GAMEPAD`, `Theme variants` y el resto de `styles.css` que el home no usa.
- Datos reales de actividad, ranking o estadísticas; leer `av_scores` en el home.
- Autenticación real; el CTA "CREAR CUENTA" solo navega a `/auth`.
- Migrar estilos a utilidades Tailwind.
- Tests automatizados.
- i18n: solo español.

## Modelo de datos

```ts
// lib/home.ts
import type { GameColor } from "@/lib/games";

export interface Feature { icon: "GAMEPAD" | "FREE" | "TROPHY" | "ROCKET"; title: string; desc: string; color: GameColor }
export interface HomeStat { n: string; unit: string; sub: string }
export interface RecentScore { player: string; game: string; score: number; when: string; color: GameColor }
export interface TopPlayer { rank: number; player: string; score: number }
export interface FaqItem { q: string; a: string }

export const FEATURES: Feature[];       // 4 elementos, textos literales de home.jsx
export const HOME_STATS: HomeStat[];    // 3: "12+", "MILES", "GLOBAL"
export const RECENT_SCORES: RecentScore[]; // 7 filas
export const TOP_PLAYERS: TopPlayer[];  // 5 filas
export const PRICING_FEATURES: string[]; // 6 ítems de la lista del plan
export const FAQ: FaqItem[];            // 3 preguntas
```

Convenciones:

- Los textos se copian literalmente de `home.jsx`.
- El carrusel de juegos usa `GAMES.slice(0, 6)` de `lib/games.ts` (no se duplica data).
- Los puntajes se formatean con `toLocaleString("es-ES")`, igual que en la SPEC 01.
- Las siluetas SVG y los iconos de las ventajas son componentes con los `<rect>` del prototipo; no son datos.
- No hay claves de `localStorage` nuevas.

## Plan de implementación

1. Portar el CSS: añadir a `app/globals.css` los bloques `HOME PAGE` y `ACTIVITY`/`PRICING` de `home-about/styles.css` (y `.fade-in` si falta), sin tocar reglas existentes. Verificación: `npm run build` sin errores y la biblioteca actual sigue igual.
2. Mover la biblioteca: crear `app/juegos/page.tsx` con el contenido actual de `app/page.tsx` y su `metadata`. Verificación: `/juegos` se ve idéntica a la antigua `/`.
3. Actualizar enlaces: `components/nav.tsx` (logo → `/`, nuevo enlace "Inicio" a `/`, "Biblioteca" → `/juegos`, `isLibrary` pasa a `pathname.startsWith("/juegos")`, "Inicio" activo solo con `pathname === "/"`), `components/auth-form.tsx`, `components/game-player.tsx`, `components/hall-of-fame.tsx`, `app/juegos/[id]/page.tsx`. `app/not-found.tsx` queda en `/`. Verificación: `rg 'href="/"|push\("/"\)'` solo lista logo, "Inicio" y not-found.
4. Crear `lib/home.ts` con los tipos y los datos de la sección Modelo de datos. Verificación: `npx tsc --noEmit` y `npm run lint`.
5. Crear `components/home/silhouettes.tsx` (8 siluetas SVG, `aria-hidden`) y `components/home/feature-icon.tsx` (4 iconos). Componentes de servidor, sin estado.
6. Crear `components/home/reveal.tsx` (cliente): envuelve una sección, añade `.reveal` y le pone `.in` con `IntersectionObserver` (umbral 0.12), desconectando en el cleanup. Si el navegador no soporta `IntersectionObserver`, muestra el contenido de inmediato.
7. Crear `app/page.tsx` (servidor) con el hero, ventajas, carrusel (`mini-card` como `Link` a `/juegos/[id]`), estadísticas, actividad, precios y CTA final, usando `Reveal` en cada sección. Los botones son `Link` con las clases `btn`: EXPLORAR JUEGOS y VER TODOS LOS JUEGOS → `/juegos`; CREAR CUENTA, EMPEZAR GRATIS → `/auth`; VER SALÓN → `/salon`; INSERTAR MONEDA → `/juegos`.
8. Metadata: `title` y `description` para `/` y para `/juegos`. Revisar `layout.tsx` por si el título raíz necesita ajuste.

## Criterios de aceptación

- [ ] `npm run build` y `npm run lint` terminan sin errores ni avisos de hidratación en la consola.
- [ ] `/` muestra, en orden: hero, "¿POR QUÉ ARCADE VAULT?" (4 tarjetas), "JUEGOS DISPONIBLES AHORA" (6 tarjetas), 3 bloques de estadísticas, "ACTIVIDAD EN VIVO" (7 puntuaciones y 5 jugadores), "PRECIOS" (plan + 3 preguntas) y el CTA final.
- [ ] El hero muestra el texto "EL ARCADE / CLÁSICO ESTÁ / DE VUELTA" y las 8 siluetas flotantes.
- [ ] Las 6 tarjetas del carrusel son los 6 primeros juegos de `GAMES`, y al pulsar una navega a `/juegos/<id>`.
- [ ] EXPLORAR JUEGOS, VER TODOS LOS JUEGOS e INSERTAR MONEDA navegan a `/juegos`; CREAR CUENTA y EMPEZAR GRATIS a `/auth`; VER SALÓN a `/salon`.
- [ ] `/juegos` muestra las 8 tarjetas, el buscador y los chips con el mismo comportamiento que la antigua `/`.
- [ ] Las secciones con `.reveal` empiezan ocultas y reciben `.in` al entrar en el viewport; con JS desactivado o sin `IntersectionObserver` el contenido es visible.
- [ ] La nav muestra "Inicio" activo en `/`, "Biblioteca" activo en `/juegos`, `/juegos/*` y `/juegos/*/jugar`, y "Salón de la Fama" activo en `/salon`; nunca dos activos a la vez.
- [ ] El logo lleva a `/`.
- [ ] Tras iniciar sesión o pulsar JUGAR COMO INVITADO se llega a `/juegos`.
- [ ] VOLVER AL VAULT (detalle y reproductor) y VOLVER A LA BIBLIOTECA (salón) llevan a `/juegos`; el botón de `not-found` lleva a `/`. JUGAR DE NUEVO no navega: reinicia la partida, como en la SPEC 01.
- [ ] Los puntajes del home usan `toLocaleString("es-ES")` (ej. `+184.220`, `312.840`); los de 4 cifras no llevan separador (`+7820`), como en la SPEC 01.
- [ ] La barra de cada fila de TOP JUGADORES mide 100 %, 84 %, 68 %, 52 % y 36 %, y las 3 primeras filas llevan las clases `top1`, `top2` y `top3`.
- [ ] En ancho < 768 px el home no genera scroll horizontal y el panel móvil de la nav incluye "Inicio".
- [ ] `app/globals.css` no contiene reglas de `ABOUT PAGE` ni `GAMEPAD`, y las pantallas de la SPEC 01 se ven igual que antes.
- [ ] No hay dependencias nuevas en `package.json` ni código de juegos.

## Decisiones tomadas y descartadas

- **Sí:** el home en `/` y la biblioteca en `/juegos`. Coherente con `/juegos/[id]` y con el nav del diseño (Inicio, Biblioteca).
- **No:** biblioteca en `/biblioteca`. Funciona igual, pero mezcla español y la ruta `/juegos/[id]` ya existente.
- **No:** home en `/inicio`. Dejaría la biblioteca como raíz y contradice el diseño.
- **Sí:** solo el home en esta spec. Acerca de + Contacto es una pantalla distinta con su propio formulario y estado.
- **No:** incluir Acerca de. Haría la spec más grande y mezcla dos áreas; va en la SPEC 03.
- **Sí:** post-login e invitado llevan a `/juegos`. Quien entra viene a jugar, no a ver la landing de nuevo.
- **No:** mandar todo lo que iba a `/` al home. Es menos código, pero deja al usuario recién logueado en la landing.
- **Sí:** datos mock tipados en `lib/home.ts`. Consistente con `lib/games.ts` y listo para cambiarlo por datos reales.
- **No:** literales dentro de los componentes. Sin tipos y más difícil de reemplazar.
- **Sí:** página de servidor con solo `Reveal` como componente cliente. Es lo único con estado y mantiene el JavaScript del cliente al mínimo.
- **No:** `useReveal` global con `document.querySelectorAll` como el prototipo. No es idiomático en React y falla con navegación del lado del cliente.
- **Sí:** copiar solo el CSS del home a `globals.css`. Mantiene el archivo acotado al alcance de la spec.
- **No:** copiar `styles.css` entero. Traería 800 líneas de gamepad y about sin uso.
- **Sí:** quitar "Acerca de" de la nav por ahora. Un enlace sin destino es peor que su ausencia.

## Riesgos identificados

| Riesgo | Mitigación |
| ------ | ---------- |
| Quedan enlaces a `/` que debían ir a `/juegos` | El paso 3 incluye una búsqueda con `rg` y el criterio de aceptación enumera todos los casos. |
| `.reveal` oculta el contenido si falla el JS o el observer | El estado oculto solo se aplica si `Reveal` ya montó; sin `IntersectionObserver` se añade `.in` al instante. |
| `cacheComponents` y las páginas de servidor | La página del home no usa datos dinámicos; consultar `node_modules/next/dist/docs/` antes del paso 7 si aparece un error de renderizado. |
| Clases de `HOME PAGE` chocan con las existentes (`.hero`, `.fade-in`) | Antes del paso 1, comparar nombres con `rg` y portar únicamente los bloques nuevos. |
| Textos "12+ JUEGOS" y "MILES DE PARTIDAS" no coinciden con los 8 juegos reales | Son copy de marketing del prototipo; se copian tal cual y no se calculan desde `GAMES`. |

## Qué **no** está en esta spec

- Página Acerca de y formulario de contacto.
- Datos reales de actividad o ranking.
- Autenticación real o cambios en `/auth`.
- Migración de estilos a Tailwind.
- Tests automatizados.
- Versión en otros idiomas.

Cada uno de estos puntos, si se aborda, va en su propia spec.
