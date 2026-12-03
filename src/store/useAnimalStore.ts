import { create } from 'zustand';
import { TrackedAnimal } from '@/types';
import { INITIAL_MOCK_ANIMALS } from '@/data/mockAnimals';
import { DEFAULT_WORLD_BOUNDS, resolveZoneForWorldCoord } from '@/utils/coordinates';

export interface AnimalStoreState {
  animals: TrackedAnimal[];
  selectedAnimalId: string | null;
  isSimulationRunning: boolean;
  simulationSpeedMultiplier: 1 | 2;
  tickCount: number;
  selectAnimal: (id: string | null) => void;
  setSimulationRunning: (running: boolean) => void;
  toggleSimulation: () => void;
  setSimulationSpeed: (speed: 1 | 2) => void;
  stepSimulationTick: () => void;
  resetAnimals: () => void;
}

export const useAnimalStore = create<AnimalStoreState>((set, get) => ({
  animals: INITIAL_MOCK_ANIMALS,
  selectedAnimalId: 'ANM-ELE-01',
  isSimulationRunning: true,
  simulationSpeedMultiplier: 1,
  tickCount: 0,

  selectAnimal: (id) => set({ selectedAnimalId: id }),

  setSimulationRunning: (running) => set({ isSimulationRunning: running }),

  toggleSimulation: () => set((s) => ({
    isSimulationRunning: !s.isSimulationRunning
  })),

  setSimulationSpeed: (speed) => set({
    simulationSpeedMultiplier: speed
  }),

  stepSimulationTick: () => {
    const speed = get().simulationSpeedMultiplier;
    const nowIso = new Date().toISOString();

    const minX = DEFAULT_WORLD_BOUNDS.minX + 28;
    const maxX = DEFAULT_WORLD_BOUNDS.maxX - 28;
    const minZ = DEFAULT_WORLD_BOUNDS.minZ + 28;
    const maxZ = DEFAULT_WORLD_BOUNDS.maxZ - 28;

    set((state) => ({
      tickCount: state.tickCount + 1,

      animals: state.animals.map((animal) => {
        let vx = animal.velocity.vx;
        let vz = animal.velocity.vz;

        // Add slight organic deterministic-like wander.
        const jitterX = (Math.random() - 0.5) * 2.2;
        const jitterZ = (Math.random() - 0.5) * 2.2;

        let nextX = animal.position.x + (vx + jitterX) * speed;
        let nextZ = animal.position.z + (vz + jitterZ) * speed;

        // Bounce within farm world boundaries.
        if (nextX < minX) {
          nextX = minX;
          vx = Math.abs(vx);
        } else if (nextX > maxX) {
          nextX = maxX;
          vx = -Math.abs(vx);
        }

        if (nextZ < minZ) {
          nextZ = minZ;
          vz = Math.abs(vz);
        } else if (nextZ > maxZ) {
          nextZ = maxZ;
          vz = -Math.abs(vz);
        }

        const roundedX = Math.round(nextX * 10) / 10;
        const roundedZ = Math.round(nextZ * 10) / 10;

        const zoneInfo = resolveZoneForWorldCoord(roundedX, roundedZ);

        const newTrailPoint = {
          x: roundedX,
          y: animal.position.y,
          z: roundedZ,
          timestampIso: nowIso,
          movementState: animal.movementState,
          zoneName: zoneInfo.zone,
        };

        const updatedTrail = [
          ...animal.trail.slice(-9),
          newTrailPoint
        ];

        return {
          ...animal,

          position: {
            x: roundedX,
            y: animal.position.y,
            z: roundedZ,
          },

          velocity: { vx, vz },
          zone: zoneInfo.zone,
          sectorCode: zoneInfo.sectorCode,
          associatedCameraId: zoneInfo.associatedCameraId,
          associatedSensorId: zoneInfo.associatedSensorId,
          lastUpdateIso: nowIso,
          trail: updatedTrail,
        };
      }),
    }));
  },

  resetAnimals: () => set({
    animals: INITIAL_MOCK_ANIMALS,
    selectedAnimalId: 'ANM-ELE-01',
    tickCount: 0,
  }),
}));