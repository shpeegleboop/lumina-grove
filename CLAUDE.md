# Lumina Grove

## What Is This
A cozy bioluminescent forest gardening game. You tend a magical grove at night — planting glowing fungi, luminous flowers, and crystal formations. Creatures are attracted to your garden. Everything is dark and softly glowing. It's a game about cultivating light in darkness.

## User Context
- Molecular biologist, no CS background
- Loves dark themes, polished UI, "pleasing to the eyes and cozy"
- Runs Claude Code in Docker (this container), builds with a second Claude Code on host
- GitHub: shpeegleboop
- Previously built: LLM Explorer (flashcards), Shpeegle Reader (epub reader)
- All use dark void aesthetic with purple/crimson accents

## Design Documents
- `game_design.md` — Full game design document (mechanics, content, progression)
- `technical_plan.md` — Stack, architecture, phased implementation workflow

## Stack
- **PixiJS 8** — 2D WebGL renderer (sprites, particles, glow filters)
- **React 19** — UI overlay (inventory, menus, crafting)
- **Vite 7** — Build tool
- **Tailwind CSS v4** — UI styling (`@tailwindcss/vite` plugin, NOT postcss)
- **Framer Motion** — UI panel animations
- **Howler.js** — Ambient audio (optional polish phase)
- **Lucide React** — UI icons

## Critical Build Lessons
- Tailwind v4: use `@tailwindcss/vite` plugin
- After `npm install`, rollup native module vanishes. Fix: `mv node_modules node_modules_old && npm install`
- Inline object props `{{ }}` in React cause infinite useEffect loops. Use `initRef` guards.
- Tauri 2 (if wrapping later): `title` in `app.windows[]` only, need icons in src-tauri/icons/

## Build Strategy
- Web-first (Vite dev server + build), can wrap in Tauri later
- Single `vite-plugin-singlefile` build also viable for distribution
- Phase 1-2 should feel like a complete game. Phase 3-4 are bonus polish.
