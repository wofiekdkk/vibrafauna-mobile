export type RiskLevel = 'low' | 'moderate' | 'elevated' | 'high' | 'critical';

export type ConnectionStatus = 'demo' | 'connected' | 'connecting' | 'disconnected' | 'error';

export type FarmOperationalStatus = 'armed_optimal' | 'active_intrusion' | 'elevated_watch' | 'maintenance';

export type SensorModality = 'seismic' | 'acoustic' | 'thermal_cam' | 'optical_cam' | 'weather';

export type IncidentStatus = 'active' | 'investigating' | 'reviewed' | 'resolved' | 'dismissed';

export type IncidentFilterType = 'all' | 'active' | 'high' | 'medium' | 'resolved';

export type SpeciesCategory =
  | 'feral_boar'
  | 'coyote_pack'
  | 'unidentified_biped'
  | 'cervid_deer'
  | 'livestock_stray'
  | 'vehicle_vibration'
  | 'elephant'
  | 'cow'
  | 'other_wildlife';

export type AnimalClass =
  | 'cow'
  | 'wild_boar'
  | 'human'
  | 'deer'
  | 'elephant'
  | 'other_wildlife';

export type AnimalMovementState =
  | 'stationary'
  | 'grazing'
  | 'walking'
  | 'trotting'
  | 'prowling'
  | 'charging';

export interface WorldPosition3D {
  x: number; // Horizontal world coordinate (meters, e.g., -250 to +250)
  y: number; // Elevation world coordinate (meters)
  z: number; // Vertical/depth world coordinate (meters, e.g., -200 to +200)
}

export interface MovementHistoryPoint {
  x: number;
  y: number;
  z: number;
  timestampIso: string;
  movementState: AnimalMovementState;
  zoneName: string;
}

export interface TrackedAnimal {
  id: string;
  label: string;
  speciesName: string;
  animalClass: AnimalClass;
  position: WorldPosition3D;
  velocity: { vx: number; vz: number };
  confidence: number;
  risk: RiskLevel;
  zone: string;
  sectorCode: string;
  associatedCameraId: string;
  associatedSensorId: string;
  associatedIncidentId?: string;
  detectionTimestampIso: string;
  lastUpdateIso: string;
  movementState: AnimalMovementState;
  trail: MovementHistoryPoint[];
  isSimulatedDemo: boolean;
}

export interface Incident {
  id: string;
  title: string;
  species: string;
  speciesCategory: SpeciesCategory;
  animalId?: string;
  animalClass?: AnimalClass;
  zoneName: string;
  sectorCode: string;
  riskLevel: RiskLevel;
  status: IncidentStatus;
  confidencePercent: number;
  seismicPeakMmPerSec: number;
  acousticDecibels: number;
  detectedAtIso: string;
  lastUpdateIso?: string;
  sensorNodeId: string;
  cameraRefId?: string;
  estimatedCount: number;
  directionVector: string;
  notes: string;
  acknowledged: boolean;
  reviewed?: boolean;
  coordinates?: WorldPosition3D;
  movementHistory?: MovementHistoryPoint[];
}

export type CameraOperationalStatus = 'online' | 'alert_locked' | 'standby' | 'offline';

export interface FarmCamera {
  id: string; // CAM-01 .. CAM-08
  name: string;
  zone: string;
  sectorCode: string;
  status: CameraOperationalStatus;
  associatedSensorId: string; // SEIS-01 .. SEIS-10
  lastUpdateIso: string;
  position: WorldPosition3D;
  headingDeg: number;
  fovDeg: number;
  rangeMeters: number;
  resolutionSpec: string;
  thermalCapable: boolean;
  streamProtocol: 'DEMO_DISCONNECTED' | 'WEBRTC_WHEP';
  webrtcEndpoint: string;
}

export type SensorSignalStatus =
  | 'nominal'
  | 'elevated_vibration'
  | 'critical_spike'
  | 'offline';

export interface SeismicSensorNode {
  id: string; // SEIS-01 .. SEIS-10
  name: string;
  zone: string;
  sectorCode: string;
  online: boolean;
  signalStatus: SensorSignalStatus;
  seismicRmsMmPerSec: number;
  peakFrequencyHz: number;
  batteryPercent: number;
  lastUpdateIso: string;
  associatedCameraId?: string;
  position: WorldPosition3D;
}

export interface AppNotificationItem {
  id: string;
  title: string;
  message: string;
  animalType: AnimalClass;
  animalLabel: string;
  riskLevel: RiskLevel;
  timestampIso: string;
  read: boolean;
  incidentId: string;
  zoneName: string;
  cameraId?: string;
  isDemoAlert: boolean;
}

export interface FarmZonePolygon {
  id: string;
  name: string;
  sectorCode: string;
  kind:
    | 'grazing'
    | 'shelter'
    | 'water'
    | 'ne_perimeter'
    | 'south_perimeter'
    | 'buffer';
  worldPoints: Array<{ x: number; z: number }>;
  labelAnchor: { x: number; z: number };
  baseRisk: RiskLevel;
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