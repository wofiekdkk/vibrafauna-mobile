import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Settings2, Activity, Waves, MapPin, Radio } from 'lucide-react-native';
import { Colors, Spacing, Radii } from '@/constants';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSensorPlacementStore } from '@/store/useSensorPlacementStore';
import { useNotificationStore } from '@/store/useNotificationStore';

const SENSOR_META = [
  { id: 'mpu1' as const, title: 'MPU6050 · 01', label: 'Accelerometer + gyroscope', icon: <Activity size={18} color="#5EEAD4" /> },
  { id: 'mpu2' as const, title: 'MPU6050 · 02', label: 'Accelerometer + gyroscope', icon: <Activity size={18} color="#5EEAD4" /> },
  { id: 'sw420' as const, title: 'SW-420', label: 'Binary vibration trigger', icon: <Waves size={18} color="#5EEAD4" /> },
];

function SensorCard({ title, subtitle, coordinate, online, icon, children }: { title: string; subtitle: string; coordinate: string; online: boolean; icon: React.ReactNode; children: React.ReactNode }) {
  return <View style={styles.sensorCard}>
    <View style={styles.sensorTop}>
      <View style={styles.sensorNameRow}>
        <View style={styles.icon}>{icon}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.sensorName}>{title}</Text>
          <Text style={styles.coordinate}>{coordinate}</Text>
          <Text style={styles.muted}>{subtitle}</Text>
        </View>
      </View>
      <View style={styles.statusRow}>
        <View style={[styles.dot, { backgroundColor: online ? '#34D399' : '#F87171' }]} />
        <Text style={[styles.status, { color: online ? '#34D399' : '#F87171' }]}>{online ? 'LIVE' : 'OFFLINE'}</Text>
      </View>
    </View>
    <View style={styles.reading}>{children}</View>
  </View>;
}

export default function DashboardScreen() {
  const router = useRouter();
  const telemetry = useHardwareTelemetryStore();
  const positions = useSensorPlacementStore((s) => s.positions);
  const adjust = useSensorPlacementStore((s) => s.adjustPosition);
  const resetPositions = useSensorPlacementStore((s) => s.resetPositions);
  const resetCowExits = useSensorPlacementStore((s) => s.resetCowExits);
  const startle = useSettingsStore((s) => s.startleResponseEnabled);
  const toggleStartle = useSettingsStore((s) => s.toggleStartleResponse);
  const gateArmed = useSettingsStore((s) => s.gateExitDemoArmed);
  const armGate = useSettingsStore((s) => s.armGateExitDemo);
  const addAlert = useNotificationStore((s) => s.addHardwareAlert);
  const cows = ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'];
  const exited = useSensorPlacementStore((s) => s.exitedCowIds);
  const exitOne = useSensorPlacementStore((s) => s.simulateCowExit);

  const readings = [
    telemetry.sensor1 ? <><Text style={styles.value}>ACCEL  <Text style={styles.unit}>{telemetry.sensor1.ax.toFixed(3)}  {telemetry.sensor1.ay.toFixed(3)}  {telemetry.sensor1.az.toFixed(3)} g</Text></Text><Text style={styles.value}>GYRO    <Text style={styles.unit}>{telemetry.sensor1.gx.toFixed(1)}  {telemetry.sensor1.gy.toFixed(1)}  {telemetry.sensor1.gz.toFixed(1)} °/s</Text></Text></> : <Text style={styles.muted}>No sensor data</Text>,
    telemetry.sensor2 ? <><Text style={styles.value}>ACCEL  <Text style={styles.unit}>{telemetry.sensor2.ax.toFixed(3)}  {telemetry.sensor2.ay.toFixed(3)}  {telemetry.sensor2.az.toFixed(3)} g</Text></Text><Text style={styles.value}>GYRO    <Text style={styles.unit}>{telemetry.sensor2.gx.toFixed(1)}  {telemetry.sensor2.gy.toFixed(1)}  {telemetry.sensor2.gz.toFixed(1)} °/s</Text></Text></> : <Text style={styles.muted}>No sensor data</Text>,
    <Text style={styles.value}>{telemetry.vibration === null ? 'NO DATA' : telemetry.vibration === 1 ? 'VIBRATION DETECTED' : 'NO VIBRATION'}</Text>,
  ];
  const online = [!!telemetry.sensor1, !!telemetry.sensor2, telemetry.vibration !== null];
  const updated = telemetry.updatedAt !== new Date(0).toISOString() ? new Date(telemetry.updatedAt).toLocaleTimeString() : '—';

  const sensorPositionCard = (index: number) => {
    const meta = SENSOR_META[index];
    const p = positions[meta.id];
    return <View key={meta.id} style={styles.positionCard}>
      <View style={styles.positionHeader}>
        <Text style={styles.sensorName}>{meta.title}</Text>
        <Text style={styles.coordinate}>X {p.x} · Z {p.z}</Text>
      </View>
      <View style={styles.adjustRow}>
        <Pressable style={styles.adjustButton} onPress={() => adjust(meta.id, 'x', -2)}><Text style={styles.adjustText}>X−</Text></Pressable>
        <Pressable style={styles.adjustButton} onPress={() => adjust(meta.id, 'x', 2)}><Text style={styles.adjustText}>X+</Text></Pressable>
        <Pressable style={styles.adjustButton} onPress={() => adjust(meta.id, 'z', -2)}><Text style={styles.adjustText}>Z−</Text></Pressable>
        <Pressable style={styles.adjustButton} onPress={() => adjust(meta.id, 'z', 2)}><Text style={styles.adjustText}>Z+</Text></Pressable>
      </View>
    </View>;
  };

  const triggerManualExit = () => {
    const cow = cows.find((id) => !exited.includes(id));
    if (!cow) return;
    exitOne(cow);
    addAlert({ id: 'SIM-EXIT-' + Date.now(), title: 'SIMULATED COW EXIT', message: cow + ' was moved through the virtual south gate for a demo. This is not evidence of a real cow crossing.', riskLevel: 'moderate', timestampIso: new Date().toISOString() });
  };

  return <SafeAreaView style={styles.safe} edges={['top']}>
    <View style={styles.header}>
      <View><Text style={styles.brand}>VIBRAFAUNA</Text><Text style={styles.title}>Farm hardware</Text></View>
      <Pressable onPress={() => router.push('/(tabs)/settings')} style={styles.settings}><Settings2 size={21} color={Colors.text.primary} /></Pressable>
    </View>
    <View style={styles.connection}>
      <View style={[styles.dot, { backgroundColor: telemetry.connected ? '#34D399' : '#F87171' }]} />
      <Text style={styles.connectionText}>{telemetry.connected ? 'ARDUINO CONNECTED' : 'WAITING FOR ARDUINO'}</Text>
      <Text style={styles.updated}>Updated {updated}</Text>
    </View>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.section}>LIVE SENSOR TELEMETRY</Text>
      {SENSOR_META.map((sensor, index) => <SensorCard key={sensor.id} title={sensor.title} subtitle={sensor.label} coordinate={'Map X ' + positions[sensor.id].x + ' · Z ' + positions[sensor.id].z} online={online[index]} icon={sensor.icon}>{readings[index]}</SensorCard>)}

      <View style={styles.card}>
        <Text style={styles.section}>FARM SENSOR PLACEMENT</Text>
        <Text style={styles.help}>Adjust the illustrative simulator coordinates. These are not GPS coordinates or measured physical mounting positions.</Text>
        {sensorPositionCard(0)}{sensorPositionCard(1)}{sensorPositionCard(2)}
        <Pressable style={styles.secondaryButton} onPress={resetPositions}><Text style={styles.buttonText}>Reset sensor positions</Text></Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>ANIMAL RESPONSE</Text>
        <View style={styles.switchRow}><View style={{ flex: 1 }}><Text style={styles.label}>Startle response</Text><Text style={styles.help}>Enable or disable the app's simulated move-away response when sensor changes occur.</Text></View><Switch value={startle} onValueChange={toggleStartle} /></View>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>SOUTH GATE · CATTLE EXIT DEMO</Text>
        <View style={styles.gateRow}><MapPin size={18} color="#5EEAD4" /><Text style={styles.label}>Gate sensor zone</Text><Text style={styles.gateValue}>SOUTH GATE</Text></View>
        <Text style={styles.help}>Place at least one sensor in the south-gate map zone (Z ≥ 35) using its X/Z controls above. Arm the one-shot demo; the next qualifying MPU6050 change or SW-420 trigger from a gate-zone sensor records one virtual cow exit.</Text>
        <Text style={styles.help}>Configured gate-zone sensors: {[positions.mpu1.z >= 35 ? 'MPU6050-1' : '', positions.mpu2.z >= 35 ? 'MPU6050-2' : '', positions.sw420.z >= 35 ? 'SW-420' : ''].filter(Boolean).join(', ') || 'none — move a sensor to Z ≥ 35'}</Text>
        <Pressable disabled={!telemetry.connected || gateArmed || !([positions.mpu1.z, positions.mpu2.z, positions.sw420.z].some((z) => z >= 35))} style={[styles.primaryButton, (!telemetry.connected || gateArmed || !([positions.mpu1.z, positions.mpu2.z, positions.sw420.z].some((z) => z >= 35))) && styles.disabled]} onPress={armGate}><Text style={styles.buttonText}>{gateArmed ? 'Waiting for next sensor trigger…' : 'Arm gate sensor demo'}</Text></Pressable>
        {!telemetry.connected ? <Text style={styles.warning}>Connect the Arduino gateway before arming the physical trigger.</Text> : null}
        <View style={styles.separator} />
        <Text style={styles.label}>Virtual cattle remaining: {cows.length - exited.length} / {cows.length}</Text>
        <Pressable style={styles.secondaryButton} onPress={triggerManualExit} disabled={exited.length >= cows.length}><Text style={styles.buttonText}>Simulate one cow exiting</Text></Pressable>
        {exited.length ? <Text style={styles.help}>Virtual exits: {exited.join(', ')}</Text> : null}
        <Pressable style={styles.secondaryButton} onPress={resetCowExits}><Text style={styles.buttonText}>Reset virtual cattle count</Text></Pressable>
        <Text style={styles.warning}>Important: sensors detect movement/vibration only. They cannot identify a cow or confirm a real animal crossed the gate. The exit alert is a simulator/demo record.</Text>
      </View>

      <View style={styles.footer}><Radio size={14} color={Colors.text.muted} /><Text style={styles.footerText}>Arduino Uno → FastAPI laptop gateway → Wi-Fi → iPhone. Live telemetry and local notifications require the app to be active.</Text></View>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { color: '#5EEAD4', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  title: { color: Colors.text.primary, fontSize: 25, fontWeight: '800', marginTop: 3 },
  settings: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default },
  connection: { marginHorizontal: Spacing.lg, paddingVertical: 11, paddingHorizontal: 13, borderRadius: Radii.md, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  connectionText: { color: Colors.text.primary, fontSize: 10, fontWeight: '800', letterSpacing: 0.7, flex: 1 },
  updated: { color: Colors.text.muted, fontSize: 10 },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxxl, gap: 12 },
  section: { color: Colors.text.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  sensorCard: { backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: 18, padding: 15, gap: 13 },
  sensorTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sensorNameRow: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 },
  icon: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(45,212,191,0.10)', alignItems: 'center', justifyContent: 'center' },
  sensorName: { color: Colors.text.primary, fontSize: 14, fontWeight: '800' },
  coordinate: { color: '#5EEAD4', fontSize: 11, marginTop: 3, fontWeight: '600' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  status: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6 },
  reading: { borderTopWidth: 1, borderTopColor: Colors.border.default, paddingTop: 10, gap: 6 },
  value: { color: Colors.text.secondary, fontSize: 11, fontWeight: '800', fontVariant: ['tabular-nums'] },
  unit: { color: Colors.text.primary, fontWeight: '600' },
  muted: { color: Colors.text.muted, fontSize: 11 },
  footer: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, paddingTop: 5 },
  footerText: { color: Colors.text.muted, fontSize: 10, flex: 1, lineHeight: 16 },
  card: { backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: 18, padding: 15, gap: 12 },
  help: { color: Colors.text.muted, fontSize: 11, lineHeight: 17 },
  positionCard: { backgroundColor: '#0A1B17', borderColor: '#244239', borderWidth: 1, borderRadius: 12, padding: 11, gap: 9 },
  positionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  adjustRow: { flexDirection: 'row', gap: 8 },
  adjustButton: { flex: 1, alignItems: 'center', paddingVertical: 8, backgroundColor: '#163A30', borderRadius: 8 },
  adjustText: { color: '#5EEAD4', fontSize: 11, fontWeight: '800' },
  secondaryButton: { alignItems: 'center', padding: 12, borderRadius: 10, backgroundColor: '#17483A' },
  primaryButton: { alignItems: 'center', padding: 13, borderRadius: 10, backgroundColor: '#0F766E' },
  disabled: { opacity: 0.45 },
  buttonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { color: Colors.text.primary, fontSize: 13, fontWeight: '700' },
  gateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gateValue: { color: '#5EEAD4', fontSize: 10, fontWeight: '900', marginLeft: 'auto' },
  separator: { height: 1, backgroundColor: Colors.border.default },
  warning: { color: '#FBBF24', fontSize: 10, lineHeight: 16 },
});
