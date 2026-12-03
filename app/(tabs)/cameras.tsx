import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Camera, Radio, VideoOff } from 'lucide-react-native';
import { AppHeader, CameraPlayerSurface, SectionHeader, StatusIndicator } from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useCameraStore, useNotificationStore, useSettingsStore } from '@/store';
import { FarmCamera } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';

function CameraCard({ camera, onPress }: { camera: FarmCamera; onPress: () => void }) {
  const tone = camera.status === 'offline' ? 'red' : camera.status === 'alert_locked' ? 'amber' : camera.status === 'standby' ? 'amber' : 'emerald';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <CameraPlayerSurface camera={camera} compact />
      <View style={styles.cardMeta}>
        <View style={styles.flex}>
          <Text style={styles.name}>{camera.name}</Text>
          <Text style={styles.meta}>{camera.id} · {camera.zone} · {camera.sectorCode}</Text>
        </View>
        <StatusIndicator variant="custom" customLabel={camera.status.replace('_', ' ').toUpperCase()} customTone={tone as 'red' | 'amber' | 'slate' | 'emerald'} compact />
      </View>
      <View style={styles.footer}>
        <View style={styles.inline}><Radio size={12} color={Colors.status.info} /><Text style={styles.footerText}>{camera.associatedSensorId}</Text></View>
        <Text style={styles.footerText}>{formatRelativeTime(camera.lastUpdateIso)}</Text>
      </View>
    </Pressable>
  );
}

export default function CamerasScreen() {
  const router = useRouter();
  const cameras = useCameraStore((s) => s.cameras);
  const farmName = useSettingsStore((s) => s.farmName);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const setDemoMode = useSettingsStore((s) => s.setDemoMode);
  const unreadCount = useNotificationStore((s) => s.notifications.filter((n) => !n.read).length);
  const online = cameras.filter((c) => c.status === 'online' || c.status === 'alert_locked').length;
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader farmName={farmName} subtitle="Optical & thermal perimeter camera matrix" demoMode={demoMode} connectionStatus={demoMode ? 'demo' : 'disconnected'} unreadCount={unreadCount} onPressNotifications={() => router.push('/notifications')} onPressDemoBadge={() => setDemoMode(!demoMode)} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summary}>
          <View style={styles.summaryIcon}><Camera size={19} color={Colors.brand.emeraldBright} /></View>
          <View style={styles.flex}>
            <Text style={styles.summaryTitle}>Camera network</Text>
            <Text style={styles.summarySub}>{online} operational · {cameras.length - online} standby/offline · {cameras.length} registered</Text>
          </View>
          <VideoOff size={18} color={Colors.status.warningSoft} />
        </View>
        <View style={styles.notice}><VideoOff size={15} color={Colors.status.warningSoft} /><Text style={styles.noticeText}>DEMO CAMERA — NOT CONNECTED. Camera tiles show metadata and the future player surface, not live or fabricated footage.</Text></View>
        <SectionHeader title="Registered cameras" subtitle="CAM-01 through CAM-08 · Select a camera for its configuration and linked sensor" />
        {cameras.map((camera) => <CameraCard key={camera.id} camera={camera} onPress={() => router.push({ pathname: '/camera/[id]', params: { id: camera.id } })} />)}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.md, paddingBottom: 120, gap: Spacing.sm },
  flex: { flex: 1 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: Spacing.md, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.lg },
  summaryIcon: { width: 40, height: 40, borderRadius: Radii.md, backgroundColor: Colors.brand.forest, alignItems: 'center', justifyContent: 'center' },
  summaryTitle: { color: Colors.text.primary, fontSize: Typography.size.md, fontWeight: Typography.weight.bold },
  summarySub: { color: Colors.text.secondary, fontSize: 10, marginTop: 3 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: Colors.status.warningBg, borderColor: Colors.status.warningBorder, borderWidth: 1, borderRadius: Radii.md, padding: Spacing.sm },
  noticeText: { color: Colors.status.warningSoft, fontSize: 10, lineHeight: 16, flex: 1 },
  card: { padding: Spacing.sm, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.lg, gap: Spacing.sm },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { color: Colors.text.primary, fontSize: Typography.size.sm, fontWeight: Typography.weight.bold },
  meta: { color: Colors.text.secondary, fontSize: 10, marginTop: 3 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: Colors.border.subtle, paddingTop: 8 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  footerText: { color: Colors.text.muted, fontSize: 10 },
});