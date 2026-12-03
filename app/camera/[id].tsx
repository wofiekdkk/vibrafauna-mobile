import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Camera, Compass, Radio } from 'lucide-react-native';
import { CameraPlayerSurface, EmptyState, SectionHeader, StatusIndicator } from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useCameraStore, useSensorStore } from '@/store';
import { formatRelativeTime } from '@/utils/formatters';
import { formatWorldCoords } from '@/utils/coordinates';

export default function CameraDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const camera = useCameraStore((s) => s.cameras.find((item) => item.id === id));
  const ping = useCameraStore((s) => s.pingCameraRefresh);
  const sensor = useSensorStore((s) => s.sensors.find((item) => item.id === camera?.associatedSensorId));

  if (!camera) return <SafeAreaView style={styles.safe}><View style={styles.content}><EmptyState title="Camera not found" description="The requested camera ID is not registered in this farm dataset." actionLabel="Back to cameras" onPressAction={() => router.replace('/(tabs)/cameras')} /></View></SafeAreaView>;

  const statusTone = camera.status === 'offline' ? 'red' : camera.status === 'standby' ? 'amber' : camera.status === 'alert_locked' ? 'amber' : 'emerald';
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} style={styles.back}><ArrowLeft size={17} color={Colors.text.primary} /><Text style={styles.backText}>Camera network</Text></Pressable>
        <View style={styles.heading}><View style={styles.flex}><Text style={styles.eyebrow}>{camera.id} · {camera.sectorCode}</Text><Text style={styles.title}>{camera.name}</Text><Text style={styles.subtitle}>{camera.zone}</Text></View><StatusIndicator variant="custom" customLabel={camera.status.replace('_', ' ').toUpperCase()} customTone={statusTone as 'red' | 'slate' | 'amber' | 'emerald'} compact /></View>
        <CameraPlayerSurface camera={camera} onRequestRefresh={() => ping(camera.id)} />
        <View style={styles.notice}><Camera size={15} color={Colors.status.warningSoft} /><Text style={styles.noticeText}>DEMO CAMERA — NOT CONNECTED. The refresh control updates local metadata only; no WebRTC handshake or video connection is attempted.</Text></View>
        <View style={styles.card}>
          <SectionHeader title="Camera configuration" subtitle="Registered camera metadata" />
          <Detail label="Camera ID" value={camera.id} />
          <Detail label="Sector / zone" value={`${camera.sectorCode} · ${camera.zone}`} />
          <Detail label="Resolution profile" value={camera.resolutionSpec} />
          <Detail label="Thermal capability" value={camera.thermalCapable ? 'Thermal capable' : 'Optical only'} />
          <Detail label="Heading" value={`${camera.headingDeg}°`} />
          <Detail label="Field of view" value={`${camera.fovDeg}°`} />
          <Detail label="Range" value={`${camera.rangeMeters} m`} />
          <Detail label="World coordinates" value={formatWorldCoords(camera.position)} />
          <Detail label="Last metadata update" value={formatRelativeTime(camera.lastUpdateIso)} />
          <Detail label="Stream protocol" value={camera.streamProtocol} />
        </View>
        <View style={styles.card}>
          <SectionHeader title="Linked seismic node" subtitle={sensor?.id ?? camera.associatedSensorId} />
          {sensor ? <>
            <View style={styles.sensorHeader}><Radio size={17} color={Colors.status.info} /><Text style={styles.sensorName}>{sensor.name}</Text></View>
            <Detail label="Zone" value={sensor.zone} />
            <Detail label="Connection" value={sensor.online ? 'Online (simulated)' : 'Offline'} />
            <Detail label="Signal status" value={sensor.signalStatus.replace('_', ' ')} />
            <Detail label="RMS amplitude" value={`${sensor.seismicRmsMmPerSec.toFixed(2)} mm/s`} />
            <Detail label="Peak frequency" value={`${sensor.peakFrequencyHz} Hz`} />
            <Detail label="Battery" value={`${sensor.batteryPercent}%`} />
          </> : <Text style={styles.subtitle}>No matching sensor node is registered.</Text>}
        </View>
        <Pressable onPress={() => router.push('/(tabs)/monitor')} style={styles.action}><Compass size={15} color={Colors.brand.emeraldBright} /><Text style={styles.actionText}>Open farm monitor</Text></Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
function Detail({ label, value }: { label: string; value: string }) { return <View style={styles.detail}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>; }
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.md, paddingBottom: 120, gap: Spacing.md },
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 7, alignSelf: 'flex-start' },
  backText: { color: Colors.text.primary, fontSize: 12, fontWeight: Typography.weight.semibold },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  eyebrow: { color: Colors.brand.emeraldBright, fontSize: 9, fontWeight: Typography.weight.bold, letterSpacing: 1 },
  title: { color: Colors.text.primary, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, marginTop: 4 },
  subtitle: { color: Colors.text.secondary, fontSize: 11, marginTop: 3 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: Colors.status.warningBg, borderWidth: 1, borderColor: Colors.status.warningBorder, borderRadius: Radii.md, padding: Spacing.sm },
  noticeText: { color: Colors.status.warningSoft, fontSize: 10, lineHeight: 16, flex: 1 },
  card: { backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.lg, padding: Spacing.md, gap: Spacing.sm },
  detail: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: Colors.border.subtle },
  label: { color: Colors.text.muted, fontSize: 10, flex: 1 },
  value: { color: Colors.text.primary, fontSize: 11, fontWeight: Typography.weight.semibold, flex: 1, textAlign: 'right' },
  sensorHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sensorName: { color: Colors.text.primary, fontSize: 11, fontWeight: Typography.weight.semibold, flex: 1 },
  action: { minHeight: 44, borderRadius: Radii.md, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.emerald, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  actionText: { color: Colors.brand.emeraldBright, fontSize: 11, fontWeight: Typography.weight.bold },
});