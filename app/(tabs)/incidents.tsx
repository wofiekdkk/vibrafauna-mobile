import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Radii } from '@/constants';
import { useNotificationStore } from '@/store';

export default function HardwareAlertsScreen() {
  const notifications = useNotificationStore((s) => s.notifications).filter((n) => !n.isDemoAlert);
  const markAsRead = useNotificationStore((s) => s.markAsRead);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.brand}>VIBRAFAUNA</Text>
        <Text style={styles.title}>Movement alerts</Text>
        <Text style={styles.count}>{notifications.length} alerts</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No movement detected</Text>
            <Text style={styles.emptyText}>Physical sensor alerts will appear here when the MPU6050 or SW-420 detects activity.</Text>
          </View>
        ) : notifications.map((item) => {
          const critical = item.riskLevel === 'critical';
          const high = item.riskLevel === 'high';
          const moderate = item.riskLevel === 'moderate' || item.riskLevel === 'elevated';
          const color = critical ? '#FFFFFF' : high ? '#F87171' : moderate ? '#FBBF24' : '#34D399';
          const label = critical ? 'BLACK · CRITICAL' : high ? 'RED · HIGH' : moderate ? 'YELLOW · MOVEMENT' : 'GREEN · SLIGHT';
          return (
            <View key={item.id} onTouchEnd={() => markAsRead(item.id)} style={[styles.card, { borderLeftColor: critical ? '#000000' : color, backgroundColor: critical ? '#171717' : Colors.background.card }]}>
              <View style={styles.row}>
                <Text style={[styles.level, { color }]}>{label}</Text>
                <Text style={styles.time}>{new Date(item.timestampIso).toLocaleTimeString()}</Text>
              </View>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.sensor}>{item.title.replace(/^(BLACK|RED|YELLOW|GREEN)\s*/, '')}</Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.md },
  brand: { color: '#5EEAD4', fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  title: { color: Colors.text.primary, fontSize: 25, fontWeight: '800', marginTop: 3 },
  count: { color: Colors.text.muted, fontSize: 11, marginTop: 4 },
  content: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl, gap: 10 },
  empty: { backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.lg, padding: 20, gap: 5 },
  emptyTitle: { color: Colors.text.primary, fontSize: 15, fontWeight: '800' },
  emptyText: { color: Colors.text.muted, fontSize: 12, lineHeight: 18 },
  card: { borderLeftWidth: 4, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border.default, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  level: { fontSize: 10, fontWeight: '900', flex: 1, letterSpacing: 0.5 },
  time: { color: Colors.text.muted, fontSize: 10 },
  message: { color: Colors.text.primary, fontSize: 12, lineHeight: 18 },
  sensor: { color: Colors.text.muted, fontSize: 10 },
});
