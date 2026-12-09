import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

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

const STORAGE_KEY = 'vibrafauna_sensor_placement_v1';
const DEFAULT_POSITIONS: Record<SensorKey, Point> = {
  mpu1: { x: -26, z: -18 },
  mpu2: { x: -39, z: -6 },
  sw420: { x: 0, z: 52 },
};

async function persistPositions(positions: Record<SensorKey, Point>) {
  if (Platform.OS === 'web') return;
  try { await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(positions)); } catch { /* Keep in-memory positions. */ }
}

export const useSensorPlacementStore = create<PlacementState>((set, get) => ({
  positions: DEFAULT_POSITIONS,
  exitedCowIds: [],
  adjustPosition: (sensor, axis, delta) => {
    const positions = {
      ...get().positions,
      [sensor]: {
        ...get().positions[sensor],
        [axis]: Math.max(-56, Math.min(56, get().positions[sensor][axis] + delta)),
      },
    };
    set({ positions });
    void persistPositions(positions);
  },
  resetPositions: () => {
    set({ positions: DEFAULT_POSITIONS });
    void persistPositions(DEFAULT_POSITIONS);
  },
  simulateCowExit: (cowId) => set((state) => ({
    exitedCowIds: state.exitedCowIds.includes(cowId) ? state.exitedCowIds : [...state.exitedCowIds, cowId],
  })),
  resetCowExits: () => set({ exitedCowIds: [] }),
}));

export async function hydrateSensorPositions() {
  if (Platform.OS === 'web') return;
  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<Record<SensorKey, Point>>;
    const positions = { ...DEFAULT_POSITIONS };
    (Object.keys(DEFAULT_POSITIONS) as SensorKey[]).forEach((key) => {
      const point = parsed[key];
      if (point && Number.isFinite(point.x) && Number.isFinite(point.z)) {
        positions[key] = {
          x: Math.max(-56, Math.min(56, point.x)),
          z: Math.max(-56, Math.min(56, point.z)),
        };
      }
    });
    useSensorPlacementStore.setState({ positions });
  } catch { /* Use default simulator coordinates. */ }
}
