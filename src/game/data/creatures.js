// All 10 creature types
export const CREATURES = {
  firefly_swarm: {
    id: 'firefly_swarm',
    name: 'Firefly Swarm',
    rarity: 'common',
    color: 0xfbbf24,
    colorHex: '#fbbf24',
    behavior: 'swarm', // cluster of small lights
    speed: 0.8,
    size: 3, // particle count for swarm
    description: 'A warm cloud of golden fireflies. They cluster near the warmest glowing plants.',
    attractedBy: (grove) => {
      // Any 3+ warm-glow plants (ember_moss, starshroom, lantern_pod)
      const warm = ['ember_moss', 'starshroom', 'lantern_pod', 'sunstone_bloom'];
      const count = grove.filter(p => warm.includes(p.plantId) && p.stage === 2).length;
      return count >= 3 ? 0.6 : count >= 2 ? 0.2 : 0;
    },
  },
  moon_moth: {
    id: 'moon_moth',
    name: 'Moon Moth',
    rarity: 'common',
    color: 0xaaccff,
    colorHex: '#aaccff',
    behavior: 'flutter', // gentle fluttering
    speed: 0.5,
    size: 1,
    description: 'A delicate moth with wings like moonlight. Drawn to the glow of Moonblooms.',
    attractedBy: (grove) => {
      const count = grove.filter(p => p.plantId === 'moonbloom' && p.stage === 2).length;
      return count >= 2 ? 0.5 : count >= 1 ? 0.1 : 0;
    },
  },
  crystal_beetle: {
    id: 'crystal_beetle',
    name: 'Crystal Beetle',
    rarity: 'uncommon',
    color: 0x4adeab,
    colorHex: '#4adeab',
    behavior: 'crawl', // ground movement
    speed: 0.3,
    size: 1,
    description: 'An iridescent beetle with a crystalline shell. Crawls among the Crystal Ferns.',
    attractedBy: (grove) => {
      const count = grove.filter(p => p.plantId === 'crystal_fern' && p.stage === 2).length;
      return count >= 2 ? 0.4 : 0;
    },
  },
  dew_snail: {
    id: 'dew_snail',
    name: 'Dew Snail',
    rarity: 'uncommon',
    color: 0x67e8f9,
    colorHex: '#67e8f9',
    behavior: 'crawl',
    speed: 0.15,
    size: 1,
    description: 'A tiny luminescent snail that leaves a glowing trail. Loves dewdrop plants.',
    attractedBy: (grove) => {
      const count = grove.filter(p => p.plantId === 'dewbell' && p.stage === 2).length;
      return count >= 2 ? 0.4 : 0;
    },
  },
  star_frog: {
    id: 'star_frog',
    name: 'Star Frog',
    rarity: 'uncommon',
    color: 0xfbbf24,
    colorHex: '#fbbf24',
    behavior: 'hop', // sits, occasional hops
    speed: 0.4,
    size: 1,
    description: 'A small golden frog that perches on mushroom caps. Occasionally croaks softly.',
    attractedBy: (grove) => {
      const count = grove.filter(p => p.plantId === 'starshroom' && p.stage === 2).length;
      return count >= 3 ? 0.4 : count >= 2 ? 0.15 : 0;
    },
  },
  night_butterfly: {
    id: 'night_butterfly',
    name: 'Night Butterfly',
    rarity: 'rare',
    color: 0xa78bfa,
    colorHex: '#a78bfa',
    behavior: 'flutter',
    speed: 0.6,
    size: 1,
    description: 'An elegant butterfly with deep purple wings. Only appears where Twilight Lilies and Prism Roses grow together.',
    attractedBy: (grove) => {
      const hasLily = grove.some(p => p.plantId === 'twilight_lily' && p.stage === 2);
      const hasRose = grove.some(p => p.plantId === 'prism_rose' && p.stage === 2);
      return hasLily && hasRose ? 0.35 : 0;
    },
  },
  lantern_bug: {
    id: 'lantern_bug',
    name: 'Lantern Bug',
    rarity: 'rare',
    color: 0xfde68a,
    colorHex: '#fde68a',
    behavior: 'fly', // flies in patterns carrying light
    speed: 0.7,
    size: 1,
    description: 'A small bug that carries a tiny lantern. Flies in mesmerizing patterns around Lantern Pods.',
    attractedBy: (grove) => {
      const count = grove.filter(p => p.plantId === 'lantern_pod' && p.stage === 2).length;
      return count >= 2 ? 0.3 : 0;
    },
  },
  grove_sprite: {
    id: 'grove_sprite',
    name: 'Grove Sprite',
    rarity: 'rare',
    color: 0xf4f4fa,
    colorHex: '#f4f4fa',
    behavior: 'dance', // tiny floating light that dances
    speed: 1.0,
    size: 1,
    description: 'A tiny spirit of the grove. Only appears in gardens with great diversity.',
    attractedBy: (grove) => {
      const species = new Set(grove.filter(p => p.stage === 2).map(p => p.plantId));
      return species.size >= 8 ? 0.3 : species.size >= 6 ? 0.1 : 0;
    },
  },
  ancient_moth: {
    id: 'ancient_moth',
    name: 'Ancient Moth',
    rarity: 'very_rare',
    color: 0x8b5cf6,
    colorHex: '#8b5cf6',
    behavior: 'flutter',
    speed: 0.3,
    size: 2, // large
    description: 'A majestic moth with enormous glowing wings. An ancient guardian of the forest.',
    attractedBy: (grove) => {
      const hasGiant = grove.some(p => p.plantId === 'nightcap_giant' && p.stage === 2);
      const hasTree = grove.some(p => p.plantId === 'heartwood_tree' && p.stage === 2);
      return hasGiant && hasTree ? 0.2 : 0;
    },
  },
  wisp: {
    id: 'wisp',
    name: 'Wisp',
    rarity: 'legendary',
    color: 0xf4f4fa,
    colorHex: '#f4f4fa',
    behavior: 'drift', // ethereal orb of shifting light
    speed: 0.4,
    size: 1,
    description: 'An ethereal orb of shifting light. The rarest visitor. Appears only in the most magnificent groves.',
    attractedBy: (grove) => {
      const bloomed = grove.filter(p => p.stage === 2);
      const tiers = new Set(bloomed.map(p => {
        const tierMap = { moonbloom: 1, ember_moss: 1, starshroom: 1, crystal_fern: 2, twilight_lily: 2, dewbell: 2, whisper_vine: 2, prism_rose: 3, nightcap_giant: 3, lantern_pod: 3, aurora_grass: 3, starweaver: 4, sunstone_bloom: 4, void_orchid: 4, frost_crown: 4, heartwood_tree: 4 };
        return tierMap[p.plantId] || 0;
      }));
      const species = new Set(bloomed.map(p => p.plantId));
      return species.size >= 12 && tiers.size >= 3 ? 0.15 : 0;
    },
  },
};

export const CREATURE_LIST = Object.values(CREATURES);

export function getCreature(id) {
  return CREATURES[id];
}
