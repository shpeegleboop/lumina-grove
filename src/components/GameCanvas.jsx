import { useRef, useEffect } from 'react';
import { Engine } from '../game/Engine.js';

export default function GameCanvas({
  selectedSeed,
  onCellClick,
  onPlantClick,
  onResourceCollect,
  onCreatureVisit,
  engineRef,
  plantStates,
}) {
  const canvasRef = useRef(null);
  const initRef = useRef(false);

  // Init engine once
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const engine = new Engine();
    engineRef.current = engine;

    engine.init(canvasRef.current).then(() => {
      // Load saved plants if any
      if (plantStates && plantStates.length > 0) {
        engine.loadPlantStates(plantStates);
      }
    });

    return () => {
      engine.destroy();
      engineRef.current = null;
      initRef.current = false;
    };
  }, []);

  // Wire callbacks (these change with state, so update refs)
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    engine.onCellClick = onCellClick;
    engine.onPlantClick = onPlantClick;
    engine.onResourceCollect = onResourceCollect;
    engine.onCreatureVisit = onCreatureVisit;
  }, [onCellClick, onPlantClick, onResourceCollect, onCreatureVisit]);

  // Sync selected seed
  useEffect(() => {
    engineRef.current?.setCursorSeed(selectedSeed);
  }, [selectedSeed]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}
