import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCheck, Trash2 } from 'lucide-react-native';
import { Colors, Spacing, Radii } from '@/constants';
import { useNotificationStore } from '@/store';

const riskColor = (risk: string) => {
  if (risk === 'critical' || risk === 'high') return '#F87171';
  if (risk === 'moderate' || risk === 'elevated') return '#FBBF24';
  return '#34D399';
};

export default function HardwareAlertsScreen() {
  const notifications = useNotificationStore((s) => s.notifications).filter((n) => !n.isDemoAlert);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const clearHistory = useNotificationStore((s) => s.clearHistory);
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.brand}>VIBRAFAUNA · ERI</Text>
        <Text style={styles.title}>Hardware alerts</Text>
        <Text style={styles.count}>{notifications.length} physical events · {unreadCount} unread</Text>
        {notifications.length > 0 && (
          <View style={styles.actions}>
            <Pressable onPress={markAllAsRead} style={styles.actionButton}>
              <CheckCheck size={14} color="#5EEAD4" />
              <Text style={styles.actionText}>Mark all read</Text>
            </Pressable>
            <Pressable onPress={clearHistory} style={styles.actionButton}>
              <Trash2 size={14} color="#FCA5A5" />
              <Text style={[styles.actionText, { color: '#FCA5A5' }]}>Clear history</Text>
            </Pressable>
          </View>
        )}
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No physical alerts yet</Text>
            <Text style={styles.emptyText}>Alerts appear here when the live MPU6050 readings change beyond the prototype movement threshold or the SW-420 reports a new vibration event.</Text>
            <Text style={styles.emptyHint}>Make sure the backend is connected, then gently move an MPU6050 module or trigger the vibration sensor.</Text>
          </View>
        ) : notifications.map((item) => {
          const color = riskColor(item.riskLevel);
          return (
            <Pressable key={item.id} onPress={() => markAsRead(item.id)} style={[styles.card, { borderLeftColor: color, opacity: item.read ? 0.72 : 1 }]}>
              <View style={styles.row}>
                <Text style={[styles.level, { color }]}>{item.title}</Text>
                <Text style={styles.time}>{new Date(item.timestampIso).toLocaleTimeString()}</Text>
              </View>
              <Text style={styles.message}>{item.message}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.sensor}>{item.zoneName}</Text>
                <Text style={styles.readState}>{item.read ? 'READ' : 'NEW'}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.md, gap: 4 },
  brand: { color: '#5EEAD4', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  title: { color: Colors.text.primary, fontSize: 25, fontWeight: '800', marginTop: 3 },
  count: { color: Colors.text.muted, fontSize: 11, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 9 },
  actionText: { color: '#5EEAD4', fontSize: 11, fontWeight: '800' },
  content: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl, gap: 10 },
  empty: { backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.lg, padding: 20, gap: 9 },
  emptyTitle: { color: Colors.text.primary, fontSize: 15, fontWeight: '800' },
  emptyText: { color: Colors.text.muted, fontSize: 12, lineHeight: 18 },
  emptyHint: { color: '#5EEAD4', fontSize: 11, lineHeight: 17, fontWeight: '600' },
  card: { borderLeftWidth: 4, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border.default, backgroundColor: Colors.background.card, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  level: { fontSize: 10, fontWeight: '900', flex: 1, letterSpacing: 0.5 },
  time: { color: Colors.text.muted, fontSize: 10 },
  message: { color: Colors.text.primary, fontSize: 12, lineHeight: 18 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sensor: { color: Colors.text.muted, fontSize: 10 },
  readState: { color: '#5EEAD4', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
});
