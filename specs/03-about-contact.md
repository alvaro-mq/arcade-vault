# SPEC 03 — Página Acerca de + Contacto de Arcade Vault

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-10
> **Objetivo:** Portar a Next.js, con el aspecto y comportamiento exactos del prototipo, la pantalla Acerca de + Contacto de `resources/templates/home-about/about.jsx` como nueva ruta `/acerca-de`, enlazada desde la nav.

## Por qué existe esta spec

La SPEC 02 portó el home de `home-about/` y dejó fuera `about.jsx` (misión, tres highlights, divisor animado y formulario de contacto con terminal de éxito). Esta spec cierra esa pantalla y recupera el enlace "Acerca de" que la SPEC 02 quitó de la nav por no tener destino.

## Alcance

**Dentro:**

- Nueva ruta `app/acerca-de/page.tsx` (servidor) con la misma estructura y textos literales de `about.jsx`: hero "ACERCA DE ARCADE VAULT" con misión y 3 highlights (HEART, BROWSER, PLANT), divisor de píxeles parpadeantes, y sección "CONTÁCTANOS" con intro, 3 tips y formulario.
- Formulario de contacto como componente cliente `components/contact-form.tsx`: campos NOMBRE, CORREO ELECTRÓNICO y MENSAJE; envío **solo simulado**; terminal de éxito "VAULT-OS // TERMINAL" con el nombre en mayúsculas y botón ENVIAR OTRO MENSAJE que reinicia el formulario.
- Validación idéntica al prototipo: si falta nombre, correo o mensaje (tras `trim()`), el formulario tiembla 400 ms (`.shake`) y no envía. Sin mensajes de error por campo ni validación de formato de correo.
- Nav: enlace "Acerca de" a `/acerca-de` al final (tras "Salón de la Fama"), en desktop y panel móvil, activo con `pathname.startsWith("/acerca-de")`.
- Compactar la nav entre 841 y 960 px (`@media (min-width: 841px) and (max-width: 960px)` en `app/globals.css`) para que el cuarto enlace no provoque scroll horizontal.
- Iconos de los highlights como componente de servidor `components/about/highlight-icon.tsx` con los `<rect>` del prototipo.
- Reutilizar `components/home/reveal.tsx` para el divisor y la sección de contacto (sin duplicar el `IntersectionObserver`).
- Portar a `app/globals.css` el bloque `ABOUT PAGE` de `resources/templates/home-about/styles.css` (líneas 1071–1149 aprox.): `.about*`, `.highlight*`, `.about-divider`, `.div-*`, `@keyframes pxblink`, `.about-contact`, `.contact-*`, `@keyframes shake`, `.terminal-success`, `.term-*` y `.btn.press:active`.
- Metadata (`title`, `description`) de `/acerca-de`.

**Fuera de alcance (para futuras specs):**

- Envío real del mensaje: backend, Route Handler, correo, `localStorage` o cualquier persistencia.
- Validación de formato de correo, mensajes de error por campo, anti-spam o captcha.
- El CSS `GAMEPAD`, `Theme variants` y cualquier otro bloque no usado por esta pantalla.
- Enlace a Acerca de desde el footer.
- Migrar estilos a Tailwind.
- Tests automatizados.
- i18n: solo español.

## Modelo de datos

Esta feature no introduce datos persistentes ni claves de `localStorage`. Solo hay estado local del formulario y constantes de presentación dentro de la página:

```ts
// components/contact-form.tsx (estado local, no persiste)
interface ContactFields { name: string; email: string; msg: string }
// useState<ContactFields>        → valores de los campos
// useState<string | null>        → `sent`: nombre enviado, null = formulario visible
// useState<boolean>              → `shake`
```

```ts
// app/acerca-de/page.tsx (constantes del módulo, textos literales de about.jsx)
const HIGHLIGHTS: { icon: "HEART" | "BROWSER" | "PLANT"; text: string; color: "magenta" | "cyan" | "green" }[];
const TIPS: { label: string; led: "" | "y" | "m" }[]; // RESPUESTA EN 24-48H, SUGERENCIAS BIENVENIDAS, SIN SPAM, JAMÁS
```

Convenciones:

- Los textos se copian literalmente de `about.jsx`, incluido el "❤️" de HEART.
- Cada highlight lleva `transitionDelay: i * 80 ms`; cada píxel del divisor `animationDelay: i * 80 ms` (24 píxeles).
- El `sent` se muestra con `toUpperCase()`.

## Plan de implementación

1. Portar el CSS: añadir a `app/globals.css` el bloque `ABOUT PAGE` de `home-about/styles.css` sin tocar reglas existentes. Antes, comparar nombres con `rg` (`.field`, `.kicker`, `shake`, `blink`) y no duplicar nada que ya exista. Verificación: `npm run build` sin errores y las pantallas de las SPEC 01 y 02 se ven igual.
2. Crear `components/about/highlight-icon.tsx` con los 3 iconos SVG (`aria-hidden`). Verificación: `npx tsc --noEmit`.
3. Crear `components/contact-form.tsx` (cliente) con el estado, la validación con shake y la terminal de éxito. Verificación: `npm run lint`.
4. Crear `app/acerca-de/page.tsx` (servidor) con hero, highlights, divisor (`Reveal as="div"`), sección de contacto (`Reveal`) y `<ContactForm />`; envolver el contenido en `div.about.fade-in`. Añadir `metadata`. Verificación: `/acerca-de` coincide visualmente con `Arcade Vault.html`.
5. Actualizar `components/nav.tsx`: añadir `isAbout` y el enlace "Acerca de" tras "Salón de la Fama" en `.links` y en el panel móvil. Verificación: nunca dos enlaces activos a la vez.
6. Revisión final: `npm run build`, `npm run lint` y recorrido manual de la pantalla en ancho ≥ 1024 px y < 768 px.

## Criterios de aceptación

- [ ] `npm run build` y `npm run lint` terminan sin errores ni avisos de hidratación en la consola.
- [ ] `/acerca-de` muestra, en orden: "▸ ACERCA DE", título "ACERCA DE ARCADE VAULT", párrafo de misión, 3 highlights, el divisor, y la sección "▸ CONTACTO" / "CONTÁCTANOS" con 3 tips y el formulario.
- [ ] Los 3 highlights muestran el texto literal del prototipo con los colores magenta, cyan y verde, y su icono SVG.
- [ ] El divisor muestra 24 píxeles con parpadeo escalonado y barras laterales; el divisor y el contacto aparecen con la animación `.reveal` → `.in` al entrar en el viewport, y son visibles con JS desactivado o sin `IntersectionObserver`.
- [ ] Enviar el formulario con cualquier campo vacío o solo con espacios no envía y aplica `.shake` durante 400 ms.
- [ ] Con los 3 campos rellenos, el formulario se sustituye por la terminal "VAULT-OS // TERMINAL" con las líneas `[OK]` y "> MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, <NOMBRE EN MAYÚSCULAS>." con cursor parpadeante.
- [ ] ENVIAR OTRO MENSAJE vuelve al formulario con los 3 campos vacíos.
- [ ] El envío no hace ninguna petición de red ni escribe en `localStorage`.
- [ ] La nav muestra "Acerca de" tras "Salón de la Fama", activo solo en `/acerca-de`; el panel móvil también lo incluye.
- [ ] La nav sigue marcando un único enlace activo en `/`, `/juegos/*`, `/salon` y `/acerca-de`.
- [ ] En ancho < 900 px el bloque de contacto pasa a una columna, en < 820 px los highlights también, y no hay scroll horizontal.
- [ ] La nav no genera scroll horizontal entre 841 y 960 px en ninguna ruta.
- [ ] `app/globals.css` no contiene reglas `GAMEPAD` ni `Theme variants`, y las pantallas de las SPEC 01 y 02 se ven igual que antes.
- [ ] No hay dependencias nuevas en `package.json`.

## Decisiones tomadas y descartadas

- **Sí:** ruta `/acerca-de`. En español, coherente con `/juegos` y `/salon`, y con el texto de la nav.
- **No:** `/about` o `/contacto`. El primero rompe la convención de rutas; el segundo cubre solo la mitad de la pantalla.
- **Sí:** envío simulado, igual que el prototipo. Cumple "exactamente igual" y evita decidir backend o persistencia ahora.
- **No:** guardar en `localStorage` ni crear un Route Handler. Añaden superficie sin ningún uso visible; el envío real irá en una spec con backend.
- **Sí:** validación idéntica al prototipo (shake sin mensajes). Mantiene la fidelidad visual pedida.
- **No:** errores por campo. Se aleja del diseño original.
- **Sí:** "Acerca de" al final de la nav, en el orden del prototipo.
- **No:** solo en el footer. Se aleja del diseño.
- **Sí:** página de servidor con `ContactForm` y `Reveal` como únicos componentes cliente. Mínimo JavaScript en el cliente, como en la SPEC 02.
- **No:** `querySelectorAll(".reveal")` global como en `about.jsx`. Falla con navegación del lado del cliente.
- **Sí:** reutilizar `Reveal` de la SPEC 02 con `as="div"` en el divisor. Evita duplicar el observer.
- **Sí:** copiar solo el bloque `ABOUT PAGE` del CSS. Mantiene `globals.css` acotado a lo que se usa.
- **Sí:** compactar la nav (gaps y paddings) entre 841 y 960 px. Detectado al verificar los criterios: con 4 enlaces la nav desbordaba entre 841 y ~915 px en todas las páginas. Conserva el diseño del prototipo y no toca el comportamiento de las SPEC 01 y 02.
- **No:** ocultar el contador de créditos por debajo de ~960 px. Quita un elemento del diseño.
- **No:** subir el breakpoint del menú hamburguesa (hoy 840 px) a ~960 px. Cambiaría la nav de las SPEC 01 y 02 en tablets.

## Riesgos identificados

| Riesgo | Mitigación |
| ------ | ---------- |
| `Reveal` añade `.reveal` tras montar y el divisor/contacto parpadean en hidratación | El HTML del servidor sale visible y la clase se añade en el efecto, igual que en la SPEC 02. |
| Clases del bloque `ABOUT PAGE` chocan con las existentes (`.field`, `.btn.press`, `blink`) | El paso 1 compara con `rg` y porta solo lo que falta; `.field` ya existe y no se redefine. |
| El `setTimeout` del shake queda vivo tras desmontar el formulario | Guardar el id en un `ref` y limpiarlo en el cleanup de un `useEffect`. |
| `.contact-form` usa `textarea` y `.field` solo estiliza `input` | El CSS portado ya trae `.contact-form textarea`; verificar visualmente el foco y el `resize`. |
| El cuarto enlace de la nav desborda la barra entre 841 y ~915 px (visto en la verificación) | Regla `@media` que compacta `gap`, `padding` y `margin-left` de la nav en 841–960 px; verificado sin scroll horizontal de 1100 a 841 px en `/`, `/juegos`, `/salon`, `/auth` y `/acerca-de`. |
| `cacheComponents` y páginas de servidor | La página es estática y sin datos dinámicos; consultar `node_modules/next/dist/docs/` si aparece un error de renderizado. |

## Qué **no** está en esta spec

- Envío real de mensajes o backend.
- Validación avanzada del formulario.
- Enlace a Acerca de en el footer.
- Migración de estilos a Tailwind.
- Tests automatizados.
- Versión en otros idiomas.

Cada uno de estos puntos, si se aborda, va en su propia spec.
