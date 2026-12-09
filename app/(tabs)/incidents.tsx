import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Radii } from '@/constants';
import { useSensorPlacementStore } from '@/store/useSensorPlacementStore';
import { useNotificationStore } from '@/store';

export default function HardwareAlertsScreen() {
  const notifications = useNotificationStore((s) => s.notifications).filter((n) => !n.isDemoAlert);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const addHardwareAlert = useNotificationStore((s) => s.addHardwareAlert);
  const exitedCowIds = useSensorPlacementStore((s) => s.exitedCowIds);

  const sendTestAlert = () => {
    const now = new Date().toISOString();
    addHardwareAlert({
      id: 'ERI-TEST-' + Date.now(),
      title: 'YELLOW MOVEMENT TEST',
      message: 'Test alert from VibraFauna Expo Go. The Alerts screen is working.',
      riskLevel: 'moderate',
      timestampIso: now,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.brand}>VIBRAFAUNA</Text>
        <Text style={styles.title}>Movement alerts</Text>
        <Text style={styles.count}>{notifications.length} alerts</Text>
        <Pressable onPress={sendTestAlert} style={styles.testButton}>
          <Text style={styles.testButtonText}>＋  Send test alert</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {exitedCowIds.length > 0 ? <View style={styles.card}><View style={styles.row}><Text style={styles.level}>SIMULATED SOUTH-GATE EXITS</Text><Text style={styles.time}>{exitedCowIds.length} virtual</Text></View><Text style={styles.message}>Virtual cow IDs recorded as exited: {exitedCowIds.join(', ')}. These are simulator records, not proof of real animal crossings.</Text></View> : null}
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No movement detected</Text>
            <Text style={styles.emptyText}>Move either MPU6050 or trigger the SW-420 vibration sensor. New physical sensor alerts will appear here.</Text>
          </View>
        ) : notifications.map((item) => {
          const critical = item.riskLevel === 'critical';
          const high = item.riskLevel === 'high';
          const moderate = item.riskLevel === 'moderate' || item.riskLevel === 'elevated';
          const color = critical ? '#FFFFFF' : high ? '#F87171' : moderate ? '#FBBF24' : '#34D399';
          const label = critical ? 'BLACK · CRITICAL' : high ? 'RED · HIGH' : moderate ? 'YELLOW · MOVEMENT' : 'GREEN · SLIGHT';
          return (
            <Pressable key={item.id} onPress={() => markAsRead(item.id)} style={[styles.card, { borderLeftColor: critical ? '#000000' : color, backgroundColor: critical ? '#171717' : Colors.background.card }]}>
              <View style={styles.row}>
                <Text style={[styles.level, { color }]}>{label}</Text>
                <Text style={styles.time}>{new Date(item.timestampIso).toLocaleTimeString()}</Text>
              </View>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.sensor}>{item.title.replace(/^(BLACK|RED|YELLOW|GREEN)\\s*/, '')}</Text>
            </Pressable>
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
  testButton: { marginTop: 14, alignSelf: 'flex-start', backgroundColor: '#0F766E', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  testButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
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
