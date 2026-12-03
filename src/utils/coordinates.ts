import { AnimalClass, FarmZonePolygon, WorldPosition3D } from '@/types';

/**
 * Isolated World-Coordinate Transformation Configuration.
 * Simulator world space uses X (West-East meters) and Z (North-South meters),
 * with Y representing elevation.
 * Keeps coordinate math decoupled so the D:\VibraFauna 3D simulator can bind directly in Part 3.
 */
export interface WorldBoundsConfig {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface MapViewportConfig {
  width: number;
  height: number;
  padding: number;
}

export const DEFAULT_WORLD_BOUNDS: WorldBoundsConfig = {
  minX: -250,
  maxX: 250,
  minZ: -200,
  maxZ: 200,
};

export const DEFAULT_MAP_VIEWPORT: MapViewportConfig = {
  width: 500,
  height: 400,
  padding: 24,
};

export interface MapPoint2D {
  mapX: number;
  mapY: number;
}

/**
 * Transforms simulator world (X, Z) coordinates to 2D SVG canvas (mapX, mapY).
 */
export function worldToMap(
  worldX: number,
  worldZ: number,
  bounds: WorldBoundsConfig = DEFAULT_WORLD_BOUNDS,
  viewport: MapViewportConfig = DEFAULT_MAP_VIEWPORT
): MapPoint2D {
  const usableWidth = viewport.width - viewport.padding * 2;
  const usableHeight = viewport.height - viewport.padding * 2;

  const normX = (worldX - bounds.minX) / (bounds.maxX - bounds.minX);
  const normZ = (worldZ - bounds.minZ) / (bounds.maxZ - bounds.minZ);

  const mapX = viewport.padding + normX * usableWidth;
  const mapY = viewport.padding + normZ * usableHeight;

  return {
    mapX: Math.round(mapX * 10) / 10,
    mapY: Math.round(mapY * 10) / 10,
  };
}

/**
 * Inverse transform: converts 2D SVG canvas coordinates back into simulator world (X, Z).
 */
export function mapToWorld(
  mapX: number,
  mapY: number,
  bounds: WorldBoundsConfig = DEFAULT_WORLD_BOUNDS,
  viewport: MapViewportConfig = DEFAULT_MAP_VIEWPORT
): { x: number; z: number } {
  const usableWidth = viewport.width - viewport.padding * 2;
  const usableHeight = viewport.height - viewport.padding * 2;

  const normX = (mapX - viewport.padding) / usableWidth;
  const normZ = (mapY - viewport.padding) / usableHeight;

  const x = bounds.minX + normX * (bounds.maxX - bounds.minX);
  const z = bounds.minZ + normZ * (bounds.maxZ - bounds.minZ);

  return {
    x: Math.round(x * 10) / 10,
    z: Math.round(z * 10) / 10,
  };
}

/**
 * Converts an array of world {x, z} vertices into an SVG Polygon points string.
 */
export function worldPolygonToSvgPoints(
  points: Array<{ x: number; z: number }>,
  bounds: WorldBoundsConfig = DEFAULT_WORLD_BOUNDS,
  viewport: MapViewportConfig = DEFAULT_MAP_VIEWPORT
): string {
  return points
    .map((pt) => {
      const { mapX, mapY } = worldToMap(pt.x, pt.z, bounds, viewport);
      return `${mapX},${mapY}`;
    })
    .join(' ');
}

/**
 * Builds an SVG扇形 (FOV sector path) for a camera positioned in world space.
 */
export function buildCameraFovPath(
  position: WorldPosition3D,
  headingDeg: number,
  fovDeg: number,
  rangeMeters: number,
  bounds: WorldBoundsConfig = DEFAULT_WORLD_BOUNDS,
  viewport: MapViewportConfig = DEFAULT_MAP_VIEWPORT
): string {
  const origin = worldToMap(position.x, position.z, bounds, viewport);
  const startAngleRad = ((headingDeg - fovDeg / 2 - 90) * Math.PI) / 180;
  const endAngleRad = ((headingDeg + fovDeg / 2 - 90) * Math.PI) / 180;

  const scaleFactor =
    (viewport.width - viewport.padding * 2) / (bounds.maxX - bounds.minX);
  const radiusPx = rangeMeters * scaleFactor;

  const x1 = origin.mapX + radiusPx * Math.cos(startAngleRad);
  const y1 = origin.mapY + radiusPx * Math.sin(startAngleRad);
  const x2 = origin.mapX + radiusPx * Math.cos(endAngleRad);
  const y2 = origin.mapY + radiusPx * Math.sin(endAngleRad);

  return `M ${origin.mapX} ${origin.mapY} L ${x1.toFixed(1)} ${y1.toFixed(
    1
  )} A ${radiusPx.toFixed(1)} ${radiusPx.toFixed(1)} 0 0 1 ${x2.toFixed(
    1
  )} ${y2.toFixed(1)} Z`;
}

export function formatWorldCoords(pos?: WorldPosition3D): string {
  if (!pos) return 'X: 0.0m, Y: 0.0m, Z: 0.0m';
  return `X: ${pos.x.toFixed(1)}m • Y: ${pos.y.toFixed(1)}m • Z: ${pos.z.toFixed(1)}m`;
}

export function formatAnimalClassLabel(animalClass: AnimalClass): string {
  switch (animalClass) {
    case 'cow':
      return 'Cow (Livestock)';
    case 'wild_boar':
      return 'Wild Boar';
    case 'human':
      return 'Human Intruder';
    case 'deer':
      return 'Deer';
    case 'elephant':
      return 'Elephant';
    case 'other_wildlife':
    default:
      return 'Other Wildlife';
  }
}

export const FARM_BOUNDARY_WORLD: Array<{ x: number; z: number }> = [
  { x: -230, z: -180 },
  { x: 230, z: -180 },
  { x: 230, z: 180 },
  { x: -230, z: 180 },
];

export const FARM_ZONES_WORLD: FarmZonePolygon[] = [
  {
    id: 'ZONE-NE-PERIM',
    name: 'North-East Perimeter',
    sectorCode: 'NEP-04',
    kind: 'ne_perimeter',
    worldPoints: [
      { x: 35, z: -175 },
      { x: 225, z: -175 },
      { x: 225, z: -45 },
      { x: 35, z: -45 },
    ],
    labelAnchor: { x: 130, z: -115 },
    baseRisk: 'high',
  },
  {
    id: 'ZONE-GRAZING',
    name: 'Grazing Area',
    sectorCode: 'GRZ-03',
    kind: 'grazing',
    worldPoints: [
      { x: -220, z: -165 },
      { x: 20, z: -165 },
      { x: 20, z: 25 },
      { x: -220, z: 25 },
    ],
    labelAnchor: { x: -105, z: -75 },
    baseRisk: 'low',
  },
  {
    id: 'ZONE-SHELTER',
    name: 'Livestock Shelter',
    sectorCode: 'SHL-02',
    kind: 'shelter',
    worldPoints: [
      { x: -95, z: -35 },
      { x: 45, z: -35 },
      { x: 45, z: 55 },
      { x: -95, z: 55 },
    ],
    labelAnchor: { x: -25, z: 10 },
    baseRisk: 'moderate',
  },
  {
    id: 'ZONE-WATER',
    name: 'Water Area',
    sectorCode: 'WTR-06',
    kind: 'water',
    worldPoints: [
      { x: 60, z: -30 },
      { x: 215, z: -30 },
      { x: 215, z: 85 },
      { x: 60, z: 85 },
    ],
    labelAnchor: { x: 138, z: 28 },
    baseRisk: 'elevated',
  },
  {
    id: 'ZONE-SOUTH-PERIM',
    name: 'South Perimeter',
    sectorCode: 'SP-05',
    kind: 'south_perimeter',
    worldPoints: [
      { x: -225, z: 95 },
      { x: 225, z: 95 },
      { x: 225, z: 175 },
      { x: -225, z: 175 },
    ],
    labelAnchor: { x: 0, z: 140 },
    baseRisk: 'high',
  },
];

export function resolveZoneForWorldCoord(x: number, z: number): {
  zone: string;
  sectorCode: string;
  associatedCameraId: string;
  associatedSensorId: string;
} {
  if (x >= 35 && z <= -45) {
    return {
      zone: 'North-East Perimeter',
      sectorCode: 'NEP-04',
      associatedCameraId: 'CAM-04',
      associatedSensorId: 'SEIS-04',
    };
  }
  if (z >= 95) {
    return {
      zone: 'South Perimeter',
      sectorCode: 'SP-05',
      associatedCameraId: 'CAM-05',
      associatedSensorId: 'SEIS-05',
    };
  }
  if (x >= -95 && x <= 45 && z >= -35 && z <= 55) {
    return {
      zone: 'Livestock Shelter',
      sectorCode: 'SHL-02',
      associatedCameraId: 'CAM-02',
      associatedSensorId: 'SEIS-02',
    };
  }
  if (x >= 60 && z >= -30 && z <= 85) {
    return {
      zone: 'Water Area',
      sectorCode: 'WTR-06',
      associatedCameraId: 'CAM-06',
      associatedSensorId: 'SEIS-06',
    };
  }
  if (x <= -170) {
    return {
      zone: 'West Boundary',
      sectorCode: 'WB-08',
      associatedCameraId: 'CAM-08',
      associatedSensorId: 'SEIS-08',
    };
  }
  if (x >= 175) {
    return {
      zone: 'East Boundary',
      sectorCode: 'EB-07',
      associatedCameraId: 'CAM-07',
      associatedSensorId: 'SEIS-07',
    };
  }
  return {
    zone: 'Grazing Area',
    sectorCode: 'GRZ-03',
    associatedCameraId: 'CAM-03',
    associatedSensorId: 'SEIS-03',
  };
}