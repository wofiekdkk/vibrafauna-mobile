import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Filter, ShieldAlert } from 'lucide-react-native';
import { AppHeader, EmptyState, IncidentCard, SectionHeader } from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { useIncidentStore, useNotificationStore, useSettingsStore } from '@/store';
import { IncidentFilterType } from '@/types';

const FILTERS: { key: IncidentFilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'high', label: 'High risk' },
  { key: 'medium', label: 'Medium' },
  { key: 'resolved', label: 'Resolved' },
];

export default function IncidentsScreen() {
  const router = useRouter();
  const { farmName, demoMode, connectionStatus, incidents } = useDashboardMetrics();
  const filter = useIncidentStore((s) => s.incidentFilter);
  const setFilter = useIncidentStore((s) => s.setIncidentFilter);
  const acknowledge = useIncidentStore((s) => s.acknowledgeIncident);
  const resolve = useIncidentStore((s) => s.resolveIncident);
  const reset = useIncidentStore((s) => s.resetDemoData);
  const unreadCount = useNotificationStore((s) => s.notifications.filter((n) => !n.read).length);
  const setDemoMode = useSettingsStore((s) => s.setDemoMode);

  const visible = useMemo(() => incidents.filter((item) => {
    if (filter === 'active') return item.status === 'active' || item.status === 'investigating';
    if (filter === 'high') return item.riskLevel === 'critical' || item.riskLevel === 'high';
    if (filter === 'medium') return item.riskLevel === 'elevated' || item.riskLevel === 'moderate';
    if (filter === 'resolved') return item.status === 'resolved';
    return true;
  }), [incidents, filter]);

  const countFor = (key: IncidentFilterType) => incidents.filter((item) => {
    if (key === 'active') return item.status === 'active' || item.status === 'investigating';
    if (key === 'high') return item.riskLevel === 'critical' || item.riskLevel === 'high';
    if (key === 'medium') return item.riskLevel === 'elevated' || item.riskLevel === 'moderate';
    if (key === 'resolved') return item.status === 'resolved';
    return true;
  }).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader farmName={farmName} subtitle="Incident triage & event history" demoMode={demoMode} connectionStatus={connectionStatus} unreadCount={unreadCount} onPressNotifications={() => router.push('/notifications')} onPressDemoBadge={() => setDemoMode(!demoMode)} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}><ShieldAlert size={20} color={Colors.status.highRiskSoft} /></View>
          <View style={styles.flex}>
            <Text style={styles.heroTitle}>Incident Command</Text>
            <Text style={styles.heroSub}>{incidents.length} recorded events · {incidents.filter((i) => i.status === 'active' || i.status === 'investigating').length} require attention</Text>
          </View>
          <Pressable onPress={reset} style={styles.reset}><Text style={styles.resetText}>Reset demo</Text></Pressable>
        </View>
        <SectionHeader title="Filter incidents" subtitle="Filter by operational state and risk level" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((item) => {
            const selected = filter === item.key;
            return <Pressable key={item.key} onPress={() => setFilter(item.key)} style={[styles.filter, selected && styles.filterSelected]}>
              <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item.label}</Text>
              <Text style={[styles.filterCount, selected && styles.filterTextSelected]}>{countFor(item.key)}</Text>
            </Pressable>;
          })}
        </ScrollView>
        <SectionHeader title={`Events · ${visible.length}`} subtitle="Select an event to inspect its full timeline and response controls" />
        {visible.length === 0 ? (
          <EmptyState icon={<Filter size={26} color={Colors.brand.emeraldBright} />} title="No matching incidents" description="Try another filter or restore the development incident dataset." actionLabel="Show all" onPressAction={() => setFilter('all')} />
        ) : visible.map((incident) => (
          <IncidentCard key={incident.id} incident={incident} onAcknowledge={acknowledge} onResolve={resolve} onPress={() => router.push({ pathname: '/incident/[id]', params: { id: incident.id } })} />
        ))}
        <Text style={styles.note}>Development data only. These events are simulated and are not live security detections.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background.primary },
  content: { padding: Spacing.md, paddingBottom: 120, gap: Spacing.sm },
  flex: { flex: 1 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: Spacing.md, borderRadius: Radii.lg, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default },
  heroIcon: { width: 42, height: 42, borderRadius: Radii.md, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.status.highRiskBg },
  heroTitle: { color: Colors.text.primary, fontSize: Typography.size.md, fontWeight: Typography.weight.bold },
  heroSub: { color: Colors.text.secondary, fontSize: 10, marginTop: 3 },
  reset: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radii.sm, backgroundColor: Colors.background.secondary },
  resetText: { color: Colors.text.secondary, fontSize: 10, fontWeight: Typography.weight.bold },
  filters: { gap: 7, paddingVertical: 2 },
  filter: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: Radii.pill, paddingHorizontal: 13, paddingVertical: 9, backgroundColor: Colors.background.card, borderWidth: 1, borderColor: Colors.border.default },
  filterSelected: { backgroundColor: Colors.brand.forest, borderColor: Colors.border.emerald },
  filterText: { color: Colors.text.secondary, fontSize: 11, fontWeight: Typography.weight.semibold },
  filterTextSelected: { color: Colors.brand.emeraldBright },
  filterCount: { color: Colors.text.muted, fontSize: 10, fontWeight: Typography.weight.bold },
  note: { color: Colors.text.muted, fontSize: 10, lineHeight: 16, paddingHorizontal: 4 },
});