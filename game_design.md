# Lumina Grove — Game Design Document

## Elevator Pitch
Tend a bioluminescent forest garden in eternal twilight. Plant glowing mushrooms, crystalline flowers, and luminous moss. Watch creatures drift in. Craft new seeds from gathered resources. Build the most beautiful grove you can. No enemies, no timer, no stress — just light growing in darkness.

---

## Visual Identity

This game's identity IS its visuals. Everything serves the core aesthetic: **soft light against deep darkness**.

### Color Palette
- **Background**: Deep void black (#07070a) fading to dark navy at horizon
- **Teal Glow**: #4adeab, #2dd4a0 — mushrooms, mosses, ferns
- **Purple Glow**: #a78bfa, #8b5cf6 — flowers, crystals, rare plants
- **Warm Gold**: #fbbf24, #f59e0b — fireflies, lantern plants, pollen
- **Soft Pink**: #f472b6, #ec4899 — blossoms, rare flowers
- **Ice Blue**: #67e8f9, #22d3ee — frost plants, crystal formations
- **Deep Crimson**: #f87171 — ember moss, warm accents
- **White**: #f4f4fa — moonlight, star particles, sprites

### Visual Effects
- **Glow**: Every living thing has a soft radial glow (PixiJS GlowFilter or manual radial gradients)
- **Pulsing**: Plants "breathe" — their glow intensity oscillates slowly (2-4 second cycles, sine wave)
- **Particles**: Ambient floating particles everywhere — spores, pollen, tiny light motes
- **Fireflies**: Wandering point lights with gentle trail effects
- **Dew/Rain**: Occasional dew drops that catch light, gentle rain with splash particles
- **Depth**: 2-3 parallax layers (background trees/mountains, midground grove, foreground grass/particles)

### Art Style
- **Illustrated 2D** — Not pixel art. Soft, painterly sprites with clean edges.
- Think Hollow Knight's backgrounds meets Stardew Valley's warmth
- Plants should look organic, slightly abstract, clearly magical
- Sprites can be simple shapes with good color/glow — complexity comes from layering and effects

---

## Core Gameplay Loop

```
Plant Seeds → Tend Garden → Gather Resources → Craft New Seeds → Plant More
                  ↓                                    ↓
          Attract Creatures ←──────────── Unlock New Species
```

### 1. Planting
- Click an empty cell in your grove grid
- Choose a seed from your inventory
- Seed is placed, begins growing immediately
- Grid is ~8x6 cells (48 planting spots), expandable later

### 2. Growing
- Plants grow through 3 stages: **Seed → Sprout → Full Bloom**
- Each stage takes real time (30s → 60s → 90s for basic plants, longer for rare ones)
- Growth is visible — the sprite gradually transforms
- Full bloom plants glow brighter and produce resources

### 3. Tending
- **Water**: Click a plant to water it (speeds growth by 2x for 30 seconds, visual splash effect)
- **Harvest Resources**: Click mature plants to collect resources (non-destructive, plants keep growing)
- **Remove**: Long-press or right-click to uproot a plant (returns partial resources)

### 4. Resource Gathering
- Mature plants passively generate resources over time (shown as tiny floating icons)
- Click to collect, or they auto-collect after a while
- Different plants produce different resources

### 5. Crafting
- Open the crafting panel
- Combine 2-3 resources to discover new seed types
- Recipes are hidden — experiment to discover them
- Discovered recipes are saved in your Recipe Book
- Some recipes produce decorations or upgrades instead of seeds

### 6. Creature Attraction
- Different plant combinations attract different creatures
- Creatures appear as ambient visitors — they don't need to be fed or managed
- Having creatures visit boosts resource generation
- Creature log tracks which you've seen

---

## Content

### Plants (16 species, unlocked progressively)

**Starter Plants (available from start):**
| Plant | Glow Color | Resource | Growth Time | Notes |
|-------|-----------|----------|-------------|-------|
| Moonbloom | White-blue | Moonlight Dew | 90s | Simple flower, gentle pulse |
| Ember Moss | Warm orange | Ember Dust | 60s | Carpet-like, spreads visually |
| Starshroom | Gold | Spore Dust | 75s | Classic mushroom, warm glow |

**Tier 2 (crafted from starter resources):**
| Plant | Glow Color | Resource | Recipe |
|-------|-----------|----------|--------|
| Crystal Fern | Teal | Crystal Shard | 2 Moonlight Dew + 1 Spore Dust |
| Twilight Lily | Purple | Twilight Nectar | 2 Ember Dust + 1 Moonlight Dew |
| Dewbell | Soft cyan | Pure Dew | 1 Moonlight Dew + 1 Crystal Shard |
| Whisper Vine | Green | Vine Silk | 2 Spore Dust + 1 Ember Dust |

**Tier 3 (crafted from Tier 2 resources):**
| Plant | Glow Color | Resource | Recipe |
|-------|-----------|----------|--------|
| Prism Rose | Rainbow shift | Prism Petal | 2 Twilight Nectar + 1 Crystal Shard |
| Nightcap Giant | Deep purple | Shadow Essence | 3 Spore Dust + 1 Twilight Nectar |
| Lantern Pod | Warm amber | Lantern Oil | 2 Vine Silk + 1 Ember Dust |
| Aurora Grass | Shifting green-purple | Aurora Thread | 1 Pure Dew + 1 Prism Petal |

**Tier 4 — Legendary (rare recipes, special requirements):**
| Plant | Glow Color | Special |
|-------|-----------|---------|
| Starweaver | Constellation pattern | Attracts Wisps |
| Sunstone Bloom | Bright warm gold | Lights up entire grove |
| Void Orchid | Deep purple-black with bright edges | Rarest, most beautiful |
| Frost Crown | Ice blue crystalline | Spawns ice particle effects |
| Heartwood Tree | Warm pulsing crimson | Large, takes 4 cells, centerpiece |

### Creatures (10 types)

| Creature | Attracted By | Behavior | Rarity |
|----------|-------------|----------|--------|
| Firefly Swarm | Any warm-glow plants (3+) | Float around grove, cluster near light | Common |
| Moon Moth | Moonbloom (2+) | Gentle fluttering, lands on flowers | Common |
| Crystal Beetle | Crystal Fern (2+) | Crawls along ground, iridescent shell | Uncommon |
| Dew Snail | Dewbell (2+) | Slow crawl, leaves glowing trail | Uncommon |
| Star Frog | Starshroom (3+) | Sits on mushrooms, occasional croak | Uncommon |
| Night Butterfly | Twilight Lily + Prism Rose | Elegant flight pattern | Rare |
| Lantern Bug | Lantern Pod (2+) | Carries tiny light, flies in patterns | Rare |
| Grove Sprite | 8+ different plant species | Tiny floating light, dances around | Rare |
| Ancient Moth | Nightcap Giant + Heartwood | Large, majestic, slow wing beats | Very Rare |
| Wisp | 12+ plants, all tiers represented | Ethereal orb of shifting light | Legendary |

### Resources (12 types)
**Basic**: Moonlight Dew, Ember Dust, Spore Dust
**Tier 2**: Crystal Shard, Twilight Nectar, Pure Dew, Vine Silk
**Tier 3**: Prism Petal, Shadow Essence, Lantern Oil, Aurora Thread
**Special**: Stardust (from creature visits, used for legendary recipes)

### Decorations (crafted, non-functional but pretty)
- Stone Path tiles
- Small pond (reflective surface, ripple effect)
- Hanging lanterns (warm glow, sway animation)
- Moss-covered rocks
- Tiny bridge
- Moonstone pillar (soft white glow)

---

## Progression

### Early Game (0-10 minutes)
- Tutorial: plant your first Moonbloom
- Learn to water and harvest
- Plant the 3 starter types
- First fireflies appear
- Discover first Tier 2 recipe

### Mid Game (10-30 minutes)
- Unlock most Tier 2 plants
- See 4-5 creature types
- Start crafting decorations
- Grove starts looking lush
- Discover Tier 3 recipes

### Late Game (30-60 minutes)
- Complete Tier 3 collection
- Hunt for legendary recipes
- Attract rare creatures
- Design your ideal grove layout
- Go for full creature log completion

### Endgame
- All plants discovered
- All creatures seen
- Perfect grove design
- It's a zen sandbox at this point — rearrange, experiment, enjoy

---

## UI Layout

```
┌──────────────────────────────────────────────┐
│  🌙 Lumina Grove    Day 12    💧42  ✨18  🌿7 │  ← Top bar (title, day, resources)
├──────────────────────────────────────────────┤
│                                              │
│                                              │
│            [  Game Canvas  ]                 │  ← PixiJS canvas (grove view)
│            [  (PixiJS)     ]                 │
│                                              │
│                                              │
├──────────────────────────────────────────────┤
│  [🌱][🍄][🌸][💎]  |  [📖][🦋][⚗️][⚙️]    │  ← Bottom bar (seeds | menus)
└──────────────────────────────────────────────┘
```

- **Top Bar**: Game title, day counter, key resource counts
- **Canvas**: The grove itself, interactive (click to plant, click to harvest)
- **Bottom Bar Left**: Seed quick-select (click to choose what to plant next)
- **Bottom Bar Right**: Recipe Book, Creature Log, Crafting, Settings
- **Side Panels**: Slide in from right for Recipe Book, Creature Log, Crafting
- **Tooltip**: Hover over anything for info

---

## Audio Direction (Nice-to-Have)

- **Ambient**: Gentle night forest soundscape (crickets, distant water, wind)
- **Music**: Soft piano or harp, very minimal, looping
- **SFX**: Soft chime on planting, water splash on watering, sparkle on harvest, gentle ping on discovery
- **Creature sounds**: Very subtle — moth wing flutter, frog croak, firefly buzz
- Keep everything quiet and non-intrusive. The sound should feel like background nature.

---

## Iteration Notes

### Iteration 1 — "Does the core loop feel good?"
Focus: Planting → Growing → Harvesting. Just 3 plants, no crafting.
Question: Is it satisfying to watch things grow and glow?

### Iteration 2 — "Is discovery compelling?"
Focus: Add crafting. Hidden recipes. 7 plants total.
Question: Do players want to experiment to find new recipes?

### Iteration 3 — "Is the grove beautiful?"
Focus: Creatures, decorations, particle polish.
Question: Do players want to screenshot their grove and show people?

### Final — "Is it cozy?"
Focus: Audio, tutorial, pacing, final visual polish.
Question: Could you play this before bed and feel relaxed?
