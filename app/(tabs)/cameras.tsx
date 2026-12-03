import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Camera, Eye } from 'lucide-react-native';
import {
  AppHeader,
  EmptyState,
  SectionHeader,
  StatusIndicator,
} from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';

export default function CamerasPlaceholderScreen() {
  const router = useRouter();
  const {
    farmName,
    demoMode,
    connectionStatus,
    camerasOnline,
    camerasTotal,
    zones,
  } = useDashboardMetrics();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="Optical & Thermal PTZ Perimeter Matrix"
        demoMode={demoMode}
        connectionStatus={connectionStatus}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SectionHeader
          title={`Perimeter Cameras (${camerasOnline}/${camerasTotal} Online)`}
          subtitle="Thermal FLIR & Starlight optical feeds across 4 farm sectors"
        />

        <View style={styles.grid}>
          {zones.map((zone) => (
            <View key={zone.id} style={styles.camCard}>
              <View style={styles.camHeader}>
                <Camera size={16} color={Colors.brand.emeraldBright} />
                <Text style={styles.camTitle}>{zone.zoneName}</Text>
              </View>
              <Text style={styles.camMeta}>
                Sector {zone.sectorCode} - {zone.camerasOnline}/{zone.camerasTotal} Active
              </Text>
              <StatusIndicator
                variant="custom"
                customLabel="THERMAL STREAM ARMED"
                customTone={zone.riskLevel === 'high' ? 'red' : 'emerald'}
                compact
              />
            </View>
          ))}
        </View>

        <EmptyState
          icon={<Eye size={28} color={Colors.brand.emeraldBright} />}
          title="Multi-Camera Thermal Matrix Shell"
          description="Part 1 Navigation Route verified. Interactive PTZ controls, thermal palettes, and snapshot capture will be expanded in upcoming parts."
          actionLabel="Return to Dashboard"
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
  },
  grid: {
    gap: Spacing.sm,
  },
  camCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    gap: Spacing.xs,
  },
  camHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  camTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
  },
  camMeta: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
});
