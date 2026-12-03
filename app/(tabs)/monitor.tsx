import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Radio, Waves } from 'lucide-react-native';
import {
  AppHeader,
  EmptyState,
  RiskBadge,
  SectionHeader,
  StatusIndicator,
} from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';

export default function MonitorPlaceholderScreen() {
  const router = useRouter();
  const {
    farmName,
    demoMode,
    connectionStatus,
    zones,
    sensorsOnline,
    sensorsTotal,
  } = useDashboardMetrics();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="Live Seismic & Bio-Acoustic Array Monitor"
        demoMode={demoMode}
        connectionStatus={connectionStatus}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.bannerCard}>
          <StatusIndicator
            variant="custom"
            customLabel={`SEISMIC MESH: ${sensorsOnline}/${sensorsTotal} NODES ACTIVE`}
            customTone="emerald"
          />
          <Text style={styles.bannerTitle}>
            Real-Time Waveform & Spectrogram Engine
          </Text>
          <Text style={styles.bannerSubtitle}>
            Part 1 Navigation Shell Ready. Full interactive multi-channel seismic
            oscilloscope and bio-acoustic frequency analyzer unlocks in Part 2.
          </Text>
        </View>

        <SectionHeader
          title="Active Sector Array Preview"
          subtitle="Current geophone & acoustic noise floors across Green Valley Farm"
        />

        {zones.map((zone) => (
          <View key={zone.id} style={styles.nodeCard}>
            <View style={styles.nodeHeader}>
              <View style={styles.nodeTitleGroup}>
                <Radio size={16} color={Colors.brand.emeraldBright} />
                <Text style={styles.nodeTitle}>
                  {zone.zoneName} ({zone.sectorCode})
                </Text>
              </View>
              <RiskBadge level={zone.riskLevel} size="sm" />
            </View>
            <View style={styles.readoutRow}>
              <Text style={styles.readoutText}>
                Seismic Floor: {zone.seismicFloorMmS.toFixed(2)} mm/s
              </Text>
              <Text style={styles.readoutText}>
                Acoustic: {zone.acousticFloorDb} dB
              </Text>
              <Text style={styles.readoutText}>
                Nodes: {zone.sensorsOnline}/{zone.sensorsTotal}
              </Text>
            </View>
          </View>
        ))}

        <EmptyState
          icon={<Waves size={28} color={Colors.brand.emeraldBright} />}
          title="Live Waveform Stream Ready for Part 2"
          description="Return to the main Dashboard to trigger simulated seismic intrusions or inspect sector metrics."
          actionLabel="Back to Dashboard"
          onPressAction={() => router.push('/')}
          style={{ marginTop: Spacing.md }}
        />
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
    gap: Spacing.sm,
  },
  bannerCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  bannerTitle: {
    fontSize: Typography.size.lg,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    marginTop: 4,
  },
  bannerSubtitle: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
  nodeCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    gap: Spacing.xs,
  },
  nodeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nodeTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nodeTitle: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
  },
  readoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  readoutText: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    fontWeight: Typography.weight.medium,
  },
});
