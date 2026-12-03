import { create } from 'zustand';

import {
  ActivityEvent,
  Incident,
  IncidentFilterType,
  RiskLevel,
  TrackedAnimal,
  ZoneMonitoringSummary,
} from '@/types';

import {
  INITIAL_DASHBOARD_SNAPSHOT,
  INITIAL_MOCK_ACTIVITY,
  INITIAL_MOCK_INCIDENTS,
} from '@/data';

export interface IncidentStoreState {
  incidents: Incident[];
  activities: ActivityEvent[];
  zones: ZoneMonitoringSummary[];
  isLoading: boolean;
  selectedRiskFilter: RiskLevel | 'all';
  incidentFilter: IncidentFilterType;

  acknowledgeIncident: (id: string) => void;
  markIncidentReviewed: (id: string) => void;
  resolveIncident: (id: string) => void;
  triggerSimulatedIntrusion: () => Incident;
  syncIncidentsWithAnimals: (animals: TrackedAnimal[]) => void;
  resetDemoData: () => void;
  setSelectedRiskFilter: (filter: RiskLevel | 'all') => void;
  setIncidentFilter: (filter: IncidentFilterType) => void;
}

export const useIncidentStore = create<IncidentStoreState>((set, get) => ({
  incidents: INITIAL_MOCK_INCIDENTS,
  activities: INITIAL_MOCK_ACTIVITY,
  zones: INITIAL_DASHBOARD_SNAPSHOT.zones,
  isLoading: false,
  selectedRiskFilter: 'all',
  incidentFilter: 'all',

  acknowledgeIncident: (id: string) => {
    const nowIso = new Date().toISOString();
    const target = get().incidents.find((item) => item.id === id);

    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              acknowledged: true,
              reviewed: true,
              lastUpdateIso: nowIso,
              status: inc.status === 'active'
                ? 'reviewed'
                : inc.status,
            }
          : inc
      ),

      activities: target
        ? [
            {
              id: `ACT-${Date.now()}`,
              type: 'system_sync',
              title: `Incident ${id} Reviewed`,
              description: `Operator reviewed ${target.species} alert in ${target.zoneName}.`,
              timestampIso: nowIso,
              zoneName: target.zoneName,
              severity: 'info',
              nodeId: target.sensorNodeId,
            },
            ...state.activities,
          ]
        : state.activities,
    }));
  },

  markIncidentReviewed: (id: string) => {
    get().acknowledgeIncident(id);
  },

  resolveIncident: (id: string) => {
    const nowIso = new Date().toISOString();
    const target = get().incidents.find((item) => item.id === id);

    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              status: 'resolved',
              acknowledged: true,
              reviewed: true,
              lastUpdateIso: nowIso,
              riskLevel: 'low',
            }
          : inc
      ),

      activities: target
        ? [
            {
              id: `ACT-${Date.now()}`,
              type: 'deterrent_triggered',
              title: `Intrusion Resolved (${target.sectorCode})`,
              description: `${target.title} marked resolved in DEMO MODE.`,
              timestampIso: nowIso,
              zoneName: target.zoneName,
              severity: 'success',
              nodeId: target.sensorNodeId,
            },
            ...state.activities,
          ]
        : state.activities,
    }));
  },

  triggerSimulatedIntrusion: () => {
    const nowIso = new Date().toISOString();
    const newId = `INC-2025-${Math.floor(1000 + Math.random() * 9000)}`;

    const simulatedIncident: Incident = {
      id: newId,
      title: 'Simulated Wild Boar Breach at NE Perimeter',
      species: 'Sus scrofa (Wild Boar)',
      speciesCategory: 'feral_boar',
      animalId: 'ANM-BOAR-01',
      animalClass: 'wild_boar',
      zoneName: 'North-East Perimeter',
      sectorCode: 'NEP-04',
      riskLevel: 'critical',
      status: 'active',
      confidencePercent: 97,
      seismicPeakMmPerSec: 6.14,
      acousticDecibels: 81,
      detectedAtIso: nowIso,
      lastUpdateIso: nowIso,
      sensorNodeId: 'SEIS-04',
      cameraRefId: 'CAM-04',
      estimatedCount: 6,
      directionVector: 'SW -> Grazing Area',
      notes: 'DEMO MODE simulated seismic spike + metallic fence wire tension resonance.',
      acknowledged: false,
      reviewed: false,
      coordinates: {
        x: 138,
        y: 12.4,
        z: -112
      },
      movementHistory: [
        {
          x: 150,
          y: 12.5,
          z: -122,
          timestampIso: nowIso,
          movementState: 'trotting',
          zoneName: 'North-East Perimeter',
        },
        {
          x: 138,
          y: 12.4,
          z: -112,
          timestampIso: nowIso,
          movementState: 'charging',
          zoneName: 'North-East Perimeter',
        },
      ],
    };

    const newActivity: ActivityEvent = {
      id: `ACT-${Date.now()}`,
      type: 'ai_classification',
      title: 'CRITICAL SEISMIC SPIKE (6.14 mm/s)',
      description: `Simulated intrusion ${newId} detected at North-East Perimeter (NEP-04).`,
      timestampIso: nowIso,
      zoneName: 'North-East Perimeter',
      severity: 'danger',
      nodeId: 'SEIS-04',
    };

    set((state) => ({
      incidents: [
        simulatedIncident,
        ...state.incidents
      ],
      activities: [
        newActivity,
        ...state.activities
      ],
    }));

    return simulatedIncident;
  },

  syncIncidentsWithAnimals: (animals: TrackedAnimal[]) => {
    set((state) => ({
      incidents: state.incidents.map((inc) => {
        if (!inc.animalId) return inc;

        const matched = animals.find((a) => a.id === inc.animalId);
        if (!matched) return inc;

        return {
          ...inc,
          zoneName: matched.zone,
          sectorCode: matched.sectorCode,
          cameraRefId: matched.associatedCameraId,
          sensorNodeId: matched.associatedSensorId,
          lastUpdateIso: matched.lastUpdateIso,
          coordinates: {
            ...matched.position
          },
          movementHistory: [
            ...matched.trail
          ],
        };
      }),
    }));
  },

  resetDemoData: () => {
    set({
      incidents: INITIAL_MOCK_INCIDENTS,
      activities: INITIAL_MOCK_ACTIVITY,
      zones: INITIAL_DASHBOARD_SNAPSHOT.zones,
      selectedRiskFilter: 'all',
      incidentFilter: 'all',
    });
  },

  setSelectedRiskFilter: (filter) => set({
    selectedRiskFilter: filter
  }),

  setIncidentFilter: (filter) => set({
    incidentFilter: filter
  }),
}));