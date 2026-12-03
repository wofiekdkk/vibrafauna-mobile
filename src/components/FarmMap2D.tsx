import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Polygon,
  Polyline,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import {
  Camera,
  Compass,
  Eye,
  ExternalLink,
  Layers,
  Maximize2,
  Radio,
  ZoomIn,
  ZoomOut,
} from 'lucide-react-native';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants';
import {
  AnimalClass,
  FarmCamera,
  RiskLevel,
  SeismicSensorNode,
  TrackedAnimal,
} from '@/types';
import {
  buildCameraFovPath,
  DEFAULT_MAP_VIEWPORT,
  DEFAULT_WORLD_BOUNDS,
  FARM_BOUNDARY_WORLD,
  FARM_ZONES_WORLD,
  formatAnimalClassLabel,
  formatWorldCoords,
  worldPolygonToSvgPoints,
  worldToMap,
} from '@/utils/coordinates';
import { RiskBadge } from './RiskBadge';

export interface FarmMap2DProps {
  animals: TrackedAnimal[];
  cameras: FarmCamera[];
  sensors: SeismicSensorNode[];
  selectedAnimalId: string | null;
  selectedCameraId: string | null;
  onSelectAnimal: (animal: TrackedAnimal | null) => void;
  onSelectCamera: (camera: FarmCamera | null) => void;
  onOpenIncidentDetails: (incidentId: string, animalId?: string) => void;
  onOpenCameraDetails: (cameraId: string) => void;
}

export const FarmMap2D: React.FC<FarmMap2DProps> = ({
  animals,
  cameras,
  sensors,
  selectedAnimalId,
  selectedCameraId,
  onSelectAnimal,
  onSelectCamera,
  onOpenIncidentDetails,
  onOpenCameraDetails,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showZoneLabels, setShowZoneLabels] = useState<boolean>(true);
  const [showRiskOverlays, setShowRiskOverlays] = useState<boolean>(true);
  const [showTrails, setShowTrails] = useState<boolean>(true);
  const [showSensors, setShowSensors] = useState<boolean>(true);
  const [showLegend, setShowLegend] = useState<boolean>(true);

  const selectedAnimal = useMemo(
    () => animals.find((a) => a.id === selectedAnimalId) ?? null,
    [animals, selectedAnimalId]
  );

  const selectedCamera = useMemo(
    () => cameras.find((c) => c.id === selectedCameraId) ?? null,
    [cameras, selectedCameraId]
  );

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(2.25, Math.round((prev + 0.35) * 100) / 100));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(1, Math.round((prev - 0.35) * 100) / 100);
      if (next === 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetMap = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const focusWorldPoint = (worldX: number, worldZ: number) => {
    const pt = worldToMap(worldX, worldZ);
    const centerX = DEFAULT_MAP_VIEWPORT.width / 2;
    const centerY = DEFAULT_MAP_VIEWPORT.height / 2;

    setZoomLevel((z) => Math.max(z, 1.45));
    setPanOffset({
      x: Math.max(-140, Math.min(140, pt.mapX - centerX)),
      y: Math.max(-110, Math.min(110, pt.mapY - centerY)),
    });
  };

  const viewBoxString = useMemo(() => {
    const viewW = DEFAULT_MAP_VIEWPORT.width / zoomLevel;
    const viewH = DEFAULT_MAP_VIEWPORT.height / zoomLevel;
    const baseX = (DEFAULT_MAP_VIEWPORT.width - viewW) / 2 + panOffset.x;
    const baseY = (DEFAULT_MAP_VIEWPORT.height - viewH) / 2 + panOffset.y;
    const clampedX = Math.max(0, Math.min(DEFAULT_MAP_VIEWPORT.width - viewW, baseX));
    const clampedY = Math.max(0, Math.min(DEFAULT_MAP_VIEWPORT.height - viewH, baseY));

    return `${clampedX.toFixed(1)} ${clampedY.toFixed(1)} ${viewW.toFixed(1)} ${viewH.toFixed(1)}`;
  }, [zoomLevel, panOffset]);

  const boundaryPoints = useMemo(
    () => worldPolygonToSvgPoints(FARM_BOUNDARY_WORLD),
    []
  );

  return (
    <View style={styles.wrapper}>
      {/* Top Map Toolbar */}
      <View style={styles.toolbarRow}>
        <View style={styles.zoomGroup}>
          <Pressable
            onPress={handleZoomIn}
            style={({ pressed }) => [styles.toolBtn, pressed && styles.toolBtnPressed]}
            accessibilityLabel="Zoom in map"
          >
            <ZoomIn size={15} color={Colors.brand.emeraldBright} />
            <Text style={styles.toolBtnText}>Zoom In</Text>
          </Pressable>

          <Pressable
            onPress={handleZoomOut}
            style={({ pressed }) => [styles.toolBtn, pressed && styles.toolBtnPressed]}
            accessibilityLabel="Zoom out map"
          >
            <ZoomOut size={15} color={Colors.text.primary} />
            <Text style={styles.toolBtnText}>Out</Text>
          </Pressable>

          <Pressable
            onPress={handleResetMap}
            style={({ pressed }) => [styles.toolBtn, pressed && styles.toolBtnPressed]}
            accessibilityLabel="Reset map zoom"
          >
            <Maximize2 size={14} color={Colors.text.secondary} />
            <Text style={styles.toolBtnText}>Reset ({zoomLevel.toFixed(1)}x)</Text>
          </Pressable>
        </View>

        <View style={styles.coordTag}>
          <Compass size={12} color={Colors.brand.emeraldBright} />
          <Text style={styles.coordTagText}>X/Z World Grid</Text>
        </View>
      </View>

      {/* Layer Toggles */}
      <View style={styles.layerBar}>
        <Pressable
          onPress={() => setShowZoneLabels((v) => !v)}
          style={[styles.layerChip, showZoneLabels && styles.layerChipActive]}
        >
          <Text style={[styles.layerChipText, showZoneLabels && styles.layerChipTextActive]}>
            Zone Labels
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setShowRiskOverlays((v) => !v)}
          style={[styles.layerChip, showRiskOverlays && styles.layerChipActive]}
        >
          <Text style={[styles.layerChipText, showRiskOverlays && styles.layerChipTextActive]}>
            Risk Overlays
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setShowTrails((v) => !v)}
          style={[styles.layerChip, showTrails && styles.layerChipActive]}
        >
          <Text style={[styles.layerChipText, showTrails && styles.layerChipTextActive]}>
            Trails
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setShowSensors((v) => !v)}
          style={[styles.layerChip, showSensors && styles.layerChipActive]}
        >
          <Text style={[styles.layerChipText, showSensors && styles.layerChipTextActive]}>
            Sensors (10)
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setShowLegend((v) => !v)}
          style={[styles.layerChip, showLegend && styles.layerChipActive]}
        >
          <Layers size={11} color={showLegend ? Colors.brand.emeraldBright : Colors.text.muted} />
          <Text style={[styles.layerChipText, showLegend && styles.layerChipTextActive]}>
            Legend
          </Text>
        </Pressable>
      </View>

      {/* Interactive SVG Canvas */}
      <View style={styles.svgCanvasContainer}>
        <Svg
          width="100%"
          height={315}
          viewBox={viewBoxString}
          preserveAspectRatio="xMidYMid meet"
        >
          <Defs>
            <SvgLinearGradient id="mapBgGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#07121E" />
              <Stop offset="100%" stopColor="#0A1929" />
            </SvgLinearGradient>

            <SvgLinearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="rgba(56, 189, 248, 0.28)" />
              <Stop offset="100%" stopColor="rgba(14, 116, 144, 0.36)" />
            </SvgLinearGradient>

            <SvgLinearGradient id="grazingGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="rgba(16, 185, 129, 0.18)" />
              <Stop offset="100%" stopColor="rgba(15, 61, 41, 0.30)" />
            </SvgLinearGradient>
          </Defs>

          {/* Base Canvas */}
          <Rect
            x={0}
            y={0}
            width={DEFAULT_MAP_VIEWPORT.width}
            height={DEFAULT_MAP_VIEWPORT.height}
            fill="url(#mapBgGrad)"
          />

          {/* World Coordinate Grid */}
          {[-200, -150, -100, -50, 0, 50, 100, 150, 200].map((worldX) => {
            const ptTop = worldToMap(worldX, DEFAULT_WORLD_BOUNDS.minZ);
            const ptBottom = worldToMap(worldX, DEFAULT_WORLD_BOUNDS.maxZ);

            return (
              <Line
                key={`grid-x-${worldX}`}
                x1={ptTop.mapX}
                y1={ptTop.mapY}
                x2={ptBottom.mapX}
                y2={ptBottom.mapY}
                stroke={worldX === 0 ? 'rgba(52, 211, 153, 0.18)' : 'rgba(148, 163, 184, 0.07)'}
                strokeWidth={worldX === 0 ? 1.1 : 0.7}
              />
            );
          })}

          {[-150, -100, -50, 0, 50, 100, 150].map((worldZ) => {
            const ptLeft = worldToMap(DEFAULT_WORLD_BOUNDS.minX, worldZ);
            const ptRight = worldToMap(DEFAULT_WORLD_BOUNDS.maxX, worldZ);

            return (
              <Line
                key={`grid-z-${worldZ}`}
                x1={ptLeft.mapX}
                y1={ptLeft.mapY}
                x2={ptRight.mapX}
                y2={ptRight.mapY}
                stroke={worldZ === 0 ? 'rgba(52, 211, 153, 0.18)' : 'rgba(148, 163, 184, 0.07)'}
                strokeWidth={worldZ === 0 ? 1.1 : 0.7}
              />
            );
          })}

          {/* Farm Perimeter */}
          <Polygon
            points={boundaryPoints}
            fill="rgba(15, 61, 41, 0.12)"
            stroke={Colors.brand.emeraldMuted}
            strokeWidth={2}
            strokeDasharray="6 4"
          />

          {/* Farm Zones & Risk Overlays */}
          {FARM_ZONES_WORLD.map((zone) => {
            const pts = worldPolygonToSvgPoints(zone.worldPoints);
            const labelPos = worldToMap(zone.labelAnchor.x, zone.labelAnchor.z);
            const zoneStyle = resolveZoneVisuals(zone.kind, zone.baseRisk, showRiskOverlays);

            return (
              <G key={zone.id}>
                <Polygon
                  points={pts}
                  fill={zoneStyle.fill}
                  stroke={zoneStyle.stroke}
                  strokeWidth={zoneStyle.strokeWidth}
                  strokeDasharray={zoneStyle.dashArray}
                />

                {showZoneLabels ? (
                  <G>
                    <SvgText
                      x={labelPos.mapX}
                      y={labelPos.mapY - 3}
                      fill={zoneStyle.labelColor}
                      fontSize={9.5}
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {zone.name.toUpperCase()}
                    </SvgText>

                    <SvgText
                      x={labelPos.mapX}
                      y={labelPos.mapY + 8}
                      fill="rgba(248, 250, 252, 0.65)"
                      fontSize={7.5}
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {zone.sectorCode}
                    </SvgText>
                  </G>
                ) : null}
              </G>
            );
          })}

          {/* Camera FOV Cones */}
          {cameras.map((cam) => {
            if (cam.status === 'offline') return null;

            const isSelected = cam.id === selectedCameraId;
            const fovPath = buildCameraFovPath(
              cam.position,
              cam.headingDeg,
              cam.fovDeg,
              cam.rangeMeters
            );

            const coneFill =
              cam.status === 'alert_locked'
                ? 'rgba(239, 68, 68, 0.16)'
                : isSelected
                ? 'rgba(52, 211, 153, 0.22)'
                : 'rgba(16, 185, 129, 0.09)';

            const coneStroke =
              cam.status === 'alert_locked'
                ? 'rgba(248, 113, 113, 0.45)'
                : 'rgba(52, 211, 153, 0.28)';

            return (
              <Path
                key={`fov-${cam.id}`}
                d={fovPath}
                fill={coneFill}
                stroke={coneStroke}
                strokeWidth={0.8}
              />
            );
          })}

          {/* Seismic Sensor Nodes */}
          {showSensors
            ? sensors.map((sensor) => {
                const pt = worldToMap(sensor.position.x, sensor.position.z);

                const color = !sensor.online
                  ? Colors.text.disabled
                  : sensor.signalStatus === 'critical_spike'
                  ? Colors.status.highRisk
                  : sensor.signalStatus === 'elevated_vibration'
                  ? Colors.status.warning
                  : Colors.status.info;

                return (
                  <G key={sensor.id}>
                    {sensor.signalStatus === 'critical_spike' ? (
                      <Circle
                        cx={pt.mapX}
                        cy={pt.mapY}
                        r={10}
                        fill="rgba(239, 68, 68, 0.18)"
                        stroke="rgba(239, 68, 68, 0.5)"
                        strokeWidth={0.8}
                      />
                    ) : null}

                    <Circle
                      cx={pt.mapX}
                      cy={pt.mapY}
                      r={4}
                      fill="#070D19"
                      stroke={color}
                      strokeWidth={1.6}
                    />

                    <SvgText
                      x={pt.mapX}
                      y={pt.mapY + 10}
                      fill="rgba(148, 163, 184, 0.85)"
                      fontSize={6.8}
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {sensor.id}
                    </SvgText>
                  </G>
                );
              })
            : null}

          {/* Camera Markers */}
          {cameras.map((cam) => {
            const pt = worldToMap(cam.position.x, cam.position.z);
            const isSelected = cam.id === selectedCameraId;

            const strokeColor =
              cam.status === 'alert_locked'
                ? Colors.status.highRiskSoft
                : cam.status === 'standby'
                ? Colors.status.warningSoft
                : Colors.brand.emeraldBright;

            return (
              <G
                key={cam.id}
                onPress={() => {
                  onSelectAnimal(null);
                  onSelectCamera(cam);
                  focusWorldPoint(cam.position.x, cam.position.z);
                }}
              >
                {isSelected ? (
                  <Circle
                    cx={pt.mapX}
                    cy={pt.mapY}
                    r={13}
                    fill="rgba(52, 211, 153, 0.22)"
                    stroke={Colors.brand.emeraldBright}
                    strokeWidth={1.3}
                  />
                ) : null}

                <Rect
                  x={pt.mapX - 6.5}
                  y={pt.mapY - 6.5}
                  width={13}
                  height={13}
                  rx={3.5}
                  fill="#0B1324"
                  stroke={strokeColor}
                  strokeWidth={1.8}
                />

                <Circle cx={pt.mapX} cy={pt.mapY} r={2.4} fill={strokeColor} />

                <SvgText
                  x={pt.mapX}
                  y={pt.mapY - 9}
                  fill="#F8FAFC"
                  fontSize={7.2}
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {cam.id}
                </SvgText>
              </G>
            );
          })}

          {/* Animal Movement Trails */}
          {showTrails
            ? animals.map((animal) => {
                if (animal.trail.length < 2) return null;

                const color = getAnimalMarkerColor(animal.animalClass, animal.risk);

                const polyPoints = animal.trail
                  .map((t) => {
                    const p = worldToMap(t.x, t.z);
                    return `${p.mapX},${p.mapY}`;
                  })
                  .join(' ');

                return (
                  <G key={`trail-${animal.id}`}>
                    <Polyline
                      points={polyPoints}
                      fill="none"
                      stroke={color}
                      strokeWidth={2}
                      strokeDasharray="3 2"
                      strokeOpacity={0.78}
                    />

                    {animal.trail.slice(0, -1).map((t, idx) => {
                      const p = worldToMap(t.x, t.z);

                      return (
                        <Circle
                          key={`trail-pt-${animal.id}-${idx}`}
                          cx={p.mapX}
                          cy={p.mapY}
                          r={2.2}
                          fill={color}
                          fillOpacity={0.55}
                        />
                      );
                    })}
                  </G>
                );
              })
            : null}

          {/* Animal Markers */}
          {animals.map((animal) => {
            const pt = worldToMap(animal.position.x, animal.position.z);
            const isSelected = animal.id === selectedAnimalId;
            const markerColor = getAnimalMarkerColor(animal.animalClass, animal.risk);
            const shortCode = getAnimalShortCode(animal.animalClass);

            return (
              <G
                key={animal.id}
                onPress={() => {
                  onSelectCamera(null);
                  onSelectAnimal(animal);
                  focusWorldPoint(animal.position.x, animal.position.z);
                }}
              >
                {isSelected || animal.risk === 'critical' || animal.risk === 'high' ? (
                  <Circle
                    cx={pt.mapX}
                    cy={pt.mapY}
                    r={isSelected ? 15 : 12}
                    fill={
                      animal.risk === 'critical' || animal.risk === 'high'
                        ? 'rgba(239, 68, 68, 0.24)'
                        : 'rgba(52, 211, 153, 0.24)'
                    }
                    stroke={isSelected ? '#FFFFFF' : markerColor}
                    strokeWidth={isSelected ? 1.5 : 1}
                  />
                ) : null}

                <Circle
                  cx={pt.mapX}
                  cy={pt.mapY}
                  r={8.5}
                  fill={markerColor}
                  stroke="#070D19"
                  strokeWidth={1.8}
                />

                <SvgText
                  x={pt.mapX}
                  y={pt.mapY + 2.8}
                  fill="#070D19"
                  fontSize={7.5}
                  fontWeight="800"
                  textAnchor="middle"
                >
                  {shortCode}
                </SvgText>

                <SvgText
                  x={pt.mapX}
                  y={pt.mapY + 17}
                  fill="#F8FAFC"
                  fontSize={7.5}
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {animal.id.replace('ANM-', '')}
                </SvgText>
              </G>
            );
          })}

          {/* Compass & Coordinate Scale */}
          <G>
            <Rect
              x={10}
              y={8}
              width={132}
              height={18}
              rx={5}
              fill="rgba(7, 13, 25, 0.82)"
              stroke="rgba(52, 211, 153, 0.35)"
              strokeWidth={0.8}
            />

            <SvgText x={17} y={20} fill="#34D399" fontSize={7.8} fontWeight="700">
              N ↑ WORLD X: ±250m | Z: ±200m
            </SvgText>
          </G>
        </Svg>
      </View>

      {/* Map Legend */}
      {showLegend ? (
        <View style={styles.legendCard}>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
              <Text style={styles.legendText}>EL / WB / HM (High Risk)</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.legendText}>WL (Elevated Wildlife)</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.legendText}>CW / DR (Livestock & Low)</Text>
            </View>
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={styles.legendSquareCam} />
              <Text style={styles.legendText}>CAM-01..08 (Tap for Feed)</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={styles.legendCircleSensor} />
              <Text style={styles.legendText}>SEIS-01..10 (Geophone)</Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* Selected Animal Inspector */}
      {selectedAnimal ? (
        <View style={styles.inspectorCard}>
          <View style={styles.inspectorHeader}>
            <View style={styles.inspectorTitleBlock}>
              <Text style={styles.inspectorEyebrow}>
                SELECTED ANIMAL MARKER • DEMO KINEMATICS
              </Text>

              <Text style={styles.inspectorTitle}>
                {selectedAnimal.label} ({selectedAnimal.id})
              </Text>

              <Text style={styles.inspectorMeta}>
                {formatAnimalClassLabel(selectedAnimal.animalClass)} • Confidence:{' '}
                {selectedAnimal.confidence}% • State:{' '}
                {selectedAnimal.movementState.toUpperCase()}
              </Text>
            </View>

            <RiskBadge level={selectedAnimal.risk} size="sm" />
          </View>

          <View style={styles.inspectorCoordsRow}>
            <Text style={styles.inspectorCoordText}>
              {formatWorldCoords(selectedAnimal.position)}
            </Text>

            <Text style={styles.inspectorCoordText}>
              Zone: {selectedAnimal.zone} ({selectedAnimal.associatedCameraId})
            </Text>
          </View>

          <View style={styles.inspectorActions}>
            <Pressable
              onPress={() =>
                onOpenIncidentDetails(
                  selectedAnimal.associatedIncidentId ?? 'INC-2025-0892',
                  selectedAnimal.id
                )
              }
              style={({ pressed }) => [
                styles.primaryInspectBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <ExternalLink size={14} color={Colors.text.inverse} />
              <Text style={styles.primaryInspectBtnText}>Open Incident Details</Text>
            </Pressable>

            <Pressable
              onPress={() => onOpenCameraDetails(selectedAnimal.associatedCameraId)}
              style={({ pressed }) => [
                styles.secondaryInspectBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Camera size={14} color={Colors.brand.emeraldBright} />
              <Text style={styles.secondaryInspectBtnText}>
                {selectedAnimal.associatedCameraId}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Selected Camera Inspector */}
      {selectedCamera ? (
        <View style={styles.inspectorCard}>
          <View style={styles.inspectorHeader}>
            <View style={styles.inspectorTitleBlock}>
              <Text style={styles.inspectorEyebrow}>SELECTED PERIMETER CAMERA</Text>

              <Text style={styles.inspectorTitle}>
                {selectedCamera.id} — {selectedCamera.name}
              </Text>

              <Text style={styles.inspectorMeta}>
                Zone: {selectedCamera.zone} • Linked Sensor:{' '}
                {selectedCamera.associatedSensorId}
              </Text>
            </View>

            <View style={styles.camStatusBadge}>
              <Radio size={12} color={Colors.brand.emeraldBright} />
              <Text style={styles.camStatusText}>
                {selectedCamera.status.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.inspectorCoordsRow}>
            <Text style={styles.inspectorCoordText}>
              {formatWorldCoords(selectedCamera.position)} • Heading{' '}
              {selectedCamera.headingDeg}°
            </Text>
          </View>

          <View style={styles.inspectorActions}>
            <Pressable
              onPress={() => onOpenCameraDetails(selectedCamera.id)}
              style={({ pressed }) => [
                styles.primaryInspectBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Eye size={14} color={Colors.text.inverse} />
              <Text style={styles.primaryInspectBtnText}>Open Camera Details</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
};

function resolveZoneVisuals(
  kind: string,
  baseRisk: RiskLevel,
  showRiskOverlays: boolean
) {
  if (showRiskOverlays && (baseRisk === 'high' || baseRisk === 'critical')) {
    return {
      fill: 'rgba(239, 68, 68, 0.16)',
      stroke: 'rgba(248, 113, 113, 0.65)',
      strokeWidth: 1.4,
      dashArray: '4 2',
      labelColor: '#FCA5A5',
    };
  }

  switch (kind) {
    case 'water':
      return {
        fill: 'url(#waterGrad)',
        stroke: 'rgba(56, 189, 248, 0.6)',
        strokeWidth: 1.3,
        dashArray: undefined,
        labelColor: '#7DD3FC',
      };

    case 'grazing':
      return {
        fill: 'url(#grazingGrad)',
        stroke: 'rgba(16, 185, 129, 0.5)',
        strokeWidth: 1.2,
        dashArray: undefined,
        labelColor: '#6EE7B7',
      };

    case 'shelter':
      return {
        fill: 'rgba(245, 158, 11, 0.14)',
        stroke: 'rgba(251, 191, 36, 0.55)',
        strokeWidth: 1.3,
        dashArray: undefined,
        labelColor: '#FDE68A',
      };

    case 'ne_perimeter':
    case 'south_perimeter':
    default:
      return {
        fill: 'rgba(30, 41, 59, 0.45)',
        stroke: 'rgba(148, 163, 184, 0.45)',
        strokeWidth: 1.2,
        dashArray: '3 3',
        labelColor: '#E2E8F0',
      };
  }
}

function getAnimalMarkerColor(animalClass: AnimalClass, risk: RiskLevel): string {
  if (risk === 'critical' || animalClass === 'elephant') return '#EF4444';

  if (risk === 'high' || animalClass === 'wild_boar' || animalClass === 'human') {
    return '#F87171';
  }

  if (risk === 'elevated' || animalClass === 'other_wildlife') return '#F59E0B';
  if (animalClass === 'cow') return '#10B981';

  return '#38BDF8';
}

function getAnimalShortCode(animalClass: AnimalClass): string {
  switch (animalClass) {
    case 'elephant':
      return 'EL';
    case 'wild_boar':
      return 'WB';
    case 'human':
      return 'HM';
    case 'cow':
      return 'CW';
    case 'deer':
      return 'DR';
    case 'other_wildlife':
    default:
      return 'WL';
  }
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  zoomGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.background.secondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  toolBtnPressed: {
    opacity: 0.75,
  },
  toolBtnText: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
  },
  coordTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.brand.forestDark,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
  },
  coordTagText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
  layerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  layerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  layerChipActive: {
    backgroundColor: Colors.brand.forest,
    borderColor: Colors.border.emerald,
  },
  layerChipText: {
    fontSize: 10,
    fontWeight: Typography.weight.semibold,
    color: Colors.text.muted,
  },
  layerChipTextActive: {
    color: Colors.brand.emeraldBright,
  },
  svgCanvasContainer: {
    borderRadius: Radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.default,
    backgroundColor: '#07121E',
  },
  legendCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: Radii.md,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
    gap: 6,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendSquareCam: {
    width: 9,
    height: 9,
    borderRadius: 2,
    backgroundColor: '#0B1324',
    borderWidth: 1.5,
    borderColor: Colors.brand.emeraldBright,
  },
  legendCircleSensor: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#070D19',
    borderWidth: 1.5,
    borderColor: Colors.status.info,
  },
  legendText: {
    fontSize: 10,
    color: Colors.text.secondary,
    fontWeight: Typography.weight.medium,
  },
  inspectorCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
    gap: Spacing.xs,
  },
  inspectorHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  inspectorTitleBlock: {
    flex: 1,
  },
  inspectorEyebrow: {
    fontSize: 9,
    fontWeight: Typography.weight.heavy,
    color: Colors.brand.emeraldBright,
    letterSpacing: 0.7,
  },
  inspectorTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    marginTop: 2,
  },
  inspectorMeta: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  inspectorCoordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  inspectorCoordText: {
    fontSize: 11,
    fontFamily: Typography.fontFamily.mono,
    color: Colors.status.info,
  },
  inspectorActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 6,
  },
  primaryInspectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.brand.emeraldMuted,
    paddingVertical: 9,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
  },
  primaryInspectBtnText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.text.inverse,
  },
  secondaryInspectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: Colors.background.card,
    paddingVertical: 9,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
  },
  secondaryInspectBtnText: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
  camStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.brand.forest,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
  },
  camStatusText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
});