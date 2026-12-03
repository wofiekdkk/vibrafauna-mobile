import { ActivityEvent } from '@/types';

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60 * 1000).toISOString();

export const INITIAL_MOCK_ACTIVITY: ActivityEvent[] = [
  {
    id: 'ACT-901',
    type: 'ai_classification',
    title: 'Bio-Acoustic Classifier Match (96%)',
    description: 'Node GEO-NR-12 matched Sus scrofa rooting harmonic profile in North Ridge Orchard.',
    timestampIso: minsAgo(4),
    zoneName: 'North Ridge Orchard',
    severity: 'danger',
    nodeId: 'GEO-NR-12',
  },
  {
    id: 'ACT-900',
    type: 'camera_lock',
    title: 'Thermal PTZ Auto-Slew Engaged',
    description: 'Camera CAM-THERM-03 locked onto azimuth 142 deg following seismic trigger.',
    timestampIso: minsAgo(5),
    zoneName: 'North Ridge Orchard',
    severity: 'warning',
    nodeId: 'CAM-THERM-03',
  },
  {
    id: 'ACT-899',
    type: 'deterrent_triggered',
    title: 'Ultrasonic & Strobe Deterrent Armed',
    description: 'West Pasture Paddock 2 perimeter beacons primed to protect maternal herd.',
    timestampIso: minsAgo(13),
    zoneName: 'West Pasture Valley',
    severity: 'warning',
    nodeId: 'DET-WP-02',
  },
  {
    id: 'ACT-898',
    type: 'sensor_sweep',
    title: 'Full-Array Seismic Calibration Complete',
    description: '46 of 48 geophone & acoustic nodes reporting <1.2 mm/s baseline floor.',
    timestampIso: minsAgo(22),
    zoneName: 'All Farm Sectors',
    severity: 'success',
    nodeId: 'MESH-MASTER-01',
  },
  {
    id: 'ACT-897',
    type: 'system_sync',
    title: 'LoRaWAN Gateway Telemetry Heartbeat',
    description: 'Green Valley Farm main tower synced livestock collar biometrics (342 head).',
    timestampIso: minsAgo(35),
    zoneName: 'Central Command Tower',
    severity: 'info',
    nodeId: 'GW-LORA-01',
  },
];