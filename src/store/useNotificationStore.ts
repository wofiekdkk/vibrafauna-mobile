import { create } from 'zustand';
import {
  AnimalClass,
  AppNotificationItem,
  RiskLevel
} from '@/types';

import { INITIAL_MOCK_NOTIFICATIONS } from '@/data/mockNotifications';

export interface NotificationStoreState {
  notifications: AppNotificationItem[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearHistory: () => void;
  triggerTestAlert: (customIncidentId?: string) => AppNotificationItem;
  resetNotifications: () => void;
  addHardwareAlert: (input: { id: string; title: string; message: string; riskLevel: RiskLevel; timestampIso: string }) => void;
}

const TEST_ANIMALS: Array<{
  animalType: AnimalClass;
  animalLabel: string;
  riskLevel: RiskLevel;
  zoneName: string;
  cameraId: string;
  incidentId: string;
  title: string;
  message: string;
}> = [
  {
    animalType: 'elephant',
    animalLabel: 'Elephant (Elephas maximus)',
    riskLevel: 'critical',
    zoneName: 'South Perimeter',
    cameraId: 'CAM-05',
    incidentId: 'INC-2025-0892',
    title: 'TEST ALERT: Elephant Seismic Tremor (6.8 mm/s)',
    message: 'Simulated DEMO test alert triggered on SEIS-05 / CAM-05 at South Entrance.',
  },
  {
    animalType: 'wild_boar',
    animalLabel: 'Wild Boar (Sus scrofa)',
    riskLevel: 'high',
    zoneName: 'North-East Perimeter',
    cameraId: 'CAM-04',
    incidentId: 'INC-2025-0891',
    title: 'TEST ALERT: Wild Boar Fence Impact Detected',
    message: 'Simulated DEMO test alert triggered on SEIS-04 / CAM-04 at NE Perimeter.',
  },
  {
    animalType: 'human',
    animalLabel: 'Human Intruder',
    riskLevel: 'high',
    zoneName: 'North-East Perimeter',
    cameraId: 'CAM-04',
    incidentId: 'INC-2025-0889',
    title: 'TEST ALERT: Bipedal Footfall Cadence Match',
    message: 'Simulated DEMO test alert triggered on SEIS-09 near NE Perimeter.',
  },
];

export const useNotificationStore = create<NotificationStoreState>((set) => ({
  notifications: INITIAL_MOCK_NOTIFICATIONS,

  markAsRead: (id) => set((state) => ({
    notifications: state.notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    ),
  })),

  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map((n) => ({
      ...n,
      read: true
    })),
  })),

  clearHistory: () => set({
    notifications: []
  }),

  triggerTestAlert: (customIncidentId) => {
    const template = TEST_ANIMALS[
      Math.floor(Math.random() * TEST_ANIMALS.length)
    ];

    const newAlert: AppNotificationItem = {
      id: `NOTIF-TEST-${Date.now()}`,
      title: template.title,
      message: template.message,
      animalType: template.animalType,
      animalLabel: template.animalLabel,
      riskLevel: template.riskLevel,
      timestampIso: new Date().toISOString(),
      read: false,
      incidentId: customIncidentId ?? template.incidentId,
      zoneName: template.zoneName,
      cameraId: template.cameraId,
      isDemoAlert: true,
    };

    set((state) => ({
      notifications: [
        newAlert,
        ...state.notifications
      ],
    }));

    return newAlert;
  },

  addHardwareAlert: (input) => set((state) => {
    if (state.notifications.some((item) => item.id === input.id)) return state;
    const item: AppNotificationItem = {
      id: input.id, title: input.title, message: input.message,
      animalType: 'other_wildlife', animalLabel: 'Unclassified movement',
      riskLevel: input.riskLevel, timestampIso: input.timestampIso,
      read: false, incidentId: input.id, zoneName: 'Physical ERI hardware',
      isDemoAlert: false,
    };
    return { notifications: [item, ...state.notifications].slice(0, 200) };
  }),

  resetNotifications: () => set({
    notifications: INITIAL_MOCK_NOTIFICATIONS
  }),
}));