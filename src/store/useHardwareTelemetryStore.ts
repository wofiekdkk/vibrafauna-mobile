import { create } from 'zustand';

type ImuReading = { online?: boolean; ax: number; ay: number; az: number; gx: number; gy: number; gz: number; temperature: number };
type HardwareTelemetry = {
  connected: boolean;
  sensor1: ImuReading | null;
  sensor2: ImuReading | null;
  vibration: number | null;
  updatedAt: string;
};
type HardwareTelemetryState = HardwareTelemetry & {
  setTelemetry: (data: HardwareTelemetry) => void;
};

export const useHardwareTelemetryStore = create<HardwareTelemetryState>((set) => ({
  connected: false,
  sensor1: null,
  sensor2: null,
  vibration: null,
  updatedAt: new Date(0).toISOString(),
  setTelemetry: (data) => set(data),
}));
