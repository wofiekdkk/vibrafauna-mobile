import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Settings2, Activity, Radio, Waves, Wifi, WifiOff } from 'lucide-react-native';
import { Colors, Spacing, Radii } from '@/constants';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';
import { useConnectionStore } from '@/store/useConnectionStore';

const SENSOR_LOCATIONS = [
  { title: 'MPU6050 · 01', coordinate: 'I2C address 0x68' },
  { title: 'MPU6050 · 02', coordinate: 'I2C address 0x69' },
  { title: 'SW-420', coordinate: 'Digital input · D2' },
];

function SensorCard({ title, coordinate, online, children, icon }: {
  title: string; coordinate: string; online: boolean;
  children: React.ReactNode; icon: React.ReactNode;
}) {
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
  const telemetry = useHardwareTelemetryStore();
  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  const latencyMs = useConnectionStore((s) => s.latencyMs);
  const backendError = useConnectionStore((s) => s.backendError);
  const a = telemetry.sensor1;
  const b = telemetry.sensor2;
  const updated = telemetry.updatedAt !== new Date(0).toISOString()
    ? new Date(telemetry.updatedAt).toLocaleTimeString()
    : '—';
  const connected = connectionStatus === 'connected';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>VIBRAFAUNA · ERI</Text>
          <Text style={styles.title}>Hardware dashboard</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/settings')} style={styles.settings} accessibilityLabel="Open settings">
          <Settings2 size={21} color={Colors.text.primary} />
        </Pressable>
      </View>

      <View style={[styles.connection, { borderColor: connected ? 'rgba(52,211,153,0.35)' : 'rgba(248,113,113,0.35)' }]}>
        {connected ? <Wifi size={16} color="#34D399" /> : <WifiOff size={16} color="#F87171" />}
        <View style={styles.connectionCopy}>
          <Text style={styles.connectionText}>{connected ? 'BACKEND CONNECTED' : connectionStatus === 'connecting' ? 'CONNECTING TO BACKEND' : 'BACKEND OFFLINE'}</Text>
          <Text style={styles.updated}>{connected && latencyMs !== null ? latencyMs + ' ms · ' : ''}Updated {updated}</Text>
        </View>
        <View style={[styles.dot, { backgroundColor: connected ? '#34D399' : '#F87171' }]} />
      </View>

      {!connected && !!backendError && (
        <Pressable onPress={() => router.push('/(tabs)/settings')} style={styles.errorBanner}>
          <Text style={styles.errorTitle}>Connection needs attention</Text>
          <Text style={styles.errorText}>{backendError}</Text>
          <Text style={styles.errorAction}>Open connection settings →</Text>
        </Pressable>
      )}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.section}>PHYSICAL SENSOR ARRAY</Text>
        <SensorCard title={SENSOR_LOCATIONS[0].title} coordinate={SENSOR_LOCATIONS[0].coordinate} online={!!a} icon={<Activity size={18} color="#5EEAD4" />}>
          {a ? <>
            <Text style={styles.value}>ACCELERATION (g)</Text>
            <Text style={styles.unit}>{a.ax.toFixed(3)}   {a.ay.toFixed(3)}   {a.az.toFixed(3)}</Text>
            <Text style={styles.value}>GYROSCOPE (°/s)</Text>
            <Text style={styles.unit}>{a.gx.toFixed(2)}   {a.gy.toFixed(2)}   {a.gz.toFixed(2)}</Text>
            <Text style={styles.muted}>Temperature {a.temperature.toFixed(1)} °C</Text>
          </> : <Text style={styles.muted}>Waiting for MPU6050-1 readings</Text>}
        </SensorCard>

        <SensorCard title={SENSOR_LOCATIONS[1].title} coordinate={SENSOR_LOCATIONS[1].coordinate} online={!!b} icon={<Activity size={18} color="#5EEAD4" />}>
          {b ? <>
            <Text style={styles.value}>ACCELERATION (g)</Text>
            <Text style={styles.unit}>{b.ax.toFixed(3)}   {b.ay.toFixed(3)}   {b.az.toFixed(3)}</Text>
            <Text style={styles.value}>GYROSCOPE (°/s)</Text>
            <Text style={styles.unit}>{b.gx.toFixed(2)}   {b.gy.toFixed(2)}   {b.gz.toFixed(2)}</Text>
            <Text style={styles.muted}>Temperature {b.temperature.toFixed(1)} °C</Text>
          </> : <Text style={styles.muted}>Waiting for MPU6050-2 readings</Text>}
        </SensorCard>

        <SensorCard title={SENSOR_LOCATIONS[2].title} coordinate={SENSOR_LOCATIONS[2].coordinate} online={telemetry.vibration !== null} icon={<Waves size={18} color="#5EEAD4" />}>
          <Text style={[styles.vibration, { color: telemetry.vibration === 1 ? '#F87171' : telemetry.vibration === 0 ? '#34D399' : Colors.text.muted }]}>
            {telemetry.vibration === null ? 'WAITING FOR DATA' : telemetry.vibration === 1 ? 'VIBRATION DETECTED' : 'NO VIBRATION'}
          </Text>
          <Text style={styles.muted}>Digital state from Arduino pin D2</Text>
        </SensorCard>

        <View style={styles.footer}>
          <Radio size={14} color={Colors.text.muted} />
          <Text style={styles.footerText}>Live readings are polled from the laptop FastAPI backend while this app is open. Movement alerts are prototype threshold alerts, not animal identification.</Text>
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
  connection: { marginHorizontal: Spacing.lg, paddingVertical: 11, paddingHorizontal: 13, borderRadius: Radii.md, backgroundColor: Colors.background.card, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  connectionCopy: { flex: 1, gap: 3 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  connectionText: { color: Colors.text.primary, fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  updated: { color: Colors.text.muted, fontSize: 10 },
  errorBanner: { marginHorizontal: Spacing.lg, marginTop: 10, padding: 13, borderRadius: 13, backgroundColor: 'rgba(127,29,29,0.18)', borderWidth: 1, borderColor: 'rgba(248,113,113,0.3)', gap: 4 },
  errorTitle: { color: '#FCA5A5', fontSize: 12, fontWeight: '900' },
  errorText: { color: '#FECACA', fontSize: 11, lineHeight: 16 },
  errorAction: { color: '#5EEAD4', fontSize: 11, fontWeight: '800', marginTop: 2 },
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
  value: { color: Colors.text.secondary, fontSize: 10, fontWeight: '900', letterSpacing: 0.6 },
  unit: { color: Colors.text.primary, fontSize: 12, fontWeight: '600', fontVariant: ['tabular-nums'] },
  vibration: { fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  muted: { color: Colors.text.muted, fontSize: 11 },
  footer: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, paddingTop: 5 },
  footerText: { color: Colors.text.muted, fontSize: 10, flex: 1, lineHeight: 15 },
});
