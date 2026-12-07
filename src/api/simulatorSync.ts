import * as Notifications from 'expo-notifications';
import type {
  ActivityEvent,
  AnimalClass,
  AnimalMovementState,
  AppNotificationItem,
  FarmCamera,
  Incident,
  RiskLevel,
  SeismicSensorNode,
  TrackedAnimal,
} from '@/types';
import { useAnimalStore } from '@/store/useAnimalStore';
import { useCameraStore } from '@/store/useCameraStore';
import { useConnectionStore } from '@/store/useConnectionStore';
import { useIncidentStore } from '@/store/useIncidentStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useSensorStore } from '@/store/useSensorStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { shouldDeliverNotification } from '@/notifications';

type AnyRecord = Record<string, any>;

const seenEventIds = new Set<string>();
let firstSnapshotReceived = false;

function record(value: unknown): AnyRecord {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as AnyRecord
    : {};
}

function numberValue(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : fallback;
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function zoneDetails(zoneName: string) {
  const zone = zoneName.toLowerCase();

  if (zone.includes('north-east') || zone.includes('northeast')) {
    return { sectorCode: 'NEP-04', cameraId: 'CAM-04', sensorId: 'SEIS-04' };
  }
  if (zone.includes('south')) {
    return { sectorCode: 'SP-05', cameraId: 'CAM-05', sensorId: 'SEIS-05' };
  }
  if (zone.includes('shelter')) {
    return { sectorCode: 'SHL-02', cameraId: 'CAM-02', sensorId: 'SEIS-02' };
  }
  if (zone.includes('water')) {
    return { sectorCode: 'WTR-06', cameraId: 'CAM-06', sensorId: 'SEIS-06' };
  }
  if (zone.includes('west')) {
    return { sectorCode: 'WB-08', cameraId: 'CAM-08', sensorId: 'SEIS-08' };
  }
  if (zone.includes('east')) {
    return { sectorCode: 'EB-07', cameraId: 'CAM-07', sensorId: 'SEIS-07' };
  }

  return { sectorCode: 'GRZ-03', cameraId: 'CAM-03', sensorId: 'SEIS-03' };
}

function nearestId<T>(
  x: number,
  z: number,
  items: T[],
  getId: (item: T) => string,
  fallback: string,
): string {
  if (!items.length) return fallback;

  let nearest = items[0];
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const item of items) {
    const value = record(item);
    const position = record(value.position);
    const itemX = numberValue(position.x, numberValue(value.x));
    const itemZ = numberValue(position.z, numberValue(value.z));

    const dx = itemX - x;
    const dz = itemZ - z;
    const distance = dx * dx + dz * dz;

    if (distance < nearestDistance) {
      nearest = item;
      nearestDistance = distance;
    }
  }

  return getId(nearest);
}

function animalClass(kind: string): AnimalClass {
  if (kind === 'cow') return 'cow';
  if (kind === 'deer') return 'deer';
  return 'other_wildlife';
}

function movementState(behavior: string): AnimalMovementState {
  if (behavior === 'graze') return 'grazing';
  if (behavior === 'walk') return 'walking';
  return 'stationary';
}

function riskFromSeverity(severity: string): RiskLevel {
  if (severity === 'warning') return 'high';
  if (severity === 'notice') return 'moderate';
  return 'low';
}

function notificationRisk(risk: RiskLevel): string {
  return risk === 'moderate' || risk === 'elevated' ? 'medium' : risk;
}

function mapAnimals(
  rawAnimals: unknown[],
  publishedAt: string,
  cameras: FarmCamera[],
  sensors: SeismicSensorNode[],
): TrackedAnimal[] {
  return rawAnimals.map((raw) => {
    const item = record(raw);
    const x = numberValue(item.x);
    const z = numberValue(item.z);
    const zone = stringValue(item.zoneName, 'Grazing Area');
    const details = zoneDetails(zone);
    const heading = numberValue(item.heading);
    const speed = numberValue(item.speed);
    const kind = stringValue(item.kind, 'other_wildlife');
    const id = stringValue(item.id, 'unknown');

    return {
      id: `SIM-${id}`,
      label: `${kind === 'cow' ? 'Cow' : kind === 'deer' ? 'Deer' : 'Fox'} ${id}`,
      speciesName: kind === 'cow' ? 'Cattle' : kind === 'deer' ? 'Deer' : 'Fox',
      animalClass: animalClass(kind),
      position: { x, y: 0, z },
      velocity: {
        vx: Math.sin(heading) * speed,
        vz: Math.cos(heading) * speed,
      },
      confidence: 0,
      risk: item.nearPerimeter ? 'moderate' : 'low',
      zone,
      sectorCode: details.sectorCode,
      associatedCameraId: nearestId(
        x, z, cameras,
        (camera) => camera.id,
        details.cameraId,
      ),
      associatedSensorId: nearestId(
        x, z, sensors,
        (sensor) => sensor.id,
        details.sensorId,
      ),
      detectionTimestampIso: publishedAt,
      lastUpdateIso: publishedAt,
      movementState: movementState(stringValue(item.behavior)),
      trail: [],
      isSimulatedDemo: false,
    };
  });
}

function mapSensors(
  rawSensors: unknown[],
  publishedAt: string,
  rawCameras: AnyRecord[],
): SeismicSensorNode[] {
  return rawSensors.map((raw) => {
    const item = record(raw);
    const x = numberValue(item.x);
    const z = numberValue(item.z);
    const zone = stringValue(item.zoneName, 'Grazing Area');
    const details = zoneDetails(zone);
    const sourceId = stringValue(item.id, 'S00');
    const id = `SEIS-${sourceId.replace(/^S/i, '')}`;
    const connected = item.connected === true;
    const sourceStatus = stringValue(item.status).toLowerCase();

    const status = !connected || sourceStatus === 'offline'
      ? 'offline'
      : sourceStatus === 'warning'
        ? 'critical_spike'
        : sourceStatus === 'active'
          ? 'elevated_vibration'
          : 'nominal';

    const nearestCamera = nearestId(
      x,
      z,
      rawCameras.map((camera) => ({
        x: numberValue(camera.x),
        z: numberValue(camera.z),
        id: `CAM-${stringValue(camera.id).replace(/^CAM/i, '')}`,
      })),
      (camera) => camera.id,
      details.cameraId,
    );

    return {
      id,
      name: stringValue(item.name, id),
      zone,
      sectorCode: details.sectorCode,
      online: connected,
      signalStatus: status,
      seismicRmsMmPerSec: numberValue(item.rms),
      // The simulator does not publish frequency or battery data.
      peakFrequencyHz: -1,
      batteryPercent: -1,
      lastUpdateIso: publishedAt,
      associatedCameraId: nearestCamera,
      position: { x, y: 0, z },
    };
  });
}

function mapCameras(
  rawCameras: AnyRecord[],
  publishedAt: string,
  sensors: SeismicSensorNode[],
): FarmCamera[] {
  return rawCameras.map((item) => {
    const x = numberValue(item.x);
    const z = numberValue(item.z);
    const zone = stringValue(item.area, 'Grazing Area');
    const details = zoneDetails(zone);
    const sourceId = stringValue(item.id, 'CAM00');
    const id = `CAM-${sourceId.replace(/^CAM/i, '')}`;
    const targetX = numberValue(item.targetX, x);
    const targetZ = numberValue(item.targetZ, z);
    const headingDeg = Math.atan2(targetX - x, targetZ - z) * 180 / Math.PI;

    return {
      id,
      name: stringValue(item.name, id),
      zone,
      sectorCode: details.sectorCode,
      // The simulator publishes camera definitions, not camera health or video.
      status: 'standby',
      associatedSensorId: nearestId(
        x, z, sensors,
        (sensor) => sensor.id,
        details.sensorId,
      ),
      lastUpdateIso: publishedAt,
      position: {
        x,
        y: numberValue(item.height),
        z,
      },
      headingDeg,
      fovDeg: numberValue(item.fov),
      rangeMeters: numberValue(item.range),
      resolutionSpec: '320 x 180 simulator render',
      thermalCapable: false,
      streamProtocol: 'SIMULATOR_JPEG',
      webrtcEndpoint: '',
    };
  });
}

function parseWildlifeEvent(
  raw: unknown,
  publishedAt: string,
  animals: TrackedAnimal[],
  sensors: SeismicSensorNode[],
  cameras: FarmCamera[],
  activeIntruderIds: Set<string>,
): Incident | null {
  const event = record(raw);

  // Perimeter alerts and gate approach events are not confirmed crossings.
  if (event.type !== 'intrusion') return null;

  const message = stringValue(event.message);
  if (!/^INTRUSION CONFIRMED:/i.test(message)) return null;
  if (!message) return null;

  // All stages of one intrusion must resolve to the same simulator animal ID.
  const match = message.match(
    /(?:^|:\s*)([A-Za-z][A-Za-z _-]*?)\s+(IN-\d+)\b/i,
  );

  if (!match) return null;

  const speciesName = match[1]
    .trim()
    .replace(/[_-]+/g, ' ')
    .toLowerCase();

  const sourceAnimalId = match[2].toUpperCase();

  // A retained historical event must not keep an absent/outside animal active.
  if (!activeIntruderIds.has(sourceAnimalId)) return null;

  const animal = animals.find((item) => item.id === `SIM-${sourceAnimalId}`);

  const zone = animal?.zone ?? 'Unassigned Zone';
  const details = zoneDetails(zone);
  const x = animal?.position.x ?? 0;
  const z = animal?.position.z ?? 0;
  const riskLevel = riskFromSeverity(stringValue(event.severity));

  const sensorId = animal?.associatedSensorId ??
    nearestId(x, z, sensors, (sensor) => sensor.id, details.sensorId);
  const cameraId = animal?.associatedCameraId ??
    nearestId(x, z, cameras, (camera) => camera.id, details.cameraId);

  const speciesCategory: Incident['speciesCategory'] =
    speciesName === 'deer'
      ? 'cervid_deer'
      : speciesName === 'wild boar' || speciesName === 'boar'
        ? 'feral_boar'
        : speciesName === 'elephant'
          ? 'elephant'
          : 'other_wildlife';

  const animalType: AnimalClass =
    speciesName === 'deer'
      ? 'deer'
      : speciesName === 'wild boar' || speciesName === 'boar'
        ? 'wild_boar'
        : speciesName === 'elephant'
          ? 'elephant'
          : 'other_wildlife';

  const displaySpecies = speciesName
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    // Stable identity: every event stage for IN-001 updates one incident.
    id: `SIM-INTRUSION-${sourceAnimalId}`,
    title: `${displaySpecies} intrusion detected`,
    species: displaySpecies,
    speciesCategory,
    animalId: animal?.id ?? `SIM-${sourceAnimalId}`,
    animalClass: animalType,
    zoneName: zone,
    sectorCode: details.sectorCode,
    riskLevel,
    status: 'active',
    confidencePercent: animal ? Math.round(animal.confidence * 100) : 0,
    seismicPeakMmPerSec: 0,
    acousticDecibels: 0,
    detectedAtIso: animal?.detectionTimestampIso ?? publishedAt,
    lastUpdateIso: publishedAt,
    sensorNodeId: sensorId,
    cameraRefId: cameraId,
    estimatedCount: 1,
    directionVector: 'Not available',
    notes: `${message} Reported by VibraFauna Simulator V2. AI confidence, seismic peak, and acoustic measurements were not supplied by the intrusion event.`,
    acknowledged: false,
    reviewed: false,
    ...(animal ? {
      coordinates: animal.position,
      movementHistory: animal.trail,
    } : {}),
  };
}
function mapNotification(incident: Incident): AppNotificationItem {
  const animalType: AnimalClass = incident.animalClass ?? 'other_wildlife';

  return {
    id: `NOTIF-${incident.id}`,
    title: 'Wildlife intrusion detected',
    message: `${incident.species} reported near ${incident.zoneName}. ${incident.notes}`,
    animalType,
    animalLabel: incident.species,
    riskLevel: incident.riskLevel,
    timestampIso: incident.detectedAtIso,
    read: true,
    incidentId: incident.id,
    zoneName: incident.zoneName,
    cameraId: incident.cameraRefId,
    isDemoAlert: false,
  };
}

async function scheduleWildlifeNotification(incident: Incident): Promise<void> {
  const settings = useSettingsStore.getState();
  const riskLevel = notificationRisk(incident.riskLevel);

  if (!shouldDeliverNotification(settings, {
    type: 'simulator_wildlife',
    riskLevel,
  })) {
    return;
  }

  try {
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'VibraFauna: Wildlife detected',
        body: `${incident.species} detected near ${incident.zoneName}. Risk: ${incident.riskLevel}.`,
        sound: settings.notificationSound ? 'default' : undefined,
        data: {
          type: 'simulator_wildlife',
          incidentId: incident.id,
          riskLevel,
        },
      },
      trigger: null,
    });
  } catch (error) {
    console.warn('Unable to schedule simulator wildlife notification.', error);
  }
}

export function applySimulatorSnapshot(payload: unknown, latencyMs: number): void {
  const response = record(payload);
  if (response.status !== 'ok') {
    throw new Error(stringValue(response.message, 'Simulator has not published a snapshot.'));
  }

  const snapshot = record(response.snapshot);
  if (snapshot.schemaVersion !== 1) {
    throw new Error('Unsupported simulator snapshot schema.');
  }

  const publishedAt = stringValue(snapshot.publishedAt, new Date().toISOString());
  const rawCameraList = Array.isArray(snapshot.cameras) ? snapshot.cameras.map(record) : [];
  const rawSensorList = Array.isArray(snapshot.sensors) ? snapshot.sensors : [];

  const sensors = mapSensors(rawSensorList, publishedAt, rawCameraList);
  const cameras = mapCameras(rawCameraList, publishedAt, sensors);
  const rawAnimalList = Array.isArray(snapshot.animals) ? snapshot.animals : [];
  const animals = mapAnimals(rawAnimalList, publishedAt, cameras, sensors);
  const rawEvents = Array.isArray(snapshot.events) ? snapshot.events : [];

  const activeIntruderIds = new Set<string>(
    rawAnimalList
      .filter((raw) => {
        const animal = record(raw);
        return stringValue(animal.intrusionStage).toLowerCase() === 'inside';
      })
      .map((raw) => stringValue(record(raw).id).toUpperCase())
      .filter((id) => /^IN-\d+$/.test(id)),
  );

  useAnimalStore.setState({
    animals,
    isSimulationRunning: stringValue(snapshot.simulationStatus) === 'running',
  });
  useSensorStore.setState({ sensors });
  useCameraStore.setState({ cameras });

  // Multiple simulator events for the same animal become one incident.
  // Later events in the snapshot replace earlier stages for that animal.
  const incidentMap = new Map<string, Incident>();

  for (const rawEvent of rawEvents) {
    const incident = parseWildlifeEvent(
      rawEvent,
      publishedAt,
      animals,
      sensors,
      cameras,
      activeIntruderIds,
    );

    if (incident) {
      const previous = incidentMap.get(incident.id);
      incidentMap.set(
        incident.id,
        previous
          ? {
              ...previous,
              ...incident,
              detectedAtIso: previous.detectedAtIso,
              acknowledged: previous.acknowledged,
              reviewed: previous.reviewed,
            }
          : incident,
      );
    }
  }

  const incidentsFromFeed = [...incidentMap.values()];

  const currentIncidents = useIncidentStore.getState().incidents;
  const oldSimulatorIncidents = firstSnapshotReceived
    ? currentIncidents.filter((incident) =>
        incident.id.startsWith('SIM-INTRUSION-')
      )
    : [];

  const mergedIncidents = new Map<string, Incident>();

  for (const incident of oldSimulatorIncidents) {
    const isStillConfirmed = incidentMap.has(incident.id);

    mergedIncidents.set(
      incident.id,
      isStillConfirmed
        ? incident
        : {
            ...incident,
            status: 'resolved',
            riskLevel: 'low',
            lastUpdateIso: publishedAt,
          },
    );
  }

  for (const incident of incidentsFromFeed) {
    const existing = mergedIncidents.get(incident.id);

    mergedIncidents.set(
      incident.id,
      existing
        ? {
            ...incident,
            detectedAtIso: existing.detectedAtIso,
            status: existing.status,
            acknowledged: existing.acknowledged,
            reviewed: existing.reviewed,
            riskLevel: existing.status === 'resolved'
              ? 'low'
              : incident.riskLevel,
          }
        : incident,
    );
  }

  // Notify only once when a new intruding animal first appears.
  // Subsequent perimeter/crossing events update the same incident.
  const newWildlifeIncidents: Incident[] = [];

  for (const incident of incidentsFromFeed) {
    if (!seenEventIds.has(incident.id)) {
      if (firstSnapshotReceived) {
        newWildlifeIncidents.push(incident);
      }
      seenEventIds.add(incident.id);
    }
  }
  const previousActivities = firstSnapshotReceived
    ? useIncidentStore.getState().activities
    : [];

  const newActivities: ActivityEvent[] = newWildlifeIncidents.map((incident) => ({
    id: `ACT-${incident.id}`,
    type: 'system_sync',
    title: 'Wildlife event reported by simulator',
    description: incident.notes,
    timestampIso: incident.detectedAtIso,
    zoneName: incident.zoneName,
    severity: incident.riskLevel === 'high' || incident.riskLevel === 'critical'
      ? 'danger'
      : incident.riskLevel === 'moderate' || incident.riskLevel === 'elevated'
        ? 'warning'
        : 'info',
    nodeId: incident.sensorNodeId,
  }));

  useIncidentStore.setState({
    incidents: [...mergedIncidents.values()],
    activities: [...newActivities, ...previousActivities].slice(0, 100),
  });

  const currentNotifications = useNotificationStore.getState().notifications;
  const existingSimulatorNotifications = firstSnapshotReceived
    ? currentNotifications.filter((item) => item.id.startsWith('NOTIF-SIM-INTRUSION-'))
    : [];

  const notificationMap = new Map<string, AppNotificationItem>();
  for (const item of existingSimulatorNotifications) notificationMap.set(item.id, item);
  for (const incident of incidentsFromFeed) {
    const notification = mapNotification(incident);
    if (!notificationMap.has(notification.id)) {
      notificationMap.set(notification.id, notification);
    }
  }

  useNotificationStore.setState({
    notifications: [...notificationMap.values(), ...(firstSnapshotReceived
      ? currentNotifications.filter((item) => !item.id.startsWith('NOTIF-SIM-INTRUSION-'))
      : [])],
  });

  const unreadCount = useNotificationStore.getState().notifications.filter((item) => !item.read).length;
  useSettingsStore.setState({ unreadNotificationsCount: unreadCount });

  const metrics = record(snapshot.metrics);
  const wildlifeNearPerimeter = numberValue(metrics.wildlifeNearPerimeter);

  useConnectionStore.setState({
    connectionStatus: 'connected',
    backendReachable: true,
    latencyMs,
    gatewayVersion: 'VibraFauna Simulator V2',
    lastHeartbeatIso: new Date().toISOString(),
    camerasOnline: numberValue(metrics.camerasOnline),
    camerasTotal: numberValue(metrics.camerasTotal),
    sensorsOnline: numberValue(metrics.sensorsOnline),
    sensorsTotal: numberValue(metrics.sensorsTotal),
    animalsMonitored: animals.length,
    farmMonitoringStatus: incidentsFromFeed.length > 0
      ? 'active_intrusion'
      : wildlifeNearPerimeter > 0
        ? 'elevated_watch'
        : 'armed_optimal',
  });

  if (firstSnapshotReceived) {
    for (const incident of newWildlifeIncidents) {
      void scheduleWildlifeNotification(incident);
    }
  }

  firstSnapshotReceived = true;
}

