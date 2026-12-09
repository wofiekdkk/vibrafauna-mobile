import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Radii } from '@/constants';
import { useNotificationStore } from '@/store';

export default function HardwareAlertsScreen() {
  const notifications = useNotificationStore((s) => s.notifications).filter((n) => !n.isDemoAlert);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const clearHistory = useNotificationStore((s) => s.clearHistory);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.brand}>VIBRAFAUNA · ERI</Text>
        <Text style={styles.title}>Movement alerts</Text>
        <View style={styles.metaRow}><Text style={styles.count}>{notifications.length} hardware events</Text>{notifications.length > 0 ? <Pressable onPress={clearHistory}><Text style={styles.clear}>Clear history</Text></Pressable> : null}</View>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {notifications.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No hardware alerts yet</Text>
            <Text style={styles.emptyText}>Alerts appear here when movement is detected by either MPU6050 or when the SW-420 vibration module is triggered. These are sensor events, not confirmed animal identifications.</Text>
          </View>
        ) : notifications.map((item) => {
          const critical = item.riskLevel === 'critical';
          const high = item.riskLevel === 'high';
          const moderate = item.riskLevel === 'moderate' || item.riskLevel === 'elevated';
          const color = critical ? '#FFFFFF' : high ? '#F87171' : moderate ? '#FBBF24' : '#34D399';
          const label = critical ? 'CRITICAL' : high ? 'HIGH MOVEMENT' : moderate ? 'ELEVATED MOVEMENT' : 'LOW MOVEMENT';
          return (
            <Pressable key={item.id} onPress={() => markAsRead(item.id)} style={[styles.card, { borderLeftColor: critical ? '#000000' : color, backgroundColor: critical ? '#171717' : Colors.background.card }]}>
              <View style={styles.row}><Text style={[styles.level, { color }]}>{label}</Text><Text style={styles.time}>{new Date(item.timestampIso).toLocaleTimeString()}</Text></View>
              <Text style={styles.message}>{item.message}</Text>
              <View style={styles.footer}><Text style={styles.sensor}>{item.title.replace(/^(BLACK|RED|YELLOW|GREEN)\\s*/, '')}</Text><Text style={styles.read}>{item.read ? 'READ' : 'NEW'}</Text></View>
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
  metaRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:5},
  count: { color: Colors.text.muted, fontSize: 11 },
  clear:{color:'#5EEAD4',fontSize:11,fontWeight:'800'},
  content: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl, gap: 10 },
  empty: { backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.lg, padding: 20, gap: 7 },
  emptyTitle: { color: Colors.text.primary, fontSize: 15, fontWeight: '800' },
  emptyText: { color: Colors.text.muted, fontSize: 12, lineHeight: 18 },
  card: { borderLeftWidth: 4, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border.default, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  level: { fontSize: 10, fontWeight: '900', flex: 1, letterSpacing: 0.5 },
  time: { color: Colors.text.muted, fontSize: 10 },
  message: { color: Colors.text.primary, fontSize: 12, lineHeight: 18 },
  footer:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  sensor: { color: Colors.text.muted, fontSize: 10 },
  read:{color:Colors.text.muted,fontSize:9,fontWeight:'900'}
});