import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Camera, CheckCircle, MapPin, ShieldCheck } from 'lucide-react-native';
import { CameraPlayerSurface, EmptyState, RiskBadge, SectionHeader, StatusIndicator } from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useCameraStore, useIncidentStore } from '@/store';
import { formatRelativeTime } from '@/utils/formatters';
import { formatWorldCoords } from '@/utils/coordinates';

export default function IncidentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const incident = useIncidentStore((s) => s.incidents.find((item) => item.id === id));
  const acknowledge = useIncidentStore((s) => s.acknowledgeIncident);
  const resolve = useIncidentStore((s) => s.resolveIncident);
  const camera = useCameraStore((s) => s.cameras.find((item) => item.id === incident?.cameraRefId));

  if (!incident) return <SafeAreaView style={styles.safe}><View style={styles.content}><EmptyState title="Incident not found" description="This notification may refer to a test event without a matching incident record." actionLabel="Back to incidents" onPressAction={() => router.replace('/(tabs)/incidents')} /></View></SafeAreaView>;

  const openCamera = () => {
    if (!incident.cameraRefId) return Alert.alert('Camera unavailable', 'No camera is associated with this incident.');
    router.push({ pathname: '/camera/[id]', params: { id: incident.cameraRefId } });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} style={styles.back}><ArrowLeft size={17} color={Colors.text.primary} /><Text style={styles.backText}>Back</Text></Pressable>
        <View style={styles.heading}>
          <View style={styles.flex}><Text style={styles.eyebrow}>INCIDENT DETAIL</Text><Text style={styles.title}>{incident.title}</Text><Text style={styles.id}>{incident.id}</Text></View>
          <RiskBadge level={incident.riskLevel} size="md" />
        </View>
        <View style={styles.statusRow}>
          <StatusIndicator variant="custom" customLabel={incident.status.toUpperCase()} customTone={incident.status === 'resolved' ? 'emerald' : incident.status === 'active' ? 'red' : 'amber'} compact />
          <Text style={styles.time}>Detected {formatRelativeTime(incident.detectedAtIso)}</Text>
        </View>
        <View style={styles.card}>
          <SectionHeader title="Detection profile" subtitle="Animal classification and event telemetry" />
          <Detail label="Species" value={incident.species} />
          <Detail label="Animal ID" value={incident.animalId ?? 'Not assigned'} />
          <Detail label="Estimated count" value={String(incident.estimatedCount)} />
          <Detail label="Model confidence" value={`${incident.confidencePercent}%`} />
          <Detail label="Zone / sector" value={`${incident.zoneName} · ${incident.sectorCode}`} />
          <Detail label="Coordinates (X / Y / Z)" value={incident.coordinates ? formatWorldCoords(incident.coordinates) : 'Not available'} />
          <Detail label="Sensor node" value={incident.sensorNodeId} />
          <Detail label="Camera" value={incident.cameraRefId ?? 'Not assigned'} />
          <Detail label="Seismic peak" value={`${incident.seismicPeakMmPerSec.toFixed(2)} mm/s`} />
          <Detail label="Acoustic level" value={`${incident.acousticDecibels} dB`} />
          <Detail label="Movement direction" value={incident.directionVector} />
          <Text style={styles.notes}>{incident.notes}</Text>
          <Text style={styles.demoTag}>SIMULATED DEVELOPMENT EVENT</Text>
        </View>
        {camera ? <View style={styles.card}><SectionHeader title="Associated camera" subtitle={`${camera.id} · ${camera.name}`} /><CameraPlayerSurface camera={camera} compact onPressSurface={openCamera} /><Pressable onPress={openCamera} style={styles.action}><Camera size={15} color={Colors.brand.emeraldBright} /><Text style={styles.actionText}>Open camera details</Text></Pressable></View> : null}
        <View style={styles.card}>
          <SectionHeader title="Movement history" subtitle={`${incident.movementHistory?.length ?? 0} recorded demo positions`} />
          {(incident.movementHistory ?? []).map((point, index) => <View key={`${point.timestampIso}-${index}`} style={styles.timeline}><View style={styles.timelineDot} /><View style={styles.flex}><Text style={styles.pointTitle}>{point.zoneName} · {point.movementState}</Text><Text style={styles.pointMeta}>{formatWorldCoords(point)} · {formatRelativeTime(point.timestampIso)}</Text></View></View>)}
          {(!incident.movementHistory || incident.movementHistory.length === 0) ? <Text style={styles.notes}>No movement history recorded.</Text> : null}
        </View>
        <View style={styles.actions}>
          {!incident.acknowledged && <Pressable onPress={() => acknowledge(incident.id)} style={styles.secondary}><ShieldCheck size={15} color={Colors.status.warningSoft} /><Text style={styles.secondaryText}>Mark reviewed</Text></Pressable>}
          {incident.status !== 'resolved' && <Pressable onPress={() => Alert.alert('Resolve incident?', 'Mark this simulated incident as resolved?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Resolve', style: 'destructive', onPress: () => resolve(incident.id) }])} style={styles.primary}><CheckCircle size={15} color="#FFFFFF" /><Text style={styles.primaryText}>Resolve incident</Text></Pressable>}
          <Pressable onPress={() => router.push('/(tabs)/monitor')} style={styles.secondary}><MapPin size={15} color={Colors.brand.emeraldBright} /><Text style={styles.secondaryText}>Open farm monitor</Text></Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
function Detail({ label, value }: { label: string; value: string }) { return <View style={styles.detail}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View>; }
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.md, paddingBottom: 120, gap: Spacing.md },
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', paddingVertical: 7 },
  backText: { color: Colors.text.primary, fontSize: 12, fontWeight: Typography.weight.semibold },
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  flex: { flex: 1 },
  eyebrow: { color: Colors.brand.emeraldBright, fontSize: 9, fontWeight: Typography.weight.bold, letterSpacing: 1 },
  title: { color: Colors.text.primary, fontSize: Typography.size.lg, fontWeight: Typography.weight.bold, marginTop: 5, lineHeight: 24 },
  id: { color: Colors.text.muted, fontSize: 10, marginTop: 4 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  time: { color: Colors.text.secondary, fontSize: 10 },
  card: { backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.lg, padding: Spacing.md, gap: Spacing.sm },
  detail: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: Colors.border.subtle },
  label: { color: Colors.text.muted, fontSize: 10, flex: 1 },
  value: { color: Colors.text.primary, fontSize: 11, fontWeight: Typography.weight.semibold, flex: 1, textAlign: 'right' },
  notes: { color: Colors.text.secondary, fontSize: 11, lineHeight: 17 },
  demoTag: { alignSelf: 'flex-start', color: Colors.status.demoText, fontSize: 9, fontWeight: Typography.weight.bold, backgroundColor: Colors.status.demoBg, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 5, borderRadius: Radii.xs },
  action: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: Radii.md, backgroundColor: Colors.background.secondary },
  actionText: { color: Colors.brand.emeraldBright, fontSize: 11, fontWeight: Typography.weight.bold },
  timeline: { flexDirection: 'row', gap: 10, paddingVertical: 7 },
  timelineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.brand.emeraldBright, marginTop: 4 },
  pointTitle: { color: Colors.text.primary, fontSize: 11, fontWeight: Typography.weight.semibold, textTransform: 'capitalize' },
  pointMeta: { color: Colors.text.muted, fontSize: 10, marginTop: 3 },
  actions: { gap: 8 },
  primary: { minHeight: 44, borderRadius: Radii.md, backgroundColor: Colors.brand.emeraldMuted, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryText: { color: '#FFFFFF', fontSize: 12, fontWeight: Typography.weight.bold },
  secondary: { minHeight: 42, borderRadius: Radii.md, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondaryText: { color: Colors.text.primary, fontSize: 11, fontWeight: Typography.weight.semibold },
});