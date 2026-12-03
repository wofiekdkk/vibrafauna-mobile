import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, CheckCheck, ChevronRight, Trash2, Zap } from 'lucide-react-native';
import { AppHeader, EmptyState, RiskBadge, SectionHeader } from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useNotificationStore, useSettingsStore } from '@/store';
import { formatRelativeTime } from '@/utils/formatters';
import { AlertCircle } from 'lucide-react-native';
import { enablePushNotifications, scheduleLocalTestNotification } from '@/notifications';

export default function NotificationsScreen() {
  const router = useRouter();
  const farmName = useSettingsStore((s) => s.farmName);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const setDemoMode = useSettingsStore((s) => s.setDemoMode);
  const notifications = useNotificationStore((s) => s.notifications);
  const markRead = useNotificationStore((s) => s.markAsRead);
  const markAll = useNotificationStore((s) => s.markAllAsRead);
  const clear = useNotificationStore((s) => s.clearHistory);
  const testAlert = useNotificationStore((s) => s.triggerTestAlert);
  const unread = notifications.filter((n) => !n.read).length;

  const handleLocalTest = async () => {
    const alert = testAlert();

    try {
      await scheduleLocalTestNotification(
        alert.title,
        alert.message,
        alert.incidentId,
      );
      Alert.alert('Local notification scheduled', 'This is a device-local DEMO test. It is not a real farm detection.');
    } catch (error) {
      Alert.alert(
        'Notification unavailable',
        error instanceof Error ? error.message : 'Unable to schedule a local notification.',
      );
    }
  };

  const handleEnablePush = async () => {
    try {
      const result = await enablePushNotifications();
      Alert.alert('Device notification setup', result.message);
    } catch (error) {
      Alert.alert(
        'Setup failed',
        error instanceof Error ? error.message : 'Unable to configure notifications.',
      );
    }
  };

  const confirmClear = () => Alert.alert('Clear notification history?', 'This removes the current local notification list. It does not delete incident records.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear history', style: 'destructive', onPress: clear },
  ]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader farmName={farmName} subtitle="Alert centre & operator notifications" demoMode={demoMode} connectionStatus={demoMode ? 'demo' : 'disconnected'} unreadCount={unread} onPressNotifications={markAll} onPressDemoBadge={() => setDemoMode(!demoMode)} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summary}>
          <View style={styles.bell}><Bell size={20} color={Colors.brand.emeraldBright} /></View>
          <View style={styles.flex}>
            <Text style={styles.title}>Notification centre</Text>
            <Text style={styles.sub}>{unread} unread Â· {notifications.length} total notifications</Text>
          </View>
          <Pressable onPress={markAll} disabled={unread === 0} style={[styles.iconButton, unread === 0 && styles.disabled]}><CheckCheck size={17} color={Colors.brand.emeraldBright} /></Pressable>
        </View>
        <View style={styles.actions}>
          <Pressable onPress={handleLocalTest} style={styles.testButton}><Zap size={14} color="#FFFFFF" /><Text style={styles.testText}>Trigger demo test alert</Text></Pressable>
          <Pressable onPress={handleEnablePush} style={styles.pushButton}><AlertCircle size={14} color="#FFFFFF" /><Text style={styles.testText}>Enable device notifications</Text></Pressable>`r`n          <Pressable onPress={confirmClear} disabled={notifications.length === 0} style={[styles.clearButton, notifications.length === 0 && styles.disabled]}><Trash2 size={14} color={Colors.status.highRiskSoft} /><Text style={styles.clearText}>Clear</Text></Pressable>
        </View>
        <SectionHeader title="Recent alerts" subtitle="Tap an alert to open its linked incident record" />
        {notifications.length === 0 ? <EmptyState icon={<Bell size={26} color={Colors.brand.emeraldBright} />} title="No notifications" description="New development alerts will appear here when generated." actionLabel="Create test alert" onPressAction={handleLocalTest} /> : notifications.map((item) => (
          <Pressable key={item.id} onPress={() => {
            markRead(item.id);
            router.push({ pathname: '/incident/[id]', params: { id: item.incidentId } });
          }} style={({ pressed }) => [styles.notification, !item.read && styles.unread, pressed && { opacity: 0.88 }]}>
            <View style={styles.notificationTop}>
              <View style={styles.flex}><Text style={styles.notificationTitle}>{item.title}</Text><Text style={styles.time}>{formatRelativeTime(item.timestampIso)} Â· {item.zoneName}</Text></View>
              {!item.read ? <View style={styles.unreadDot} /> : <CheckCheck size={14} color={Colors.text.muted} />}
            </View>
            <Text style={styles.message}>{item.message}</Text>
            <View style={styles.notificationFooter}>
              <RiskBadge level={item.riskLevel} size="sm" />
              <Text style={styles.animal}>{item.animalLabel}</Text>
              <ChevronRight size={15} color={Colors.text.muted} />
            </View>
          </Pressable>
        ))}
        <Text style={styles.disclaimer}>All notifications currently originate from local development data. No external push notification service is connected.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.md, paddingBottom: 120, gap: Spacing.sm },
  flex: { flex: 1 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: Spacing.md, borderRadius: Radii.lg, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default },
  bell: { width: 42, height: 42, borderRadius: Radii.md, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.brand.forest },
  title: { color: Colors.text.primary, fontSize: Typography.size.md, fontWeight: Typography.weight.bold },
  sub: { color: Colors.text.secondary, fontSize: 10, marginTop: 3 },
  iconButton: { width: 36, height: 36, borderRadius: Radii.md, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background.secondary, borderWidth: 1, borderColor: Colors.border.default },
  disabled: { opacity: 0.35 },
  actions: { flexDirection: 'row', gap: 8 },
  testButton: { flex: 1, minHeight: 40, borderRadius: Radii.md, backgroundColor: Colors.brand.emeraldMuted, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  testText: { color: '#FFFFFF', fontSize: 11, fontWeight: Typography.weight.bold },
  pushButton: { paddingHorizontal: 12, minHeight: 40, borderRadius: Radii.md, backgroundColor: Colors.brand.forest, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  clearButton: { paddingHorizontal: 14, minHeight: 40, borderRadius: Radii.md, borderWidth: 1, borderColor: Colors.status.highRiskBorder, flexDirection: 'row', alignItems: 'center', gap: 6 },
  clearText: { color: Colors.status.highRiskSoft, fontSize: 11, fontWeight: Typography.weight.bold },
  notification: { padding: Spacing.md, borderRadius: Radii.lg, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, gap: 9 },
  unread: { borderColor: Colors.border.emerald, backgroundColor: Colors.background.cardElevated },
  notificationTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  notificationTitle: { color: Colors.text.primary, fontSize: Typography.size.sm, fontWeight: Typography.weight.bold, lineHeight: 19 },
  time: { color: Colors.text.muted, fontSize: 10, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.brand.emeraldBright, marginTop: 5 },
  message: { color: Colors.text.secondary, fontSize: 11, lineHeight: 17 },
  notificationFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: Colors.border.subtle, paddingTop: 8 },
  animal: { color: Colors.text.secondary, fontSize: 10, flex: 1 },
  disclaimer: { color: Colors.text.muted, fontSize: 10, lineHeight: 16, paddingHorizontal: 4 },
});