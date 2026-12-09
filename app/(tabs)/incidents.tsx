import React from 'react';
import { Pressable } from 'react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppHeader,
  EmptyState,
  IncidentCard,
  SectionHeader,
} from '@/components';
import { Colors, Spacing } from '@/constants';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { useIncidentStore, useNotificationStore } from '@/store';

export default function IncidentsPlaceholderScreen() {
  const { farmName, demoMode, connectionStatus, incidents } = useDashboardMetrics();
  const acknowledgeIncident = useIncidentStore((s) => s.acknowledgeIncident);
  const resolveIncident = useIncidentStore((s) => s.resolveIncident);
  const resetDemoData = useIncidentStore((s) => s.resetDemoData);
  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="Intrusion Triage & Incident Feed"
        demoMode={demoMode}
        connectionStatus={connectionStatus}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SectionHeader title={`Live Hardware Alerts (${notifications.filter((n) => !n.isDemoAlert).length})`} subtitle="Movement and vibration alerts from the physical ERI sensors" />
        {notifications.filter((n) => !n.isDemoAlert).map((item) => {
          const tone = item.riskLevel === 'critical' ? '#000000' : item.riskLevel === 'high' ? '#EF4444' : item.riskLevel === 'moderate' || item.riskLevel === 'elevated' ? '#F59E0B' : '#10B981';
          return (
            <Pressable key={item.id} onPress={() => markAsRead(item.id)} style={[styles.alertCard, { borderLeftColor: tone, backgroundColor: item.riskLevel === 'critical' ? '#202020' : Colors.background.card }]}>
              <View style={styles.alertHeader}><Text style={[styles.alertLevel, { color: item.riskLevel === 'critical' ? '#FFFFFF' : tone }]}>{item.riskLevel.toUpperCase()}</Text><Text style={styles.alertTime}>{new Date(item.timestampIso).toLocaleTimeString()}</Text></View>
              <Text style={styles.alertTitle}>{item.title}</Text>
              <Text style={styles.alertMessage}>{item.message}</Text>
              <Text style={styles.alertMeta}>{item.read ? 'READ' : 'UNREAD'} • {item.animalLabel} (source not classified)</Text>
            </Pressable>
          );
        })}
        {notifications.filter((n) => !n.isDemoAlert).length === 0 ? <Text style={styles.emptyHint}>No physical hardware alerts received yet. Connect the ERI backend from Settings.</Text> : null}

        <SectionHeader
          title={`Incident Log (${incidents.length})`}
          subtitle="Acknowledge or resolve active perimeter detections"
          actionLabel="Reset Demo"
          onPressAction={resetDemoData}
        />

        {incidents.length === 0 ? (
          <EmptyState
            title="No Incidents Recorded"
            description="All sectors are currently clear."
            actionLabel="Restore Demo Incidents"
            onPressAction={resetDemoData}
          />
        ) : (
          incidents.map((item) => (
            <IncidentCard
              key={item.id}
              incident={item}
              onAcknowledge={acknowledgeIncident}
              onResolve={resolveIncident}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  alertCard: { borderLeftWidth: 4, borderRadius: 12, padding: 14, marginBottom: 9, borderWidth: 1, borderColor: Colors.border.default, gap: 5 },
  alertHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alertLevel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  alertTime: { color: Colors.text.muted, fontSize: 10 },
  alertTitle: { color: Colors.text.primary, fontSize: 14, fontWeight: '700' },
  alertMessage: { color: Colors.text.secondary, fontSize: 12 },
  alertMeta: { color: Colors.text.muted, fontSize: 10 },
  emptyHint: { color: Colors.text.muted, fontSize: 12, marginBottom: 14 },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
});