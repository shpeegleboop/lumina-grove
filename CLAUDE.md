# Lumina Grove

## What Is This
A cozy bioluminescent forest gardening game. You tend a magical grove at night — planting glowing fungi, luminous flowers, and crystal formations. Creatures are attracted to your garden. Everything is dark and softly glowing. It's a game about cultivating light in darkness.

## Current State (Phase 1-2 + Audio DONE)
The core game is fully playable:
- Plant → grow → harvest → craft → discover loop works end-to-end
- 16 plants (procedurally drawn), 10 creatures (AI behaviors), 13 recipes, 12 resources
- Ambient particle system with motes, fireflies, spores
- Procedural audio (Web Audio API, no files): wind, crickets, pentatonic chimes, SFX
- localStorage auto-save every 30s
- All React UI panels: crafting, recipe book, creature log, settings
- Run with `npm run dev`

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
- **PixiJS 8.16.0** — 2D WebGL renderer (sprites, particles, glow)
- **React 19** — UI overlay (inventory, menus, crafting)
- **Vite 6** — Build tool
- **Tailwind CSS v4** — UI styling (`@tailwindcss/vite` plugin, NOT postcss)
- **Framer Motion** — UI panel animations
- **Web Audio API** — Procedural ambient audio + SFX (no Howler.js needed)
- **Lucide React** — UI icons

## Architecture
```
src/
├── game/              # Pure game logic (no React)
│   ├── Engine.js      # PixiJS app, layers, game loop, input handling
│   ├── Grove.js       # Grid math (8x6, cell↔pixel conversion)
│   ├── Plant.js       # Plant entity (growth, glow pulse, resource indicator)
│   ├── Creature.js    # CreatureManager + CreatureEntity (spawn, AI, wander)
│   ├── ParticleManager.js  # Custom particle system (250 cap, recycling)
│   ├── GlowEffect.js # Procedural plant textures + radial glow textures
│   ├── ResourceManager.js  # Resource collection + auto-collect
│   ├── Audio.js       # Procedural Web Audio (ambient + SFX)
│   └── data/          # Game data definitions
│       ├── plants.js  # 16 species with colors, growth times, resources
│       ├── creatures.js  # 10 types with attraction functions
│       └── recipes.js # 13 recipes + 12 resource definitions
├── components/        # React UI overlay
│   ├── GameCanvas.jsx # PixiJS↔React bridge (initRef guard pattern)
│   ├── TopBar.jsx     # Day counter, resources, audio toggle
│   ├── BottomBar.jsx  # Seed selector, water tool, menu buttons
│   ├── SidePanel.jsx  # Slide-in panel container (Framer Motion)
│   ├── CraftingPanel.jsx  # Resource combining UI
│   ├── RecipeBook.jsx # Discovered recipes grid
│   ├── CreatureLog.jsx # Creature collection tracker
│   ├── SettingsPanel.jsx  # Audio toggle, stats, reset
│   └── Toast.jsx      # Notification popups
├── hooks/
│   └── useGameState.js # Central state + localStorage persistence
├── App.jsx            # Root: wires engine ↔ state ↔ UI ↔ audio
├── main.jsx           # Entry (no StrictMode — PixiJS double-init issues)
└── index.css          # Tailwind v4 theme (void palette)
```

## Key Patterns
- **Engine init**: `new PIXI.Application()` then `await app.init({...})` (v8 pattern)
- **Bridge**: GameCanvas.jsx uses `initRef` guard, callbacks wired via useEffect
- **Glow**: Additive-blend radial gradient sprites (NOT GlowFilter — performance)
- **Graphics API**: `.circle().fill()` style (v8), blend modes as strings (`'add'`)
- **Audio**: Starts on first user interaction (browser autoplay policy), pentatonic scale
- **No StrictMode**: Removed to prevent PixiJS double-init in dev

## Critical Build Lessons
- Tailwind v4: use `@tailwindcss/vite` plugin, NOT postcss
- After `npm install`, rollup native module can vanish. Fix: `mv node_modules node_modules_old && npm install`
- Inline object props `{{ }}` in React cause infinite useEffect loops. Use `initRef` guards.
- Canvas 2D `roundRect` replaced with `fillRect` for broader compat
- PixiJS chunk (608KB) warning is expected, not an issue

## What's Next (Phase 3-4)
Pick up from `technical_plan.md` Phase 3 and 4:

### Phase 3 — Creatures & Discovery (Magic)
- [ ] More creature entrance/exit animations (fade from edges)
- [ ] Stardust resource dropping from creature visits
- [ ] Per-plant-type unique particle effects (crystal sparkle, ember float)
- [ ] Grove expansion: unlock more rows/columns with resources
- [ ] Creature silhouettes in log for undiscovered ones (already partially done)

### Phase 4 — Polish & Delight (Cozy)
- [ ] Decorations system (stone paths, ponds, lanterns — craftable, placeable)
- [ ] Background parallax art polish (more depth layers)
- [ ] Tutorial/onboarding (first 2 minutes guided)
- [ ] Visual polish: vignette overlay, subtle bloom, color grading
- [ ] Day/night variation (slightly different tinting over time)
- [ ] Tooltip component: hover anything for description
- [ ] `vite-plugin-singlefile` for single HTML distribution
- [ ] Consider Tauri 2 wrapping for desktop app

### Gameplay Tweaks to Consider
- Right-click to uproot plants (return partial resources)
- Growth speed feels good? May need tuning after playtesting
- Creature spawn rates may need balancing
- Recipe discovery UX — maybe hint system for stuck players
