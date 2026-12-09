import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Settings2, Activity, Radio, Waves } from 'lucide-react-native';
import { Colors, Spacing, Radii } from '@/constants';
import { useConnectionStore } from '@/store';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';

const SENSOR_LOCATIONS = [
  { title: 'MPU6050 · 01', coordinate: 'X −26  /  Z −18' },
  { title: 'MPU6050 · 02', coordinate: 'X −39  /  Z −6' },
  { title: 'SW-420', coordinate: 'X −14  /  Z −31' },
];

function SensorCard({ title, coordinate, online, children, icon }: { title: string; coordinate: string; online: boolean; children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <View style={styles.sensorCard}>
      <View style={styles.sensorTop}>
        <View style={styles.sensorNameRow}>
          <View style={styles.icon}>{icon}</View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sensorName}>{title}</Text>
            <Text style={styles.coordinate}>{coordinate}</Text>
          </View>
        </View>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: online ? '#34D399' : '#F87171' }]} />
          <Text style={[styles.status, { color: online ? '#34D399' : '#F87171' }]}>{online ? 'LIVE' : 'OFFLINE'}</Text>
        </View>
      </View>
      <View style={styles.reading}>{children}</View>
    </View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const connection = useConnectionStore((s) => s.connectionStatus);
  const telemetry = useHardwareTelemetryStore();
  const a = telemetry.sensor1;
  const b = telemetry.sensor2;
  const updated = telemetry.updatedAt !== new Date(0).toISOString()
    ? new Date(telemetry.updatedAt).toLocaleTimeString()
    : '—';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>VIBRAFAUNA</Text>
          <Text style={styles.title}>Physical sensors</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/settings')} style={styles.settings}>
          <Settings2 size={21} color={Colors.text.primary} />
        </Pressable>
      </View>

      <View style={styles.connection}>
        <View style={[styles.dot, { backgroundColor: telemetry.connected ? '#34D399' : '#F87171' }]} />
        <Text style={styles.connectionText}>{telemetry.connected ? 'ARDUINO CONNECTED' : 'WAITING FOR ARDUINO'}</Text>
        <Text style={styles.updated}>Updated {updated}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.section}>SENSORS · SIMULATOR POSITIONS</Text>
        <SensorCard title={SENSOR_LOCATIONS[0].title} coordinate={SENSOR_LOCATIONS[0].coordinate} online={!!a} icon={<Activity size={18} color="#5EEAD4" />}>
          {a ? <>
            <Text style={styles.value}>ACCEL  <Text style={styles.unit}>{a.ax.toFixed(3)}  {a.ay.toFixed(3)}  {a.az.toFixed(3)} g</Text></Text>
            <Text style={styles.value}>GYRO    <Text style={styles.unit}>{a.gx.toFixed(1)}  {a.gy.toFixed(1)}  {a.gz.toFixed(1)} °/s</Text></Text>
          </> : <Text style={styles.muted}>No sensor data</Text>}
        </SensorCard>

        <SensorCard title={SENSOR_LOCATIONS[1].title} coordinate={SENSOR_LOCATIONS[1].coordinate} online={!!b} icon={<Activity size={18} color="#5EEAD4" />}>
          {b ? <>
            <Text style={styles.value}>ACCEL  <Text style={styles.unit}>{b.ax.toFixed(3)}  {b.ay.toFixed(3)}  {b.az.toFixed(3)} g</Text></Text>
            <Text style={styles.value}>GYRO    <Text style={styles.unit}>{b.gx.toFixed(1)}  {b.gy.toFixed(1)}  {b.gz.toFixed(1)} °/s</Text></Text>
          </> : <Text style={styles.muted}>No sensor data</Text>}
        </SensorCard>

        <SensorCard title={SENSOR_LOCATIONS[2].title} coordinate={SENSOR_LOCATIONS[2].coordinate} online={telemetry.vibration !== null} icon={<Waves size={18} color="#5EEAD4" />}>
          <Text style={styles.value}>{telemetry.vibration === null ? 'NO DATA' : telemetry.vibration === 1 ? 'VIBRATION DETECTED' : 'NO VIBRATION'}</Text>
        </SensorCard>

        <View style={styles.footer}>
          <Radio size={14} color={Colors.text.muted} />
          <Text style={styles.footerText}>Movement sensitivity 0.01 g · Local alerts enabled in app settings</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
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
  section: { color: Colors.text.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1.2, marginBottom: 2 },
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
  muted: { color: Colors.text.muted, fontSize: 12 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingTop: 5 },
  footerText: { color: Colors.text.muted, fontSize: 10, flex: 1 },
});
