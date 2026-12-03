import { create } from 'zustand';
import { FarmCamera } from '@/types';
import { INITIAL_MOCK_CAMERAS } from '@/data/mockCameras';

export interface CameraStoreState {
  cameras: FarmCamera[];
  selectedCameraId: string | null;
  selectCamera: (id: string | null) => void;
  pingCameraRefresh: (id: string) => void;
  resetCameras: () => void;
}

export const useCameraStore = create<CameraStoreState>((set) => ({
  cameras: INITIAL_MOCK_CAMERAS,
  selectedCameraId: null,

  selectCamera: (id) => set({
    selectedCameraId: id
  }),

  pingCameraRefresh: (id) => {
    const nowIso = new Date().toISOString();

    set((state) => ({
      cameras: state.cameras.map((cam) =>
        cam.id === id
          ? { ...cam, lastUpdateIso: nowIso }
          : cam
      ),
    }));
  },

  resetCameras: () => set({
    cameras: INITIAL_MOCK_CAMERAS,
    selectedCameraId: null,
  }),
}));