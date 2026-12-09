import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components';
import { Colors, Spacing, Radii } from '@/constants';
import { useNotificationStore, useSettingsStore, useConnectionStore } from '@/store';

export default function HardwareAlertsScreen() {
  const notifications = useNotificationStore((s) => s.notifications).filter((n) => !n.isDemoAlert);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader farmName="VibraFauna" subtitle="Physical movement alerts" demoMode={demoMode} connectionStatus={connectionStatus} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>HARDWARE ALERT HISTORY · {notifications.length}</Text>
        {notifications.length === 0 ? <Text style={styles.empty}>No movement alerts yet. Small movements above 0.01 g will appear here.</Text> : notifications.map((item) => {
          const critical = item.riskLevel === 'critical';
          const color = critical ? '#FFFFFF' : item.riskLevel === 'high' ? '#F87171' : item.riskLevel === 'moderate' || item.riskLevel === 'elevated' ? '#FBBF24' : '#34D399';
          return (
            <Pressable key={item.id} onPress={() => markAsRead(item.id)} style={[styles.card, { borderLeftColor: critical ? '#000000' : color, backgroundColor: critical ? '#171717' : Colors.background.card }]}>
              <View style={styles.row}>
                <Text style={[styles.level, { color }]}>{item.title}</Text>
                <Text style={styles.time}>{new Date(item.timestampIso).toLocaleTimeString()}</Text>
              </View>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.read}>{item.read ? 'READ' : 'NEW'} · {item.zoneName}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxxl, gap: Spacing.sm },
  heading: { color: Colors.brand.emeraldBright, fontSize: 12, fontWeight: '900', letterSpacing: 1, marginBottom: 8 },
  empty: { color: Colors.text.muted, fontSize: 13, backgroundColor: Colors.background.card, padding: Spacing.md, borderRadius: Radii.md },
  card: { borderLeftWidth: 4, borderRadius: Radii.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border.default, gap: 7 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  level: { fontSize: 12, fontWeight: '900', flex: 1 },
  time: { color: Colors.text.muted, fontSize: 10 },
  message: { color: Colors.text.secondary, fontSize: 12 },
  read: { color: Colors.text.muted, fontSize: 10 },
});
