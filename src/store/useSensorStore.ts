import { create } from 'zustand';
import { SeismicSensorNode } from '@/types';
import { INITIAL_MOCK_SENSORS } from '@/data/mockSensors';

export interface SensorStoreState {
  sensors: SeismicSensorNode[];
  selectedSensorId: string | null;
  selectSensor: (id: string | null) => void;
  pulseSensorReadings: () => void;
  resetSensors: () => void;
}

export const useSensorStore = create<SensorStoreState>((set) => ({
  sensors: INITIAL_MOCK_SENSORS,
  selectedSensorId: null,

  selectSensor: (id) => set({
    selectedSensorId: id
  }),

  pulseSensorReadings: () => {
    const nowIso = new Date().toISOString();

    set((state) => ({
      sensors: state.sensors.map((sensor) => {
        if (!sensor.online) return sensor;

        const delta = (Math.random() - 0.48) * 0.28;

        const nextRms = Math.max(
          0.25,
          Math.round(
            (sensor.seismicRmsMmPerSec + delta) * 100
          ) / 100
        );

        return {
          ...sensor,
          seismicRmsMmPerSec: nextRms,
          lastUpdateIso: nowIso,
        };
      }),
    }));
  },

  resetSensors: () => set({
    sensors: INITIAL_MOCK_SENSORS,
    selectedSensorId: null,
  }),
}));