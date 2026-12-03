import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppHeader,
  SectionHeader,
  StatusIndicator,
} from '@/components';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import {
  useConnectionStore,
  useIncidentStore,
  useSettingsStore,
} from '@/store';
import type { ConnectionMode } from '@/store';

export default function SettingsScreen() {
  const farmName = useSettingsStore((s) => s.farmName);
  const demoMode = useSettingsStore((s) => s.demoMode);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const autoDeterrentArmed = useSettingsStore((s) => s.autoDeterrentArmed);

  const notifyCritical = useSettingsStore((s) => s.notifyCritical);
  const notifyHigh = useSettingsStore((s) => s.notifyHigh);
  const notifyMedium = useSettingsStore((s) => s.notifyMedium);
  const notifyLow = useSettingsStore((s) => s.notifyLow);
  const notifyCamera = useSettingsStore((s) => s.notifyCamera);
  const notifyResolution = useSettingsStore((s) => s.notifyResolution);
  const notificationSound = useSettingsStore((s) => s.notificationSound);
  const notificationHaptics = useSettingsStore((s) => s.notificationHaptics);
  const setNotificationPreference = useSettingsStore((s) => s.setNotificationPreference);

  const connectionMode = useSettingsStore((s) => s.connectionMode);
  const localBackendUrl = useSettingsStore((s) => s.localBackendUrl);
  const remoteBackendUrl = useSettingsStore((s) => s.remoteBackendUrl);
  const websocketUrl = useSettingsStore((s) => s.websocketUrl);
  const connectionTimeoutMs = useSettingsStore((s) => s.connectionTimeoutMs);

  const setDemoMode = useSettingsStore((s) => s.setDemoMode);
  const toggleNotifications = useSettingsStore((s) => s.toggleNotifications);
  const toggleHaptics = useSettingsStore((s) => s.toggleHaptics);
  const toggleAutoDeterrent = useSettingsStore((s) => s.toggleAutoDeterrent);
  const setConnectionMode = useSettingsStore((s) => s.setConnectionMode);
  const setLocalBackendUrl = useSettingsStore((s) => s.setLocalBackendUrl);
  const setRemoteBackendUrl = useSettingsStore((s) => s.setRemoteBackendUrl);
  const setWebsocketUrl = useSettingsStore((s) => s.setWebsocketUrl);
  const setConnectionTimeoutMs = useSettingsStore((s) => s.setConnectionTimeoutMs);
  const saveConnectionConfig = useSettingsStore((s) => s.saveConnectionConfig);
  const resetConnectionConfig = useSettingsStore((s) => s.resetConnectionConfig);

  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  const gatewayVersion = useConnectionStore((s) => s.gatewayVersion);
  const backendReachable = useConnectionStore((s) => s.backendReachable);
  const latencyMs = useConnectionStore((s) => s.latencyMs);
  const lastHeartbeatIso = useConnectionStore((s) => s.lastHeartbeatIso);
  const attemptLiveConnectionCheck = useConnectionStore((s) => s.attemptLiveConnectionCheck);

  const resetDemoData = useIncidentStore((s) => s.resetDemoData);

  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackIsError, setFeedbackIsError] = useState(false);

  const selectedBackendUrl = useMemo(() => {
    if (connectionMode === 'local') return localBackendUrl;
    if (connectionMode === 'remote') return remoteBackendUrl;
    return localBackendUrl.trim() || remoteBackendUrl;
  }, [connectionMode, localBackendUrl, remoteBackendUrl]);

  const handleTestConnection = async () => {
    setTesting(true);
    setFeedback('');
    try {
      await attemptLiveConnectionCheck(selectedBackendUrl, connectionTimeoutMs);
      setDemoMode(false);
      setFeedback('Backend health check succeeded. Backend connection verified.');
      setFeedbackIsError(false);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Connection test failed.');
      setFeedbackIsError(true);
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    try {
      await saveConnectionConfig();
      setFeedback('Connection settings saved securely on this device.');
      setFeedbackIsError(false);
    } catch {
      setFeedback('Unable to save connection settings.');
      setFeedbackIsError(true);
    }
  };

  const handleReset = async () => {
    await resetConnectionConfig();
    setFeedback('Connection settings reset. Demo mode is active.');
    setFeedbackIsError(false);
  };

  const modeOptions: { label: string; value: ConnectionMode }[] = [
    { label: 'Auto', value: 'auto' },
    { label: 'Local Wi-Fi', value: 'local' },
    { label: 'Remote', value: 'remote' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="System Configuration & Connectivity"
        demoMode={demoMode}
        connectionStatus={connectionStatus}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader
          title="Backend Connection"
          subtitle="Configure and explicitly test a backend endpoint"
        />

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Connection mode</Text>
          <View style={styles.modeRow}>
            {modeOptions.map((option) => {
              const selected = connectionMode === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setConnectionMode(option.value);
                    setFeedback('');
                  }}
                  style={[styles.modeButton, selected && styles.modeButtonSelected]}
                >
                  <Text style={[styles.modeText, selected && styles.modeTextSelected]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Local Wi-Fi backend URL</Text>
          <TextInput
            value={localBackendUrl}
            onChangeText={setLocalBackendUrl}
            placeholder="http://192.168.1.100:8000"
            placeholderTextColor={Colors.text.muted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Remote backend URL</Text>
          <TextInput
            value={remoteBackendUrl}
            onChangeText={setRemoteBackendUrl}
            placeholder="https://api.example.com"
            placeholderTextColor={Colors.text.muted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>WebSocket URL</Text>
          <TextInput
            value={websocketUrl}
            onChangeText={setWebsocketUrl}
            placeholder="wss://api.example.com/v1/stream"
            placeholderTextColor={Colors.text.muted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Connection timeout (milliseconds)</Text>
          <TextInput
            value={String(connectionTimeoutMs)}
            onChangeText={(value) => {
              const parsed = Number.parseInt(value, 10);
              if (Number.isFinite(parsed)) setConnectionTimeoutMs(parsed);
              else if (value === '') setConnectionTimeoutMs(10000);
            }}
            placeholder="10000"
            placeholderTextColor={Colors.text.muted}
            keyboardType="number-pad"
            style={styles.input}
          />

          <Text style={styles.helperText}>
            Auto uses the local URL when present; otherwise it uses the remote URL.
            The WebSocket endpoint is saved for the streaming integration stage.
          </Text>

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryButtonText}>Save Connection Settings</Text>
          </Pressable>

          <Pressable
            onPress={handleTestConnection}
            disabled={testing}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
              testing && styles.disabledButton,
            ]}
          >
            {testing
              ? <ActivityIndicator color={Colors.brand.emeraldBright} />
              : <Text style={styles.secondaryButtonText}>Test Backend Connection</Text>}
          </Pressable>

          <Pressable
            onPress={handleReset}
            style={({ pressed }) => [styles.resetConfigButton, pressed && styles.pressed]}
          >
            <Text style={styles.resetConfigText}>Reset Connection Configuration</Text>
          </Pressable>

          {feedback ? (
            <Text style={[styles.feedback, feedbackIsError && styles.feedbackError]}>
              {feedback}
            </Text>
          ) : null}
        </View>

        <SectionHeader
          title="Connection Status"
          subtitle="Only a successful HTTP health check is shown as connected"
          style={{ marginTop: Spacing.lg }}
        />

        <View style={styles.card}>
          <StatusIndicator
            variant="connection"
            connectionStatus={connectionStatus}
            sublabel={backendReachable ? 'Backend health check verified' : 'No verified backend connection'}
          />

          <View style={styles.statusDivider} />
          <Text style={styles.metaText}>
            {demoMode
              ? 'DEMO MODE Ã¢â‚¬â€ BACKEND NOT CONNECTED'
              : gatewayVersion}
          </Text>
          <Text style={styles.metaText}>
            Backend: {backendReachable ? 'Reachable' : 'Not verified'}
          </Text>
          <Text style={styles.metaText}>
            Latency: {backendReachable ? `${latencyMs} ms` : 'Ã¢â‚¬â€'}
          </Text>
          <Text style={styles.metaText}>
            Last successful check: {lastHeartbeatIso
              ? new Date(lastHeartbeatIso).toLocaleString()
              : 'Never'}
          </Text>
          <Text style={styles.metaText}>
            Selected target: {selectedBackendUrl || 'Not configured'}
          </Text>

          <View style={styles.statusDivider} />
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Demo Mode</Text>
              <Text style={styles.rowSubtitle}>
                Use local sample farm data without a live backend
              </Text>
            </View>
            <Switch
              value={demoMode}
              onValueChange={(enabled) => {
                setDemoMode(enabled);
                if (enabled) {
                  useConnectionStore.getState().syncWithDemoMode(true);
                }
              }}
              trackColor={{
                false: Colors.background.subtle,
                true: Colors.brand.emeraldMuted,
              }}
            />
          </View>
        </View>

        <SectionHeader
          title="Operator Preferences"
          subtitle="Alerts, haptics & deterrent controls"
          style={{ marginTop: Spacing.lg }}
        />

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Push Alert Notifications</Text>
              <Text style={styles.rowSubtitle}>Receive configured farm alerts</Text>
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
          <View style={styles.divider} />

          <Text style={styles.fieldLabel}>Risk-level alerts</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Critical Risk</Text>
              <Text style={styles.rowSubtitle}>Highest-priority farm safety alerts</Text>
            </View>
            <Switch value={notifyCritical} onValueChange={(v) => setNotificationPreference('notifyCritical', v)} />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>High Risk</Text>
              <Text style={styles.rowSubtitle}>High-priority intrusion and incident alerts</Text>
            </View>
            <Switch value={notifyHigh} onValueChange={(v) => setNotificationPreference('notifyHigh', v)} />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Medium Risk</Text>
              <Text style={styles.rowSubtitle}>Moderate-risk activity alerts</Text>
            </View>
            <Switch value={notifyMedium} onValueChange={(v) => setNotificationPreference('notifyMedium', v)} />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Low Risk</Text>
              <Text style={styles.rowSubtitle}>Low-priority activity notifications</Text>
            </View>
            <Switch value={notifyLow} onValueChange={(v) => setNotificationPreference('notifyLow', v)} />
          </View>

          <View style={styles.divider} />

          <Text style={styles.fieldLabel}>Event notifications</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Camera Status Alerts</Text>
              <Text style={styles.rowSubtitle}>Camera offline and status changes</Text>
            </View>
            <Switch value={notifyCamera} onValueChange={(v) => setNotificationPreference('notifyCamera', v)} />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Incident Resolution Alerts</Text>
              <Text style={styles.rowSubtitle}>When an incident is marked resolved</Text>
            </View>
            <Switch value={notifyResolution} onValueChange={(v) => setNotificationPreference('notifyResolution', v)} />
          </View>

          <View style={styles.divider} />

          <Text style={styles.fieldLabel}>Notification behaviour</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Notification Sound</Text>
              <Text style={styles.rowSubtitle}>Play sound for supported notifications</Text>
            </View>
            <Switch value={notificationSound} onValueChange={(v) => setNotificationPreference('notificationSound', v)} />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Notification Haptics</Text>
              <Text style={styles.rowSubtitle}>Vibrate on supported notification events</Text>
            </View>
            <Switch value={notificationHaptics} onValueChange={(v) => setNotificationPreference('notificationHaptics', v)} />
          </View>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Tactile Haptic Feedback</Text>
              <Text style={styles.rowSubtitle}>iPhone haptic confirmation on actions</Text>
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
                Demo preference only; no physical deterrent is controlled by this app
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
          style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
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
    gap: Spacing.sm,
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
  fieldLabel: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semibold,
    color: Colors.text.primary,
    marginTop: Spacing.xs,
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    color: Colors.text.primary,
    backgroundColor: Colors.background.primary,
    fontSize: Typography.size.sm,
  },
  helperText: {
    fontSize: Typography.size.xs,
    color: Colors.text.muted,
    lineHeight: 18,
  },
  modeRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  modeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radii.md,
    paddingVertical: 11,
    alignItems: 'center',
    backgroundColor: Colors.background.primary,
  },
  modeButtonSelected: {
    borderColor: Colors.brand.emeraldDeep,
    backgroundColor: Colors.brand.emeraldMuted,
  },
  modeText: {
    color: Colors.text.secondary,
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semibold,
  },
  modeTextSelected: {
    color: Colors.brand.emeraldBright,
  },
  primaryButton: {
    minHeight: 46,
    borderRadius: Radii.md,
    backgroundColor: Colors.brand.emeraldDeep,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.sm,
  },
  primaryButtonText: {
    color: Colors.text.inverse,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
  },
  secondaryButton: {
    minHeight: 46,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  secondaryButtonText: {
    color: Colors.brand.emeraldBright,
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
  },
  resetConfigButton: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  resetConfigText: {
    color: Colors.text.secondary,
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.semibold,
  },
  disabledButton: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.78,
  },
  feedback: {
    color: Colors.brand.emeraldBright,
    fontSize: Typography.size.xs,
    lineHeight: 18,
  },
  feedbackError: {
    color: Colors.status.highRisk,
  },
  statusDivider: {
    height: 1,
    backgroundColor: Colors.border.subtle,
    marginVertical: Spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.subtle,
  },
  metaText: {
    fontSize: 11,
    color: Colors.text.muted,
    lineHeight: 17,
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