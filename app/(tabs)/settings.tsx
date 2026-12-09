import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppHeader,
  SectionHeader,
  StatusIndicator,
} from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { useConnectionStore, useIncidentStore, useSettingsStore } from '@/store';

export default function SettingsPlaceholderScreen() {
  const farmName = useSettingsStore((s) => s.farmName);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const autoDeterrentArmed = useSettingsStore((s) => s.autoDeterrentArmed);
  const backendEndpoint = useSettingsStore((s) => s.backendEndpoint);
  const setBackendEndpoint = useSettingsStore((s) => s.setBackendEndpoint);
  const setDemoMode = useSettingsStore((s) => s.setDemoMode);
  const toggleNotifications = useSettingsStore((s) => s.toggleNotifications);
  const toggleHaptics = useSettingsStore((s) => s.toggleHaptics);
  const toggleAutoDeterrent = useSettingsStore((s) => s.toggleAutoDeterrent);

  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  const gatewayVersion = useConnectionStore((s) => s.gatewayVersion);
  const resetDemoData = useIncidentStore((s) => s.resetDemoData);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="System Configuration & Telemetry Mode"
        demoMode={demoMode}
        connectionStatus={connectionStatus}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SectionHeader
          title="Telemetry & Connectivity Mode"
          subtitle="Toggle between standalone Demo Mode and Live Hardware Gateway"
        />

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Demo Telemetry Mode</Text>
              <Text style={styles.rowSubtitle}>
                Simulate Green Valley Farm sensors & incidents locally
              </Text>
            </View>
            <Switch
              value={demoMode}
              onValueChange={setDemoMode}
              trackColor={{
                false: Colors.background.subtle,
                true: Colors.brand.emeraldMuted,
              }}
            />
          </View>

          <View style={styles.divider} />

          <StatusIndicator
            variant="connection"
            connectionStatus={connectionStatus}
            sublabel={`Endpoint: ${backendEndpoint}`}
          />
          <Text style={styles.metaText}>Gateway Runtime: {gatewayVersion}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.rowTitle}>ERI Backend LAN Address</Text>
          <Text style={styles.rowSubtitle}>Enter your PC IPv4 address and port 8000. Phone and PC must use the same Wi-Fi.</Text>
          <TextInput
            value={backendEndpoint}
            onChangeText={setBackendEndpoint}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="http://192.168.1.10:8000"
            placeholderTextColor={Colors.text.muted}
            style={styles.endpointInput}
          />
        </View>

        <SectionHeader
          title="Operator Preferences"
          subtitle="iPhone alerts, haptics & automated deterrents"
          style={{ marginTop: Spacing.md }}
        />

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Push Alert Notifications</Text>
              <Text style={styles.rowSubtitle}>Immediate high-risk intrusion alerts</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={toggleNotifications}
              trackColor={{
                false: Colors.background.subtle,
                true: Colors.brand.emeraldMuted,
              }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Tactile Haptic Feedback</Text>
              <Text style={styles.rowSubtitle}>
                iOS Taptic Engine confirmation on actions
              </Text>
            </View>
            <Switch
              value={hapticsEnabled}
              onValueChange={toggleHaptics}
              trackColor={{
                false: Colors.background.subtle,
                true: Colors.brand.emeraldMuted,
              }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Automated Ultrasonic Deterrents</Text>
              <Text style={styles.rowSubtitle}>
                Auto-arm perimeter beacons on high-risk boar or predator lock
              </Text>
            </View>
            <Switch
              value={autoDeterrentArmed}
              onValueChange={toggleAutoDeterrent}
              trackColor={{
                false: Colors.background.subtle,
                true: Colors.brand.emeraldMuted,
              }}
            />
          </View>
        </View>

        <Pressable
          onPress={resetDemoData}
          style={({ pressed }) => [styles.resetButton, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.resetButtonText}>
            Restore Default Green Valley Farm Demo State
          </Text>
        </Pressable>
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
  card: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.semibold,
    color: Colors.text.primary,
  },
  rowSubtitle: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.subtle,
  },
  endpointInput: { backgroundColor: Colors.background.secondary, color: Colors.text.primary, borderWidth: 1, borderColor: Colors.border.default, borderRadius: Radii.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  metaText: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  resetButton: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.background.cardElevated,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
    borderRadius: Radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
});