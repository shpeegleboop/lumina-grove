# Lumina Grove — Technical Implementation Plan

## Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Game Renderer | PixiJS 8 | WebGL 2D rendering, built-in particle system, GlowFilter, sprite batching. Handles hundreds of glowing particles at 60fps. |
| UI Framework | React 19 | Menus, panels, inventory, modals. Proven, fast, component-based. |
| UI Styling | Tailwind CSS v4 | Consistent with all other projects. Dark theme. `@tailwindcss/vite` plugin. |
| UI Animation | Framer Motion | Slide panels, button feedback, toast notifications. |
| Icons | Lucide React | Consistent with other projects. |
| Build | Vite 7 | Fast, proven, works with PixiJS and React. |
| Audio (opt) | Howler.js | Simple, reliable web audio. Only if we get to polish phase. |
| Distribution | vite-plugin-singlefile OR Tauri 2 | Single HTML for easy sharing, Tauri for native app later. |

## Project Structure

```
/workspace/lumina-grove/
├── CLAUDE.md
├── game_design.md
├── technical_plan.md
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx                 — React entry point
│   ├── App.jsx                  — Root component, manages game/UI state
│   ├── index.css                — Tailwind v4 theme (dark void palette)
│   │
│   ├── game/                    — Pure game logic (no React)
│   │   ├── Engine.js            — PixiJS app setup, game loop (ticker)
│   │   ├── Grove.js             — Grid state, plant placement/removal
│   │   ├── Plant.js             — Plant entity (growth stages, glow, animation)
│   │   ├── Creature.js          — Creature entity (movement AI, attraction logic)
│   │   ├── ParticleManager.js   — Ambient particles (spores, motes, fireflies)
│   │   ├── GlowEffect.js       — Glow rendering utilities (radial gradients, filters)
│   │   ├── ResourceManager.js   — Resource generation, collection, totals
│   │   └── data/
│   │       ├── plants.js        — Plant definitions (name, colors, glow, growth times, resource)
│   │       ├── creatures.js     — Creature definitions (name, attracted by, behavior, rarity)
│   │       └── recipes.js       — Crafting recipes (ingredients → result)
│   │
│   ├── components/              — React UI components
│   │   ├── GameCanvas.jsx       — PixiJS canvas mount point, React↔PixiJS bridge
│   │   ├── TopBar.jsx           — Day counter, resource display
│   │   ├── BottomBar.jsx        — Seed selector, menu buttons
│   │   ├── SidePanel.jsx        — Slide-in container for panels
│   │   ├── RecipeBook.jsx       — Discovered recipes grid
│   │   ├── CreatureLog.jsx      — Creature collection tracker
│   │   ├── CraftingPanel.jsx    — Combine resources UI
│   │   ├── Tooltip.jsx          — Hover info tooltip
│   │   └── Tutorial.jsx         — First-time onboarding
│   │
│   └── hooks/
│       ├── useGameState.js      — Central game state (grove, inventory, unlocks)
│       └── useSaveLoad.js       — localStorage persistence, auto-save
```

## Architecture: React ↔ PixiJS Bridge

This is the trickiest part. PixiJS manages its own render loop. React manages UI state. They need to communicate.

### Pattern: Ref-Based Bridge

```jsx
// GameCanvas.jsx
function GameCanvas({ gameState, onPlant, onHarvest, selectedSeed }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  // Init PixiJS once
  useEffect(() => {
    const engine = new Engine(canvasRef.current);
    engineRef.current = engine;

    // PixiJS → React: game events
    engine.on('cellClicked', (x, y) => {
      if (selectedSeed) onPlant(x, y, selectedSeed);
    });
    engine.on('plantClicked', (plantId) => {
      onHarvest(plantId);
    });

    return () => engine.destroy();
  }, []);

  // React → PixiJS: sync state
  useEffect(() => {
    engineRef.current?.syncGrove(gameState.grove);
  }, [gameState.grove]);

  useEffect(() => {
    engineRef.current?.setCursorSeed(selectedSeed);
  }, [selectedSeed]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}
```

### Key Principles
1. **Engine is created once** (initRef pattern — we learned this the hard way)
2. **React owns state**, PixiJS renders it
3. **Events flow up** (PixiJS emits events → React handles them → state updates → PixiJS re-syncs)
4. **Never pass React state as PixiJS constructor args** (causes re-init loops)

## Rendering Architecture

### Layers (back to front)
1. **Background** — Static gradient (dark navy → void black), maybe distant trees/mountains
2. **Ground** — Grid cells, soil texture, placed decorations
3. **Plants** — Plant sprites at their grid positions, with glow
4. **Creatures** — Moving creature sprites
5. **Particles** — Floating ambient particles (spores, motes, fireflies)
6. **Foreground** — Occasional foreground grass/leaves for depth
7. **UI Overlay** — React-rendered HTML on top of canvas

### Glow Implementation

Option A: **PixiJS GlowFilter** on each plant sprite
- Pros: Easy, built-in
- Cons: Can be expensive with many plants (one filter per sprite)

Option B: **Additive blending with radial gradient sprites**
- Each plant has a "glow sprite" behind it (circular radial gradient, transparent edges)
- Use `BLEND_MODES.ADD` for the glow layer
- Pros: Very performant, beautiful soft glows, easy to customize color/size
- Cons: More setup

**Recommendation: Option B.** It's more performant and gives us more control. Each plant has:
- A glow sprite (radial gradient circle, additive blend)
- A main sprite (the plant image)
- The glow sprite pulses in opacity/scale (sine wave, offset per plant for variety)

### Particle System

Simple custom particle system (no need for PixiJS's @pixi/particle-emitter):

```js
class Particle {
  constructor(x, y, color, size, lifetime) { ... }
  update(dt) {
    this.age += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.alpha = 1 - (this.age / this.lifetime);
    // Gentle sine wave drift
    this.x += Math.sin(this.age * 2) * 0.3;
  }
}

class ParticleManager {
  constructor(container) { ... }
  emit(x, y, config) { /* spawn particles */ }
  update(dt) { /* update all, remove dead */ }
}
```

Particle types:
- **Ambient motes**: Tiny white/teal dots, float upward slowly, fade out. Always present.
- **Spores**: Larger, colored, emit from mature plants. Drift with slight wind.
- **Firefly**: Bright point + small trail, wander in sine-wave paths.
- **Harvest sparkle**: Burst of particles when collecting resources.
- **Water splash**: Small blue particles when watering.

### Growth Animation

Plants grow through stages using sprite swapping + scale tweening:

```
Seed (tiny, dim glow) → Sprout (small, growing glow) → Full (normal size, bright glow)
```

Between stages, briefly scale up, flash brighter, then settle. Satisfying visual feedback.

## Game State Structure

```js
const gameState = {
  day: 1,                          // Current day
  grove: {
    width: 8,
    height: 6,
    cells: [                        // 2D array
      [null, { plantId: 'moonbloom', stage: 2, plantedAt: 12345, wateredUntil: 0 }, ...]
    ],
    decorations: [
      { type: 'stone-path', x: 3, y: 5 }
    ],
  },
  inventory: {
    seeds: { moonbloom: 5, ember_moss: 3, starshroom: 2 },
    resources: { moonlight_dew: 12, ember_dust: 8, spore_dust: 15 },
  },
  discovered: {
    recipes: ['crystal_fern', 'twilight_lily'],  // IDs of discovered recipes
    creatures: ['firefly', 'moon_moth'],          // IDs of seen creatures
    plants: ['moonbloom', 'ember_moss', 'starshroom', 'crystal_fern'],
  },
  settings: {
    musicVolume: 0.5,
    sfxVolume: 0.7,
  },
};
```

## Save System

- **Auto-save**: Every 30 seconds, write `gameState` to `localStorage`
- **Key**: `'lumina-grove-save'`
- **Load**: On mount, check for existing save. If found, restore. If not, init new game.
- **Reset**: Settings menu has "New Grove" button (with confirmation)

## Implementation Phases

### Phase 1: Canvas & Core Planting (Foundation)
**Goal**: Dark canvas with a grid. Click to place glowing circles. Watch them pulse.

Steps:
1. `npm create vite@latest` → React + Tailwind v4 + PixiJS
2. Create Engine.js: init PixiJS Application, dark background, render loop
3. Create GameCanvas.jsx: mount PixiJS to a canvas element
4. Create Grove.js: 8x6 grid, click detection (which cell was clicked?)
5. Create Plant.js: draw a colored circle with radial gradient glow, pulsing animation
6. Wire up: click cell → place plant → see glowing circle appear
7. Add 3 plant types with different glow colors
8. Add growth stages (size + brightness change over time)
9. Add ambient particles (floating motes)
10. Create TopBar.jsx and BottomBar.jsx (static layout, seed selector)

**Deliverable**: A dark screen with glowing, pulsing plants that grow when planted. Beautiful enough to screenshot.

### Phase 2: Resources & Crafting (Core Loop)
**Goal**: Plants produce resources. Resources can be crafted into new seeds.

Steps:
1. ResourceManager.js: mature plants generate resources on a timer
2. Floating resource icons above plants (tiny colored dots that drift up)
3. Click to collect resources, sparkle particle burst
4. Resource counts in TopBar
5. CraftingPanel.jsx: UI to combine resources
6. recipes.js: define Tier 2 recipes (hidden until discovered)
7. Recipe discovery animation (flash, confetti particles, toast notification)
8. RecipeBook.jsx: grid of discovered recipes
9. Watering mechanic: click plant → water splash → faster growth
10. Inventory UI in BottomBar: show available seeds

**Deliverable**: Complete core loop. Plant → grow → harvest → craft → plant new things. Addictive.

### Phase 3: Creatures & Discovery (Magic)
**Goal**: Creatures visit your grove. The grove feels alive.

Steps:
1. creatures.js: define creature types with attraction rules
2. Creature.js: sprite + simple AI (wander, hover near plants, land occasionally)
3. Creature spawning: check grove composition, probabilistically spawn matching creatures
4. Creature entrance animation (fade in from edge, drift toward plants)
5. CreatureLog.jsx: collection tracker with silhouettes for unseen creatures
6. Tier 3 plants + recipes
7. Stardust resource (from creature visits)
8. Legendary plant recipes (require Stardust)
9. More particle effects per plant type (crystal sparkle, ember float, vine sway)
10. Grove expansion: unlock more rows/columns with resources

**Deliverable**: A living ecosystem. Plants glow, creatures visit, the grove feels magical.

### Phase 4: Polish & Delight (Cozy)
**Goal**: Make it feel finished. The kind of game you play before bed.

Steps:
1. Decorations: stone paths, ponds, lanterns, rocks (craftable, placeable)
2. Background art: distant trees, mountains, stars, moon
3. Parallax scrolling for depth
4. Tutorial / onboarding (first 2 minutes guided)
5. Audio: ambient nature loop, gentle music, SFX (Howler.js)
6. Visual polish: vignette overlay, subtle bloom, color grading
7. Day counter + gentle day/night variation (slightly different tinting)
8. Tooltip component: hover anything for description
9. Settings panel: volume, reset grove
10. Single-file build for distribution (vite-plugin-singlefile)

**Deliverable**: A complete, polished, cozy game you'd put on itch.io.

## Performance Considerations

- **Particle budget**: Cap at ~200 active particles. Recycle old ones.
- **Glow sprites**: Pre-render radial gradient to a texture once, reuse for all plants
- **Creature AI**: Simple state machine, update every 100ms not every frame
- **Resource icons**: Pool and recycle floating resource sprites
- **Canvas size**: Match window size, use PixiJS resolution scaling for retina

## Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| PixiJS doesn't work in Tauri WebView2 | Test early. Fallback: Canvas2D API (still beautiful, just more manual) |
| Too many glow filters kill performance | Use additive-blend gradient sprites instead of filters |
| Rollup native module bug | Known fix: `mv node_modules node_modules_old && npm install` |
| Scope creep | Phase 1-2 ARE the game. Phase 3-4 are bonus. Ship after Phase 2 if needed. |
| Inline prop re-render loops | Use initRef pattern for PixiJS engine. Never recreate engine. |

## Quick Start (for fresh session)

```bash
cd /workspace/lumina-grove
npm create vite@latest . -- --template react
npm install pixi.js @pixi/filter-glow framer-motion lucide-react
npm install -D @tailwindcss/vite tailwindcss
# Fix vite.config.js to use @tailwindcss/vite plugin
# Start building from Phase 1, Step 1
```
