export type RiskLevel = 'low' | 'moderate' | 'elevated' | 'high' | 'critical';

export type ConnectionStatus = 'demo' | 'connected' | 'connecting' | 'disconnected' | 'error';

export type FarmOperationalStatus = 'armed_optimal' | 'active_intrusion' | 'elevated_watch' | 'maintenance';

export type SensorModality = 'seismic' | 'acoustic' | 'thermal_cam' | 'optical_cam' | 'weather';

export type IncidentStatus = 'active' | 'investigating' | 'resolved' | 'dismissed';

export type SpeciesCategory =
  | 'feral_boar'
  | 'coyote_pack'
  | 'unidentified_biped'
  | 'cervid_deer'
  | 'livestock_stray'
  | 'vehicle_vibration';

export interface Incident {
  id: string;
  title: string;
  species: string;
  speciesCategory: SpeciesCategory;
  zoneName: string;
  sectorCode: string;
  riskLevel: RiskLevel;
  status: IncidentStatus;
  confidencePercent: number;
  seismicPeakMmPerSec: number;
  acousticDecibels: number;
  detectedAtIso: string;
  sensorNodeId: string;
  cameraRefId?: string;
  estimatedCount: number;
  directionVector: string;
  notes: string;
  acknowledged: boolean;
}

export interface ActivityEvent {
  id: string;
  type: 'sensor_sweep' | 'ai_classification' | 'deterrent_triggered' | 'camera_lock' | 'system_sync';
  title: string;
  description: string;
  timestampIso: string;
  zoneName: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
  nodeId: string;
}

export interface ZoneMonitoringSummary {
  id: string;
  zoneName: string;
  sectorCode: string;
  hectares: number;
  riskLevel: RiskLevel;
  sensorsOnline: number;
  sensorsTotal: number;
  camerasOnline: number;
  camerasTotal: number;
  animalsTracked: number;
  seismicFloorMmS: number;
  acousticFloorDb: number;
  lastSweepIso: string;
  perimeterArmed: boolean;
}

export interface LivestockGroupSummary {
  id: string;
  species: string;
  count: number;
  pastureZone: string;
  vitalityStatus: 'calm' | 'agitated' | 'moving';
}

export interface DashboardSnapshot {
  farmName: string;
  farmLocation: string;
  totalHectares: number;
  currentRisk: RiskLevel;
  riskScore: number;
  activeIntrusionCount: number;
  camerasOnline: number;
  camerasTotal: number;
  sensorsOnline: number;
  sensorsTotal: number;
  animalsMonitored: number;
  perimeterIntegrityPercent: number;
  aiConfidenceAvgPercent: number;
  zones: ZoneMonitoringSummary[];
  livestockGroups: LivestockGroupSummary[];
}