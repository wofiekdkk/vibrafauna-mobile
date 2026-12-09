import { create } from 'zustand';

export type SensorKey = 'mpu1' | 'mpu2' | 'sw420';
type Axis = 'x' | 'z';
type Point = { x: number; z: number };
type PlacementState = {
  positions: Record<SensorKey, Point>;
  exitedCowIds: string[];
  adjustPosition: (sensor: SensorKey, axis: Axis, delta: number) => void;
  resetPositions: () => void;
  simulateCowExit: (cowId: string) => void;
  resetCowExits: () => void;
};

const DEFAULT_POSITIONS: Record<SensorKey, Point> = {
  mpu1: { x: -26, z: -18 },
  mpu2: { x: -39, z: -6 },
  sw420: { x: 0, z: 52 },
};

export const useSensorPlacementStore = create<PlacementState>((set) => ({
  positions: DEFAULT_POSITIONS,
  exitedCowIds: [],
  adjustPosition: (sensor, axis, delta) => set((state) => ({
    positions: {
      ...state.positions,
      [sensor]: {
        ...state.positions[sensor],
        [axis]: Math.max(-56, Math.min(56, state.positions[sensor][axis] + delta)),
      },
    },
  })),
  resetPositions: () => set({ positions: DEFAULT_POSITIONS }),
  simulateCowExit: (cowId) => set((state) => ({
    exitedCowIds: state.exitedCowIds.includes(cowId) ? state.exitedCowIds : [...state.exitedCowIds, cowId],
  })),
  resetCowExits: () => set({ exitedCowIds: [] }),
}));
