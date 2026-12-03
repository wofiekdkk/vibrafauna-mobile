import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppHeader,
  EmptyState,
  IncidentCard,
  SectionHeader,
} from '@/components';
import { Colors, Spacing } from '@/constants';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { useIncidentStore } from '@/store';

export default function IncidentsPlaceholderScreen() {
  const { farmName, demoMode, connectionStatus, incidents } = useDashboardMetrics();
  const acknowledgeIncident = useIncidentStore((s) => s.acknowledgeIncident);
  const resolveIncident = useIncidentStore((s) => s.resolveIncident);
  const resetDemoData = useIncidentStore((s) => s.resetDemoData);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="Intrusion Triage & Incident Feed"
        demoMode={demoMode}
        connectionStatus={connectionStatus}
      />
      <ScrollView contentContainerStyle={styles.content}>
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
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
});