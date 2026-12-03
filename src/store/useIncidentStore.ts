import { create } from 'zustand';
import {
  ActivityEvent,
  Incident,
  RiskLevel,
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
  acknowledgeIncident: (id: string) => void;
  resolveIncident: (id: string) => void;
  triggerSimulatedIntrusion: () => void;
  resetDemoData: () => void;
  setSelectedRiskFilter: (filter: RiskLevel | 'all') => void;
}

export const useIncidentStore = create<IncidentStoreState>((set, get) => ({
  incidents: INITIAL_MOCK_INCIDENTS,
  activities: INITIAL_MOCK_ACTIVITY,
  zones: INITIAL_DASHBOARD_SNAPSHOT.zones,
  isLoading: false,
  selectedRiskFilter: 'all',

  acknowledgeIncident: (id: string) => {
    const nowIso = new Date().toISOString();
    const target = get().incidents.find((item) => item.id === id);

    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              acknowledged: true,
              status: inc.status === 'active' ? 'investigating' : inc.status,
            }
          : inc
      ),
      activities: target
        ? [
            {
              id: `ACT-${Date.now()}`,
              type: 'system_sync',
              title: `Incident ${id} Acknowledged`,
              description: `Operator acknowledged ${target.species} alert in ${target.zoneName}.`,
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

  resolveIncident: (id: string) => {
    const nowIso = new Date().toISOString();
    const target = get().incidents.find((item) => item.id === id);

    set((state) => ({
      incidents: state.incidents.map((inc) =>
        inc.id === id
          ? { ...inc, status: 'resolved', acknowledged: true, riskLevel: 'low' }
          : inc
      ),
      activities: target
        ? [
            {
              id: `ACT-${Date.now()}`,
              type: 'deterrent_triggered',
              title: `Intrusion Cleared (${target.sectorCode})`,
              description: `${target.title} marked resolved; seismic floor returning to baseline.`,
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
      title: 'High-Impact Fence Line Breach Signature',
      species: 'Sus scrofa (Feral Boar Sounder)',
      speciesCategory: 'feral_boar',
      zoneName: 'North Ridge Orchard',
      sectorCode: 'NR-04',
      riskLevel: 'critical',
      status: 'active',
      confidencePercent: 97,
      seismicPeakMmPerSec: 6.14,
      acousticDecibels: 81,
      detectedAtIso: nowIso,
      sensorNodeId: 'GEO-NR-09',
      cameraRefId: 'CAM-THERM-01',
      estimatedCount: 8,
      directionVector: 'Breaching Fence Post #18',
      notes: 'Simulated live seismic spike + metallic fence wire tension resonance.',
      acknowledged: false,
    };

    const newActivity: ActivityEvent = {
      id: `ACT-${Date.now()}`,
      type: 'ai_classification',
      title: 'CRITICAL SEISMIC SPIKE (6.14 mm/s)',
      description: `Simulated intrusion ${newId} detected at North Ridge Orchard (NR-04).`,
      timestampIso: nowIso,
      zoneName: 'North Ridge Orchard',
      severity: 'danger',
      nodeId: 'GEO-NR-09',
    };

    set((state) => ({
      incidents: [simulatedIncident, ...state.incidents],
      activities: [newActivity, ...state.activities],
    }));
  },

  resetDemoData: () => {
    set({
      incidents: INITIAL_MOCK_INCIDENTS,
      activities: INITIAL_MOCK_ACTIVITY,
      zones: INITIAL_DASHBOARD_SNAPSHOT.zones,
      selectedRiskFilter: 'all',
    });
  },

  setSelectedRiskFilter: (filter) => set({ selectedRiskFilter: filter }),
}));