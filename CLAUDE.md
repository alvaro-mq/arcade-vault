# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: a platform to play games online and compete for the highest scores (README is in Spanish). The project follows Spec Driven Design (`/spec` and `/spec-impl` skills, installed via `npx skills@latest add Klerith/fernando-skills`; guidance: https://github.com/Klerith/fernando-skills).

## Stack
- **React 19.2.4**
- **Tailwind CSS v4**
- **Typescript**

## Skills
Usa siempr /frontend-design para diseniar la interfaz de usuario


## Commands

Dependencies are not installed yet (`npm install` first). No test runner is configured.

- `npm run dev` — dev server (Next.js, Turbopack)
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)

## Architecture

Early stage: `app/` is still the untouched `create-next-app` scaffold (Next.js 16 App Router, React 19, TypeScript, Tailwind v4). `app/page.tsx` is the default boilerplate and `layout.tsx` still has the placeholder metadata.

`next.config.ts` enables `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`, and routes `*.css` through `@tailwindcss/turbopack` (Tailwind is wired via Turbopack rules, not PostCSS). `cacheComponents` changes Next's caching/dynamic-rendering semantics, so check the bundled Next 16 docs before writing data fetching code. Pages use the global `LayoutProps<"/">` / typed-routes helpers rather than hand-written prop types.

### `resources/templates/` — design reference to port

A standalone prototype of the UI (not part of the Next build): `Arcade Vault.html` loads the `.jsx` files with in-browser React and `styles.css` (950 lines). The files are concatenated-script style (note `useStateApp`-style renamed hooks to avoid global name collisions) and should be ported into proper Next.js components/routes, not imported directly.

- `app.jsx` — root: hash-based routing (`route` object JSON-encoded in `location.hash`), user in `localStorage["av_user"]`, scores appended to `localStorage["av_scores"]`
- Screens: `biblioteca` (game library), `detalle` (game detail), `reproductor` (game player), `salon` (leaderboard/hall of fame), `auth` (login), `nav`
- `data.jsx` — mock game/score data

Persistence in the prototype is client-only localStorage; there is no backend yet.
