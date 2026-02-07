import { useState, useCallback, useRef, useEffect } from 'react';
import GameCanvas from './components/GameCanvas.jsx';
import TopBar from './components/TopBar.jsx';
import BottomBar from './components/BottomBar.jsx';
import SidePanel from './components/SidePanel.jsx';
import CraftingPanel from './components/CraftingPanel.jsx';
import RecipeBook from './components/RecipeBook.jsx';
import CreatureLog from './components/CreatureLog.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import Toast from './components/Toast.jsx';
import { useGameState } from './hooks/useGameState.js';
import { PLANTS } from './game/data/plants.js';
import { CREATURES } from './game/data/creatures.js';
import { Audio } from './game/Audio.js';

export default function App() {
  const {
    state,
    plantStates,
    setPlantStates,
    saveGame,
    addResource,
    addSeed,
    useSeed,
    tryCraft,
    discoverCreature,
    nextDay,
    resetGame,
    hasSeed,
  } = useGameState();

  const engineRef = useRef(null);
  const [selectedSeed, setSelectedSeed] = useState(null);
  const [activePanel, setActivePanel] = useState(null);
  const [waterMode, setWaterMode] = useState(false);
  const [toast, setToast] = useState({ message: '', color: '', visible: false });
  const [audioStarted, setAudioStarted] = useState(false);
  const toastTimeoutRef = useRef(null);

  // Start audio on first user interaction (browser requirement)
  useEffect(() => {
    function startAudio() {
      if (!audioStarted) {
        Audio.start();
        setAudioStarted(true);
      }
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    }
    window.addEventListener('pointerdown', startAudio);
    window.addEventListener('keydown', startAudio);
    return () => {
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
  }, [audioStarted]);

  // Day counter (increment every 5 minutes of play)
  const dayTimerRef = useRef(null);
  useEffect(() => {
    dayTimerRef.current = setInterval(() => {
      nextDay();
    }, 5 * 60 * 1000);
    return () => clearInterval(dayTimerRef.current);
  }, [nextDay]);

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const engine = engineRef.current;
      if (engine && engine.initialized) {
        const ps = engine.getPlantStates();
        setPlantStates(ps);
        saveGame(state, ps);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [state, saveGame, setPlantStates]);

  const showToast = useCallback((message, color = '#c4b5fd') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, color, visible: true });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 2500);
  }, []);

  // Cell click — plant a seed
  const handleCellClick = useCallback((gx, gy) => {
    if (waterMode) return;

    const engine = engineRef.current;
    if (!engine) return;

    if (!selectedSeed) {
      showToast('Select a seed first', '#8888aa');
      return;
    }

    if (!hasSeed(selectedSeed)) {
      showToast('No seeds remaining', '#f87171');
      return;
    }

    const placed = engine.placePlant(gx, gy, selectedSeed);
    if (placed) {
      useSeed(selectedSeed);
      Audio.plant();
      const plant = PLANTS[selectedSeed];
      showToast(`Planted ${plant.name}`, plant.glowColorHex);
    }
  }, [selectedSeed, waterMode, useSeed, hasSeed, showToast]);

  // Plant click — water or info
  const handlePlantClick = useCallback((gx, gy, plant) => {
    const engine = engineRef.current;
    if (!engine) return;

    if (waterMode) {
      engine.waterPlant(gx, gy);
      Audio.water();
      showToast('Watered! Growth 2x for 30s', '#67e8f9');
    }
  }, [waterMode, showToast]);

  // Resource collected
  const handleResourceCollect = useCallback((resourceId) => {
    addResource(resourceId);
    Audio.harvest();
  }, [addResource]);

  // Creature visited
  const handleCreatureVisit = useCallback((creatureId) => {
    discoverCreature(creatureId);
    // Check if it's a new creature
    if (!state.discovered.creatures.includes(creatureId)) {
      const creature = CREATURES[creatureId];
      if (creature) {
        Audio.creature();
        showToast(`New creature: ${creature.name}!`, creature.colorHex);
      }
    }
  }, [discoverCreature, state.discovered.creatures, showToast]);

  // Crafting
  const handleCraft = useCallback((ingredients) => {
    const result = tryCraft(ingredients);
    if (result) {
      const engine = engineRef.current;
      if (engine) {
        engine.emitDiscoveryEffect();
      }
      Audio.discovery();
      const plant = PLANTS[result.result];
      if (plant && !state.discovered.recipes.includes(result.id)) {
        showToast(`Discovered: ${plant.name}!`, plant.glowColorHex);
      }
      return result;
    }
    return null;
  }, [tryCraft, state.discovered.recipes, showToast]);

  // Select seed (deselect water mode)
  const handleSelectSeed = useCallback((seedId) => {
    setSelectedSeed(seedId);
    if (seedId) setWaterMode(false);
  }, []);

  // Toggle water mode
  const handleToggleWater = useCallback(() => {
    setWaterMode(prev => !prev);
    setSelectedSeed(null);
  }, []);

  // Reset game
  const handleReset = useCallback(() => {
    const engine = engineRef.current;
    if (engine) {
      // Clear all plants from engine
      for (const [key, plant] of engine.plants) {
        engine.plantLayer.removeChild(plant.container);
        plant.destroy();
      }
      engine.plants.clear();
      // Clear creatures
      engine.creatureManager.destroy();
    }
    resetGame();
    setSelectedSeed(null);
    setActivePanel(null);
    showToast('New grove started', '#4adeab');
  }, [resetGame, showToast]);

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: '#07070a' }}>
      {/* Game Canvas */}
      <GameCanvas
        selectedSeed={selectedSeed}
        onCellClick={handleCellClick}
        onPlantClick={handlePlantClick}
        onResourceCollect={handleResourceCollect}
        onCreatureVisit={handleCreatureVisit}
        engineRef={engineRef}
        plantStates={plantStates}
      />

      {/* UI Overlay */}
      <TopBar
        day={state.day}
        resources={state.inventory.resources}
        audioOn={audioStarted}
        onToggleAudio={() => {
          Audio.toggle();
          setAudioStarted(Audio.playing);
        }}
      />

      <BottomBar
        seeds={state.inventory.seeds}
        selectedSeed={selectedSeed}
        onSelectSeed={handleSelectSeed}
        discoveredPlants={state.discovered.plants}
        onOpenPanel={setActivePanel}
        waterMode={waterMode}
        onToggleWater={handleToggleWater}
      />

      {/* Toast notifications */}
      <Toast {...toast} />

      {/* Side panels */}
      <SidePanel
        isOpen={activePanel === 'crafting'}
        onClose={() => setActivePanel(null)}
        title="Crafting"
      >
        <CraftingPanel
          resources={state.inventory.resources}
          onCraft={handleCraft}
          discoveredRecipes={state.discovered.recipes}
        />
      </SidePanel>

      <SidePanel
        isOpen={activePanel === 'recipes'}
        onClose={() => setActivePanel(null)}
        title="Recipe Book"
      >
        <RecipeBook
          discoveredRecipes={state.discovered.recipes}
          resources={state.inventory.resources}
        />
      </SidePanel>

      <SidePanel
        isOpen={activePanel === 'creatures'}
        onClose={() => setActivePanel(null)}
        title="Creature Log"
      >
        <CreatureLog
          discoveredCreatures={state.discovered.creatures}
        />
      </SidePanel>

      <SidePanel
        isOpen={activePanel === 'settings'}
        onClose={() => setActivePanel(null)}
        title="Settings"
      >
        <SettingsPanel
          day={state.day}
          onReset={handleReset}
          audioStarted={audioStarted}
          onToggleAudio={() => {
            Audio.toggle();
            setAudioStarted(Audio.playing);
          }}
        />
      </SidePanel>

      {/* Cursor indicator */}
      {selectedSeed && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="px-2.5 py-1 rounded-full text-[10px] flex items-center gap-1.5"
            style={{
              background: 'rgba(17, 17, 34, 0.8)',
              border: `1px solid ${PLANTS[selectedSeed]?.glowColorHex || '#888'}40`,
              color: PLANTS[selectedSeed]?.glowColorHex || '#888',
            }}>
            <div className="w-2 h-2 rounded-full"
              style={{
                background: `radial-gradient(circle, ${PLANTS[selectedSeed]?.glowColorHex || '#fff'} 30%, transparent 70%)`,
              }}
            />
            Click to plant {PLANTS[selectedSeed]?.name}
          </div>
        </div>
      )}

      {waterMode && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="px-2.5 py-1 rounded-full text-[10px]"
            style={{
              background: 'rgba(17, 17, 34, 0.8)',
              border: '1px solid rgba(103, 232, 249, 0.3)',
              color: '#67e8f9',
            }}>
            Click plants to water them
          </div>
        </div>
      )}
    </div>
  );
}
