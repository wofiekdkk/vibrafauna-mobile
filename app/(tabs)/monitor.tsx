import React, { useEffect } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Activity,
  Camera,
  Footprints,
  Pause,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Zap,
} from 'lucide-react-native';

import {
  AppHeader,
  FarmMap2D,
  RiskBadge,
  SectionHeader,
  StatusIndicator,
} from '@/components';

import { Colors, Radii, Spacing, Typography } from '@/constants';
import {
  useAnimalStore,
  useCameraStore,
  useIncidentStore,
  useSensorStore,
  useSettingsStore,
  useNotificationStore,
} from '@/store';

import {
  formatRelativeTime,
} from '@/utils/formatters';

import {
  formatWorldCoords,
} from '@/utils/coordinates';

import { TrackedAnimal, FarmCamera } from '@/types';

export default function MonitorScreen() {
  const router = useRouter();
  const farmName = useSettingsStore((s) => s.farmName);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const setDemoMode = useSettingsStore((s) => s.setDemoMode);
  const unreadCount = useNotificationStore((s) => s.notifications.filter((n) => !n.read).length);

  const animals = useAnimalStore((s) => s.animals);
  const selectedAnimalId = useAnimalStore((s) => s.selectedAnimalId);
  const isSimulationRunning = useAnimalStore((s) => s.isSimulationRunning);
  const simulationSpeedMultiplier = useAnimalStore((s) => s.simulationSpeedMultiplier);
  const tickCount = useAnimalStore((s) => s.tickCount);
  const selectAnimal = useAnimalStore((s) => s.selectAnimal);
  const toggleSimulation = useAnimalStore((s) => s.toggleSimulation);
  const setSimulationSpeed = useAnimalStore((s) => s.setSimulationSpeed);
  const stepSimulationTick = useAnimalStore((s) => s.stepSimulationTick);
  const resetAnimals = useAnimalStore((s) => s.resetAnimals);
  const setSimulationRunning = useAnimalStore((s) => s.setSimulationRunning);

  const cameras = useCameraStore((s) => s.cameras);
  const selectedCameraId = useCameraStore((s) => s.selectedCameraId);
  const selectCamera = useCameraStore((s) => s.selectCamera);

  const sensors = useSensorStore((s) => s.sensors);
  const pulseSensorReadings = useSensorStore((s) => s.pulseSensorReadings);
  const selectSensor = useSensorStore((s) => s.selectSensor);

  const incidents = useIncidentStore((s) => s.incidents);

  const selectedAnimal =
    animals.find((animal) => animal.id === selectedAnimalId) ?? null;

  const selectedCamera =
    cameras.find((camera) => camera.id === selectedCameraId) ?? null;

  const onlineSensors = sensors.filter((sensor) => sensor.online).length;
  const offlineSensors = sensors.length - onlineSensors;

  const onlineCameras = cameras.filter(
    (camera) => camera.status === 'online' || camera.status === 'alert_locked'
  ).length;

  // DEMO MODE: movement is generated locally by the existing animal store.
  // This is not a real AI detection or hardware telemetry stream.
  useEffect(() => {
    if (!demoMode || !isSimulationRunning) {
      return undefined;
    }

    const interval = setInterval(() => {
      stepSimulationTick();
      pulseSensorReadings();
    }, 1800);

    return () => clearInterval(interval);
  }, [
    demoMode,
    isSimulationRunning,
    stepSimulationTick,
    pulseSensorReadings,
  ]);

  useEffect(() => {
    if (!demoMode) setSimulationRunning(false);
  }, [demoMode, setSimulationRunning]);

  const handleAnimalSelect = (animal: TrackedAnimal | null) => {
    selectAnimal(animal?.id ?? null);

    if (animal) {
      selectCamera(null);
    }
  };

  const handleCameraSelect = (camera: FarmCamera | null) => {
    selectCamera(camera?.id ?? null);

    if (camera) {
      selectAnimal(null);
    }
  };

  const handleOpenIncident = (incidentId: string, animalId?: string) => {
    const incident = incidents.find((item) => item.id === incidentId);

    if (animalId) {
      selectAnimal(animalId);
    }

    if (!incident) {
      Alert.alert(
        'Demo animal selected',
        'This simulated animal does not currently have a matching incident record.'
      );
      return;
    }

    router.push({ pathname: '/incident/[id]', params: { id: incident.id } });
  };

  const handleOpenCamera = (cameraId: string) => {
    const camera = cameras.find((item) => item.id === cameraId);

    if (!camera) return;

    selectCamera(camera.id);
    selectAnimal(null);

    router.push({ pathname: '/camera/[id]', params: { id: camera.id } });
  };

  const handleReset = () => {
    Alert.alert(
      'Reset animal simulation?',
      'This restores the initial development animal positions and clears their generated movement trails.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAnimals();
            selectCamera(null);
          },
        },
      ]
    );
  };

  const handleStep = () => {
    stepSimulationTick();
    pulseSensorReadings();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="Farm Intelligence & Sensor Monitoring"
        demoMode={demoMode}
        connectionStatus={demoMode ? "demo" : "disconnected"}
        unreadCount={unreadCount}
        onPressNotifications={() => router.push("/notifications")}
        onPressDemoBadge={() => setDemoMode(!demoMode)}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.demoBanner}>
          <View style={styles.demoBannerTop}>
            <View style={styles.demoTitleRow}>
              <View style={styles.demoIcon}>
                <Activity size={17} color={Colors.status.demoText} />
              </View>
              <View style={styles.flexOne}>
                <Text style={styles.demoTitle}>DEVELOPMENT SIMULATION</Text>
                <Text style={styles.demoSubtitle}>
                  Synthetic animal movement and sensor readings
                </Text>
              </View>
            </View>

            <StatusIndicator
              variant="custom"
              customLabel="DEMO"
              customTone="emerald"
              compact
            />
          </View>

          <Text style={styles.demoDescription}>
            All positions, trails, and sensor readings shown here are
            development data generated locally. No real animal AI detection,
            connected cameras, or physical seismic sensors are being reported.
          </Text>
        </View>

        <SectionHeader
          title="Farm Overview"
          subtitle="Interactive X/Z world-coordinate map"
        />

        <View style={styles.metricsRow}>
          <Metric
            icon={<Footprints size={16} color={Colors.brand.emeraldBright} />}
            label="Tracked Animals"
            value={animals.length.toString()}
          />
          <Metric
            icon={<Camera size={16} color={Colors.status.info} />}
            label="Cameras"
            value={`${onlineCameras}/${cameras.length}`}
          />
          <Metric
            icon={<Radio size={16} color={Colors.status.warningSoft} />}
            label="Sensors"
            value={`${onlineSensors}/${sensors.length}`}
          />
        </View>

        <View style={styles.mapCard}>
          <View style={styles.mapHeader}>
            <View>
              <Text style={styles.cardTitle}>Green Valley Farm</Text>
              <Text style={styles.cardSubtitle}>
                Camera coverage, seismic nodes and tracked animals
              </Text>
            </View>

            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>SIMULATED</Text>
            </View>
          </View>

          <FarmMap2D
            animals={animals}
            cameras={cameras}
            sensors={sensors}
            selectedAnimalId={selectedAnimalId}
            selectedCameraId={selectedCameraId}
            onSelectAnimal={handleAnimalSelect}
            onSelectCamera={handleCameraSelect}
            onOpenIncidentDetails={handleOpenIncident}
            onOpenCameraDetails={handleOpenCamera}
          />
        </View>

        <SectionHeader
          title="Animal Movement Engine"
          subtitle={`Simulation tick ${tickCount} · ${animals.length} tracked entities`}
        />

        <View style={styles.simulationCard}>
          <View style={styles.simulationHeader}>
            <View style={styles.simulationStatus}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isSimulationRunning
                      ? Colors.brand.emeraldBright
                      : Colors.text.muted,
                  },
                ]}
              />
              <Text style={styles.simulationStatusText}>
                {isSimulationRunning ? 'MOVEMENT RUNNING' : 'MOVEMENT PAUSED'}
              </Text>
            </View>

            <Text style={styles.speedText}>
              {simulationSpeedMultiplier}x SPEED
            </Text>
          </View>

          <View style={styles.controlsRow}>
            <Pressable
              onPress={() => {
                if (!demoMode) {
                  Alert.alert('Demo mode required', 'Enable Demo Mode to run the local animal simulation.');
                  return;
                }
                toggleSimulation();
              }}
              style={[
                styles.primaryControl,
                !demoMode && styles.disabledControl,
              ]}
            >
              {isSimulationRunning ? (
                <Pause size={16} color="#FFFFFF" />
              ) : (
                <Play size={16} color="#FFFFFF" />
              )}
              <Text style={styles.primaryControlText}>
                {isSimulationRunning ? 'Pause' : 'Start'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleStep}
              style={styles.secondaryControl}
            >
              <Zap size={15} color={Colors.brand.emeraldBright} />
              <Text style={styles.secondaryControlText}>Step</Text>
            </Pressable>

            <Pressable
              onPress={() => setSimulationSpeed(
                simulationSpeedMultiplier === 1 ? 2 : 1
              )}
              style={styles.secondaryControl}
            >
              <Activity size={15} color={Colors.text.primary} />
              <Text style={styles.secondaryControlText}>
                {simulationSpeedMultiplier === 1 ? '2x Speed' : '1x Speed'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleReset}
              style={styles.iconControl}
            >
              <RotateCcw size={16} color={Colors.text.secondary} />
            </Pressable>
          </View>

          {!demoMode ? (
            <Text style={styles.warningText}>
              Demo Mode is disabled. Automatic simulation is paused.
            </Text>
          ) : null}

          <Text style={styles.simulationFootnote}>
            Movement is generated by the local Zustand simulation store.
            Press Step to advance one tick manually.
          </Text>
        </View>

        <SectionHeader
          title="Selected Animal"
          subtitle="Position and detection information"
        />

        {selectedAnimal ? (
          <View style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <View style={styles.flexOne}>
                <Text style={styles.cardTitle}>{selectedAnimal.label}</Text>
                <Text style={styles.cardSubtitle}>{selectedAnimal.id}</Text>
              </View>
              <RiskBadge level={selectedAnimal.risk} size="sm" />
            </View>

            <View style={styles.detailGrid}>
              <Detail label="Species" value={selectedAnimal.speciesName} />
              <Detail label="Class" value={selectedAnimal.animalClass.replace('_', ' ')} />
              <Detail label="Confidence" value={`${selectedAnimal.confidence}%`} />
              <Detail label="Movement" value={selectedAnimal.movementState} />
              <Detail label="Zone" value={selectedAnimal.zone} />
              <Detail label="Sector" value={selectedAnimal.sectorCode} />
              <Detail
                label="Coordinates"
                value={formatWorldCoords(selectedAnimal.position)}
              />
              <Detail
                label="Last update"
                value={formatRelativeTime(selectedAnimal.lastUpdateIso)}
              />
              <Detail label="Camera" value={selectedAnimal.associatedCameraId} />
              <Detail label="Sensor" value={selectedAnimal.associatedSensorId} />
            </View>

            <View style={styles.demoDataTag}>
              <Text style={styles.demoDataTagText}>
                SIMULATED ANIMAL DATA
              </Text>
            </View>

            <Pressable
              onPress={() => handleOpenIncident(
                selectedAnimal.associatedIncidentId ?? '',
                selectedAnimal.id
              )}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Inspect Associated Incident</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Select an animal marker on the map to inspect its position.
            </Text>
          </View>
        )}

        <SectionHeader
          title="Selected Camera"
          subtitle="Camera metadata and connection state"
        />

        {selectedCamera ? (
          <View style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <View style={styles.flexOne}>
                <Text style={styles.cardTitle}>{selectedCamera.name}</Text>
                <Text style={styles.cardSubtitle}>{selectedCamera.id}</Text>
              </View>
              <StatusIndicator
                variant="custom"
                customLabel={selectedCamera.status.toUpperCase()}
                customTone={selectedCamera.status === 'offline' ? 'red' : 'emerald'}
                compact
              />
            </View>

            <View style={styles.detailGrid}>
              <Detail label="Zone" value={selectedCamera.zone} />
              <Detail label="Sector" value={selectedCamera.sectorCode} />
              <Detail label="Sensor" value={selectedCamera.associatedSensorId} />
              <Detail label="Resolution" value={selectedCamera.resolutionSpec} />
              <Detail label="Last update" value={formatRelativeTime(selectedCamera.lastUpdateIso)} />
              <Detail label="Stream" value="Not connected" />
            </View>

            <View style={styles.cameraNotice}>
              <Camera size={16} color={Colors.status.warningSoft} />
              <Text style={styles.cameraNoticeText}>
                DEMO CAMERA — NOT CONNECTED. No live video is available.
              </Text>
            </View>

            <Pressable
              onPress={() => handleOpenCamera(selectedCamera.id)}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Camera information</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Select a camera marker on the map to inspect its metadata.
            </Text>
          </View>
        )}

        <SectionHeader
          title="Seismic Sensor Network"
          subtitle="Development sensor telemetry · SEIS-01 to SEIS-10"
          actionLabel="Refresh"
          onPressAction={pulseSensorReadings}
        />

        <View style={styles.sensorSummary}>
          <View style={styles.sensorSummaryItem}>
            <Text style={styles.sensorSummaryValue}>{onlineSensors}</Text>
            <Text style={styles.sensorSummaryLabel}>Online</Text>
          </View>
          <View style={styles.sensorSummaryItem}>
            <Text style={styles.sensorSummaryValue}>{offlineSensors}</Text>
            <Text style={styles.sensorSummaryLabel}>Offline</Text>
          </View>
          <View style={styles.sensorSummaryItem}>
            <Text style={styles.sensorSummaryValue}>{sensors.length}</Text>
            <Text style={styles.sensorSummaryLabel}>Total nodes</Text>
          </View>
        </View>

        {sensors.map((sensor) => {
          const signalColor =
            !sensor.online
              ? Colors.text.muted
              : sensor.signalStatus === 'critical_spike'
              ? Colors.status.highRiskSoft
              : sensor.signalStatus === 'elevated_vibration'
              ? Colors.status.warningSoft
              : Colors.brand.emeraldBright;

          return (
            <Pressable
              key={sensor.id}
              onPress={() => selectSensor(sensor.id)}
              style={({ pressed }) => [
                styles.sensorCard,
                pressed && { opacity: 0.85 },
              ]}
            >
              <View style={styles.sensorCardTop}>
                <View style={styles.sensorIdentity}>
                  <View
                    style={[
                      styles.sensorIcon,
                      { borderColor: signalColor },
                    ]}
                  >
                    <Radio size={16} color={signalColor} />
                  </View>
                  <View style={styles.flexOne}>
                    <Text style={styles.sensorName}>{sensor.id}</Text>
                    <Text style={styles.sensorZone}>{sensor.zone}</Text>
                  </View>
                </View>

                <View style={styles.sensorStatus}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: signalColor },
                    ]}
                  />
                  <Text style={[styles.sensorStatusText, { color: signalColor }]}>
                    {sensor.online ? 'ONLINE' : 'OFFLINE'}
                  </Text>
                </View>
              </View>

              <View style={styles.sensorReadings}>
                <Detail
                  label="Signal"
                  value={sensor.signalStatus.replace('_', ' ')}
                />
                <Detail
                  label="RMS"
                  value={`${sensor.seismicRmsMmPerSec.toFixed(2)} mm/s`}
                />
                <Detail
                  label="Peak frequency"
                  value={`${sensor.peakFrequencyHz.toFixed(1)} Hz`}
                />
                <Detail
                  label="Battery"
                  value={`${sensor.batteryPercent}%`}
                />
                <Detail
                  label="Camera"
                  value={sensor.associatedCameraId ?? 'Not assigned'}
                />
                <Detail
                  label="Updated"
                  value={formatRelativeTime(sensor.lastUpdateIso)}
                />
              </View>
            </Pressable>
          );
        })}

        <View style={styles.footerNote}>
          <RefreshCw size={13} color={Colors.text.muted} />
          <Text style={styles.footerNoteText}>
            Sensor readings are simulated development values. They do not
            represent physical geophone measurements.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.metricCard}>
      {icon}
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  content: {
    padding: Spacing.md,
    paddingBottom: 120,
    gap: Spacing.sm,
  },
  flexOne: {
    flex: 1,
  },
  demoBanner: {
    backgroundColor: Colors.status.demoBg,
    borderWidth: 1,
    borderColor: Colors.status.demoBorder,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  demoBannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  demoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  demoIcon: {
    width: 36,
    height: 36,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.14)',
  },
  demoTitle: {
    color: Colors.status.demoText,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.5,
  },
  demoSubtitle: {
    color: Colors.text.secondary,
    fontSize: 11,
    marginTop: 2,
  },
  demoDescription: {
    color: Colors.text.secondary,
    fontSize: Typography.size.xs,
    lineHeight: 18,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  metricCard: {
    flex: 1,
    minHeight: 90,
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  metricValue: {
    color: Colors.text.primary,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
  },
  metricLabel: {
    color: Colors.text.secondary,
    fontSize: 10,
    textAlign: 'center',
  },
  mapCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.sm,
    gap: Spacing.sm,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.xs,
  },
  cardTitle: {
    color: Colors.text.primary,
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
  },
  cardSubtitle: {
    color: Colors.text.secondary,
    fontSize: 11,
    marginTop: 3,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.background.secondary,
    borderRadius: Radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.brand.emeraldBright,
  },
  liveText: {
    color: Colors.brand.emeraldBright,
    fontSize: 9,
    fontWeight: Typography.weight.bold,
  },
  simulationCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    gap: Spacing.md,
  },
  simulationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  simulationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  simulationStatusText: {
    color: Colors.text.primary,
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.4,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  speedText: {
    color: Colors.brand.emeraldBright,
    fontSize: 10,
    fontWeight: Typography.weight.bold,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  primaryControl: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    backgroundColor: Colors.brand.emeraldMuted,
    borderRadius: Radii.md,
    paddingHorizontal: 10,
  },
  disabledControl: {
    opacity: 0.45,
  },
  primaryControlText: {
    color: '#FFFFFF',
    fontWeight: Typography.weight.bold,
    fontSize: 12,
  },
  secondaryControl: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radii.md,
    paddingHorizontal: 9,
  },
  secondaryControlText: {
    color: Colors.text.primary,
    fontSize: 11,
    fontWeight: Typography.weight.semibold,
  },
  iconControl: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radii.md,
  },
  warningText: {
    color: Colors.status.warningSoft,
    fontSize: 11,
  },
  simulationFootnote: {
    color: Colors.text.muted,
    fontSize: 10,
    lineHeight: 16,
  },
  detailCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    gap: Spacing.md,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  detailItem: {
    width: '47%',
    gap: 3,
  },
  detailLabel: {
    color: Colors.text.muted,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  detailValue: {
    color: Colors.text.primary,
    fontSize: 11,
    fontWeight: Typography.weight.semibold,
  },
  demoDataTag: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.status.demoBg,
    borderRadius: Radii.sm,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  demoDataTagText: {
    color: Colors.status.demoText,
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.5,
  },
  actionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background.secondary,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
    borderRadius: Radii.md,
    minHeight: 42,
    paddingHorizontal: Spacing.md,
  },
  actionButtonText: {
    color: Colors.brand.emeraldBright,
    fontSize: 12,
    fontWeight: Typography.weight.bold,
  },
  emptyCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.md,
  },
  emptyText: {
    color: Colors.text.secondary,
    fontSize: 12,
    lineHeight: 18,
  },
  cameraNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.status.warningBg,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.status.warningBorder,
    padding: Spacing.sm,
  },
  cameraNoticeText: {
    color: Colors.status.warningSoft,
    fontSize: 11,
    flex: 1,
    lineHeight: 16,
  },
  sensorSummary: {
    flexDirection: 'row',
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radii.md,
    padding: Spacing.md,
    justifyContent: 'space-around',
  },
  sensorSummaryItem: {
    alignItems: 'center',
    gap: 3,
  },
  sensorSummaryValue: {
    color: Colors.text.primary,
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
  },
  sensorSummaryLabel: {
    color: Colors.text.secondary,
    fontSize: 10,
  },
  sensorCard: {
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  sensorCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sensorIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  sensorIcon: {
    width: 34,
    height: 34,
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sensorName: {
    color: Colors.text.primary,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
  },
  sensorZone: {
    color: Colors.text.secondary,
    fontSize: 11,
    marginTop: 2,
  },
  sensorStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sensorStatusText: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
  },
  sensorReadings: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border.subtle,
    paddingTop: Spacing.sm,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: Spacing.sm,
  },
  footerNoteText: {
    color: Colors.text.muted,
    fontSize: 10,
    flex: 1,
    lineHeight: 16,
  },
});