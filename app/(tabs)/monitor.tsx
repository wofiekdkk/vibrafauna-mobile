import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Activity, Waves, Radio } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '@/constants';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';

export default function MonitorScreen() {
  const telemetry = useHardwareTelemetryStore();
  const imuCards = [
    { label: 'MPU6050 · 01', reading: telemetry.sensor1 },
    { label: 'MPU6050 · 02', reading: telemetry.sensor2 },
  ];
  const updated = telemetry.updatedAt !== new Date(0).toISOString() ? new Date(telemetry.updatedAt).toLocaleTimeString() : 'No readings yet';

  return <SafeAreaView style={styles.safe} edges={['top']}>
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.brand}>VIBRAFAUNA · ERI</Text>
      <Text style={styles.title}>Live monitor</Text>
      <View style={styles.statusCard}>
        <View style={[styles.dot, { backgroundColor: telemetry.connected ? '#34D399' : '#F87171' }]} />
        <Text style={styles.statusText}>{telemetry.connected ? 'LIVE HARDWARE STREAM' : 'WAITING FOR GATEWAY'}</Text>
        <Text style={styles.time}>{updated}</Text>
      </View>
      {imuCards.map((sensor) => <View key={sensor.label} style={styles.card}>
        <View style={styles.heading}><Activity color="#5EEAD4" size={18} /><Text style={styles.cardTitle}>{sensor.label}</Text></View>
        {sensor.reading ? <>
          <Text style={styles.axis}>ACCELERATION (g)</Text>
          <Text style={styles.value}>{sensor.reading.ax.toFixed(3)}   {sensor.reading.ay.toFixed(3)}   {sensor.reading.az.toFixed(3)}</Text>
          <Text style={styles.axis}>ANGULAR VELOCITY (°/s)</Text>
          <Text style={styles.value}>{sensor.reading.gx.toFixed(1)}   {sensor.reading.gy.toFixed(1)}   {sensor.reading.gz.toFixed(1)}</Text>
          <Text style={styles.muted}>Temperature {sensor.reading.temperature.toFixed(1)} °C</Text>
        </> : <Text style={styles.muted}>No live reading available.</Text>}
      </View>)}
      <View style={styles.card}>
        <View style={styles.heading}><Waves color="#5EEAD4" size={18} /><Text style={styles.cardTitle}>SW-420 vibration module</Text></View>
        <Text style={styles.value}>{telemetry.vibration === null ? 'NO DATA' : telemetry.vibration === 1 ? 'VIBRATION ACTIVE' : 'NO VIBRATION'}</Text>
        <Text style={styles.muted}>Digital threshold output. This module does not provide calibrated vibration intensity.</Text>
      </View>
      <View style={styles.note}>
        <Radio color="#5EEAD4" size={16} />
        <Text style={styles.muted}>Readings are polled from the laptop FastAPI gateway while the app is in the foreground. These sensors report movement/vibration; they do not identify animal species or confirm animal entry/exit.</Text>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxxl, gap: 12 },
  brand: { color: '#5EEAD4', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  title: { color: Colors.text.primary, fontSize: 26, fontWeight: '900' },
  statusCard: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 13, borderRadius: Radii.md, backgroundColor: Colors.background.card, borderColor: Colors.border.default, borderWidth: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: Colors.text.primary, fontSize: 10, fontWeight: '900', flex: 1 },
  time: { color: Colors.text.muted, fontSize: 10 },
  card: { backgroundColor: Colors.background.card, borderColor: Colors.border.default, borderWidth: 1, borderRadius: Radii.lg, padding: 15, gap: 9 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: Colors.text.primary, fontSize: 14, fontWeight: '800' },
  axis: { color: '#5EEAD4', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  value: { color: Colors.text.primary, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  muted: { color: Colors.text.muted, fontSize: 11, lineHeight: 17 },
  note: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', padding: 13, backgroundColor: '#10221D', borderRadius: 12 },
});
