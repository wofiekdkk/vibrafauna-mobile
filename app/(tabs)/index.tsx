import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components';
import { Colors, Spacing, Radii } from '@/constants';
import { useSettingsStore, useConnectionStore } from '@/store';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';

const SENSOR_LOCATIONS = [
  { title: 'MPU6050 · Sensor 01', coordinate: 'X: -26  |  Z: -18' },
  { title: 'MPU6050 · Sensor 02', coordinate: 'X: -39  |  Z: -6' },
  { title: 'SW-420 · Vibration', coordinate: 'X: -14  |  Z: -31' },
];

function SensorCard({ title, coordinate, online, detail }: { title: string; coordinate: string; online: boolean; detail: string }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.sensorTitle}>{title}</Text>
        <Text style={[styles.status, { color: online ? '#34D399' : '#F87171' }]}>{online ? 'ONLINE' : 'OFFLINE'}</Text>
      </View>
      <Text style={styles.coordinate}>Simulator coordinates: {coordinate}</Text>
      <Text style={styles.reading}>{detail}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const demoMode = useSettingsStore((s) => s.demoMode);
  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  const telemetry = useHardwareTelemetryStore();
  const sensor1 = telemetry.sensor1;
  const sensor2 = telemetry.sensor2;
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader farmName="VibraFauna" subtitle="Physical hardware monitor" demoMode={demoMode} connectionStatus={connectionStatus} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summary}>
          <Text style={styles.heading}>CONNECTED HARDWARE</Text>
          <Text style={[styles.connection, { color: telemetry.connected ? '#34D399' : '#F87171' }]}>{telemetry.connected ? 'HARDWARE ONLINE' : 'WAITING FOR HARDWARE'}</Text>
          <Text style={styles.hint}>Live readings from the ERI Arduino gateway.</Text>
        </View>
        <Text style={styles.section}>SENSORS & LOCATIONS</Text>
        <SensorCard title={SENSOR_LOCATIONS[0].title} coordinate={SENSOR_LOCATIONS[0].coordinate} online={!!sensor1} detail={sensor1 ? `Accel: ${sensor1.ax.toFixed(3)}, ${sensor1.ay.toFixed(3)}, ${sensor1.az.toFixed(3)} g · Gyro: ${sensor1.gx.toFixed(1)}, ${sensor1.gy.toFixed(1)}, ${sensor1.gz.toFixed(1)} °/s` : 'No live reading'} />
        <SensorCard title={SENSOR_LOCATIONS[1].title} coordinate={SENSOR_LOCATIONS[1].coordinate} online={!!sensor2} detail={sensor2 ? `Accel: ${sensor2.ax.toFixed(3)}, ${sensor2.ay.toFixed(3)}, ${sensor2.az.toFixed(3)} g · Gyro: ${sensor2.gx.toFixed(1)}, ${sensor2.gy.toFixed(1)}, ${sensor2.gz.toFixed(1)} °/s` : 'No live reading'} />
        <SensorCard title={SENSOR_LOCATIONS[2].title} coordinate={SENSOR_LOCATIONS[2].coordinate} online={telemetry.vibration !== null} detail={telemetry.vibration === null ? 'No live reading' : telemetry.vibration === 1 ? 'VIBRATION DETECTED' : 'No vibration'} />
        <Text style={styles.note}>Coordinates are simulator X/Z positions, not GPS coordinates.</Text>
        <Text style={styles.section}>MOVEMENT ALERTS</Text>
        <View style={styles.card}>
          <Text style={styles.alertInfo}>Sensitivity: 0.01 g acceleration change</Text>
          <Text style={styles.alertInfo}>Green · slight  |  Yellow · elevated  |  Red · high  |  Black · critical</Text>
          <Text style={styles.alertInfo}>SW-420 alerts when vibration output becomes active.</Text>
          <Text style={styles.updated}>Last update: {telemetry.updatedAt === new Date(0).toISOString() ? 'Waiting' : new Date(telemetry.updatedAt).toLocaleTimeString()}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxxl, gap: Spacing.sm },
  summary: { backgroundColor: Colors.background.card, borderRadius: Radii.lg, borderWidth: 1, borderColor: Colors.border.default, padding: Spacing.md, gap: 5 },
  heading: { color: Colors.text.secondary, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  connection: { fontSize: 18, fontWeight: '800' },
  hint: { color: Colors.text.muted, fontSize: 12 },
  section: { color: Colors.brand.emeraldBright, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: Spacing.md },
  card: { backgroundColor: Colors.background.card, borderRadius: Radii.lg, borderWidth: 1, borderColor: Colors.border.default, padding: Spacing.md, gap: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  sensorTitle: { color: Colors.text.primary, fontSize: 14, fontWeight: '800' },
  status: { fontSize: 11, fontWeight: '900' },
  coordinate: { color: Colors.brand.emeraldBright, fontSize: 12, fontWeight: '700' },
  reading: { color: Colors.text.secondary, fontSize: 12, lineHeight: 19 },
  note: { color: Colors.text.muted, fontSize: 10 },
  alertInfo: { color: Colors.text.secondary, fontSize: 12, lineHeight: 18 },
  updated: { color: Colors.text.muted, fontSize: 10, marginTop: 4 },
});
