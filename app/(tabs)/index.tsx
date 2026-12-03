import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Camera,
  Cpu,
  FlaskConical,
  Footprints,
  PlusCircle,
  Radio,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react-native';
import {
  AppHeader,
  EmptyState,
  IncidentCard,
  MetricCard,
  RiskBadge,
  SectionHeader,
  StatusIndicator,
} from '@/components';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { useResponsive } from '@/hooks/useResponsive';
import {
  useConnectionStore,
  useIncidentStore,
  useSettingsStore,
} from '@/store';
import {
  calculatePercentage,
  formatClockTime,
  formatRatio,
  formatRelativeTime,
} from '@/utils/formatters';
import {
  triggerAlertHaptic,
  triggerLightHaptic,
  triggerMediumHaptic,
} from '@/utils/haptics';

export default function DashboardScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const {
    farmName,
    demoMode,
    connectionStatus,
    latencyMs,
    lastHeartbeatIso,
    camerasOnline,
    camerasTotal,
    sensorsOnline,
    sensorsTotal,
    animalsMonitored,
    perimeterIntegrityPercent,
    incidents,
    activities,
    zones,
    activeIntrusionCount,
    currentRisk,
    farmMonitoringStatus,
    riskScore,
  } = useDashboardMetrics();

  const unreadNotificationsCount = useSettingsStore((s) => s.unreadNotificationsCount);
  const clearUnreadNotifications = useSettingsStore((s) => s.clearUnreadNotifications);
  const setDemoMode = useSettingsStore((s) => s.setDemoMode);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const acknowledgeIncident = useIncidentStore((s) => s.acknowledgeIncident);
  const resolveIncident = useIncidentStore((s) => s.resolveIncident);
  const triggerSimulatedIntrusion = useIncidentStore((s) => s.triggerSimulatedIntrusion);
  const resetDemoData = useIncidentStore((s) => s.resetDemoData);

  const refreshTelemetryPulse = useConnectionStore((s) => s.refreshTelemetryPulse);

  const handleToggleDemoMode = () => {
    triggerMediumHaptic(hapticsEnabled);
    setDemoMode(!demoMode);
  };

  const handleSimulateIntrusion = () => {
    triggerAlertHaptic(hapticsEnabled);
    triggerSimulatedIntrusion();
  };

  const handleResetDemo = () => {
    triggerLightHaptic(hapticsEnabled);
    resetDemoData();
  };

  const handlePulseRefresh = () => {
    triggerLightHaptic(hapticsEnabled);
    refreshTelemetryPulse();
  };

  const handleAcknowledge = (id: string) => {
    triggerMediumHaptic(hapticsEnabled);
    acknowledgeIncident(id);
  };

  const handleResolve = (id: string) => {
    triggerLightHaptic(hapticsEnabled);
    resolveIncident(id);
  };

  const recentIncidents = incidents.slice(0, 3);
  const recentActivities = activities.slice(0, 5);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        farmName={farmName}
        subtitle="Sonoma Reserve - 480 Hectares - Bio-Radar Mesh"
        demoMode={demoMode}
        connectionStatus={connectionStatus}
        unreadCount={unreadNotificationsCount}
        onPressNotifications={() => {
          triggerLightHaptic(hapticsEnabled);
          clearUnreadNotifications();
          router.push('/(tabs)/incidents');
        }}
        onPressDemoBadge={handleToggleDemoMode}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={
            demoMode
              ? Colors.gradients.demoBanner
              : Colors.gradients.highRiskBanner
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.connectivityBanner,
            demoMode
              ? { borderColor: Colors.status.demoBorder }
              : { borderColor: Colors.status.highRiskBorder },
          ]}
        >
          <View style={styles.bannerHeaderRow}>
            <View style={styles.bannerTitleGroup}>
              {demoMode ? (
                <FlaskConical size={16} color={Colors.status.demoText} />
              ) : connectionStatus === 'connected' ? (
                <Wifi size={16} color={Colors.status.optimalSoft} />
              ) : (
                <WifiOff size={16} color={Colors.status.highRiskSoft} />
              )}
              <Text
                style={[
                  styles.bannerTitle,
                  {
                    color: demoMode
                      ? Colors.status.demoText
                      : Colors.status.highRiskSoft,
                  },
                ]}
              >
                {demoMode
                  ? 'DEMO MODE - SIMULATED FARM TELEMETRY'
                  : 'LIVE MODE - HARDWARE GATEWAY DISCONNECTED'}
              </Text>
            </View>

            <Pressable
              onPress={handleToggleDemoMode}
              style={({ pressed }) => [
                styles.switchModeBtn,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={styles.switchModeBtnText}>
                {demoMode ? 'Test Live Mode' : 'Enable Demo'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.bannerDescription}>
            {demoMode
              ? 'Running standalone synthetic seismic & bio-acoustic engine for Green Valley Farm. Real backend WebSocket is bypassed.'
              : 'Live mode requires a reachable VibraFauna Edge Gateway on your local network. Switch back to Demo Mode to inspect simulated telemetry.'}
          </Text>

          <View style={styles.bannerMetaFooter}>
            <StatusIndicator
              variant="connection"
              connectionStatus={connectionStatus}
              compact
            />
            <Pressable
              onPress={handlePulseRefresh}
              style={({ pressed }) => [
                styles.heartbeatButton,
                pressed && { opacity: 0.7 },
              ]}
            >
              <RefreshCw size={12} color={Colors.text.secondary} />
              <Text style={styles.heartbeatText}>
                {demoMode ? `Sim Latency: ${latencyMs}ms` : 'Gateway Unreachable'} - Sync{' '}
                {formatClockTime(lastHeartbeatIso)}
              </Text>
            </Pressable>
          </View>
        </LinearGradient>

        <LinearGradient
          colors={Colors.gradients.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTopRow}>
            <StatusIndicator variant="farm" farmStatus={farmMonitoringStatus} />
            <RiskBadge level={currentRisk} size="md" />
          </View>

          <View style={styles.heroCenterGrid}>
            <View style={styles.heroPrimaryStat}>
              <Text style={styles.heroStatEyebrow}>ACTIVE INTRUSIONS</Text>
              <View style={styles.heroCountRow}>
                <Text
                  style={[
                    styles.heroBigNumber,
                    activeIntrusionCount > 0 && { color: Colors.status.highRiskSoft },
                  ]}
                >
                  {activeIntrusionCount}
                </Text>
                <View style={styles.heroTrendBadge}>
                  <ShieldAlert
                    size={14}
                    color={
                      activeIntrusionCount > 0
                        ? Colors.status.highRiskSoft
                        : Colors.brand.emeraldBright
                    }
                  />
                  <Text
                    style={[
                      styles.heroTrendText,
                      {
                        color:
                          activeIntrusionCount > 0
                            ? Colors.status.highRiskSoft
                            : Colors.brand.emeraldBright,
                      },
                    ]}
                  >
                    {activeIntrusionCount > 0
                      ? 'Immediate Triage Required'
                      : 'All Sectors Clear'}
                  </Text>
                </View>
              </View>
              <Text style={styles.heroStatSub}>
                North Ridge (NR-04) & West Pasture (WP-02) reporting active signatures
              </Text>
            </View>

            <View style={styles.riskIndexBox}>
              <Text style={styles.riskIndexLabel}>THREAT INDEX</Text>
              <Text
                style={[
                  styles.riskIndexValue,
                  riskScore >= 70
                    ? { color: Colors.status.highRiskSoft }
                    : riskScore >= 45
                    ? { color: Colors.status.warningSoft }
                    : { color: Colors.brand.emeraldBright },
                ]}
              >
                {riskScore}
                <Text style={styles.riskIndexMax}>/100</Text>
              </Text>
              <Text style={styles.riskIndexCaption}>
                Perimeter {perimeterIntegrityPercent}%
              </Text>
            </View>
          </View>

          <View style={styles.heroActionsRow}>
            <Pressable
              onPress={handleSimulateIntrusion}
              style={({ pressed }) => [
                styles.heroActionPrimary,
                pressed && { opacity: 0.85 },
              ]}
            >
              <PlusCircle size={15} color={Colors.text.inverse} />
              <Text style={styles.heroActionPrimaryText}>
                Simulate Seismic Intrusion
              </Text>
            </Pressable>

            <Pressable
              onPress={handleResetDemo}
              style={({ pressed }) => [
                styles.heroActionSecondary,
                pressed && { opacity: 0.8 },
              ]}
            >
              <RotateCcw size={14} color={Colors.text.primary} />
              <Text style={styles.heroActionSecondaryText}>Reset</Text>
            </Pressable>
          </View>
        </LinearGradient>

        <SectionHeader
          title="Live Array & Livestock Telemetry"
          subtitle="Real-time hardware health and biological tracking across 4 sectors"
        />

        <View style={styles.metricsGrid}>
          <View style={styles.metricsRow}>
            <MetricCard
              label="Active Intrusions"
              value={activeIntrusionCount}
              subtitle="Confirmed perimeter alerts"
              badgeText={activeIntrusionCount > 0 ? 'ALERT' : 'CLEAR'}
              accent={activeIntrusionCount > 0 ? 'red' : 'emerald'}
              icon={
                <ShieldAlert
                  size={18}
                  color={
                    activeIntrusionCount > 0
                      ? Colors.status.highRiskSoft
                      : Colors.brand.emeraldBright
                  }
                />
              }
              onPress={() => router.push('/(tabs)/incidents')}
            />
            <MetricCard
              label="Cameras Online"
              value={formatRatio(camerasOnline, camerasTotal)}
              subtitle={`${calculatePercentage(camerasOnline, camerasTotal)}% Optical & Thermal PTZ`}
              badgeText="87.5%"
              accent="emerald"
              icon={<Camera size={18} color={Colors.brand.emeraldBright} />}
              onPress={() => router.push('/(tabs)/cameras')}
            />
          </View>

          <View style={styles.metricsRow}>
            <MetricCard
              label="Sensors Online"
              value={formatRatio(sensorsOnline, sensorsTotal)}
              subtitle="Geophones + Bio-Acoustic"
              badgeText="95.8%"
              accent="cyan"
              icon={<Radio size={18} color={Colors.status.info} />}
              onPress={() => router.push('/(tabs)/monitor')}
            />
            <MetricCard
              label="Animals Monitored"
              value={animalsMonitored}
              subtitle="329 Livestock - 13 Wildlife"
              badgeText="ACTIVE"
              accent="amber"
              icon={<Footprints size={18} color={Colors.status.warningSoft} />}
              onPress={() => router.push('/(tabs)/monitor')}
            />
          </View>
        </View>

        <SectionHeader
          title="Recent Incidents"
          subtitle="Seismic & bio-acoustic detections requiring operator review"
          actionLabel="View All"
          onPressAction={() => router.push('/(tabs)/incidents')}
        />

        {recentIncidents.length === 0 ? (
          <EmptyState
            title="Zero Active Intrusions"
            description="All Green Valley Farm perimeter zones are quiet and within baseline seismic thresholds."
          />
        ) : (
          recentIncidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              onAcknowledge={handleAcknowledge}
              onResolve={handleResolve}
              onPress={() => router.push('/(tabs)/incidents')}
            />
          ))
        )}

        <SectionHeader
          title="Monitoring Summary"
          subtitle="Sector-by-sector seismic noise floor, node uptime & risk posture"
          actionLabel="Open Monitor"
          onPressAction={() => router.push('/(tabs)/monitor')}
          style={{ marginTop: Spacing.md }}
        />

        <View style={styles.summaryContainer}>
          {zones.map((zone) => (
            <Pressable
              key={zone.id}
              onPress={() => router.push('/(tabs)/monitor')}
              style={({ pressed }) => [
                styles.zoneCard,
                pressed && { opacity: 0.9 },
              ]}
            >
              <View style={styles.zoneHeaderRow}>
                <View style={styles.zoneTitleBlock}>
                  <View style={styles.zoneCodeRow}>
                    <Text style={styles.zoneName}>{zone.zoneName}</Text>
                    <View style={styles.zoneCodeBadge}>
                      <Text style={styles.zoneCodeText}>{zone.sectorCode}</Text>
                    </View>
                  </View>
                  <Text style={styles.zoneMeta}>
                    {zone.hectares} ha - Swept {formatRelativeTime(zone.lastSweepIso)}
                  </Text>
                </View>
                <RiskBadge level={zone.riskLevel} size="sm" />
              </View>

              <View style={styles.zoneMetricsStrip}>
                <View style={styles.zoneMetricPill}>
                  <Text style={styles.zoneMetricLabel}>Sensors</Text>
                  <Text style={styles.zoneMetricValue}>
                    {zone.sensorsOnline}/{zone.sensorsTotal}
                  </Text>
                </View>
                <View style={styles.zoneMetricPill}>
                  <Text style={styles.zoneMetricLabel}>Cameras</Text>
                  <Text style={styles.zoneMetricValue}>
                    {zone.camerasOnline}/{zone.camerasTotal}
                  </Text>
                </View>
                <View style={styles.zoneMetricPill}>
                  <Text style={styles.zoneMetricLabel}>Seismic Peak</Text>
                  <Text
                    style={[
                      styles.zoneMetricValue,
                      zone.seismicFloorMmS > 3.0 && {
                        color: Colors.status.highRiskSoft,
                      },
                    ]}
                  >
                    {zone.seismicFloorMmS.toFixed(2)} mm/s
                  </Text>
                </View>
                <View style={styles.zoneMetricPill}>
                  <Text style={styles.zoneMetricLabel}>Acoustic</Text>
                  <Text style={styles.zoneMetricValue}>{zone.acousticFloorDb} dB</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        <SectionHeader
          title="Recent Activity"
          subtitle="Automated AI classifications, camera locks & mesh heartbeats"
          style={{ marginTop: Spacing.md }}
        />

        <View style={styles.activityCard}>
          {recentActivities.map((event, idx) => {
            const isLast = idx === recentActivities.length - 1;
            const dotColor =
              event.severity === 'danger'
                ? Colors.status.highRisk
                : event.severity === 'warning'
                ? Colors.status.warning
                : event.severity === 'success'
                ? Colors.status.optimal
                : Colors.status.info;

            return (
              <View key={event.id} style={styles.activityRow}>
                <View style={styles.timelineColumn}>
                  <View style={[styles.timelineDot, { backgroundColor: dotColor }]} />
                  {!isLast ? <View style={styles.timelineLine} /> : null}
                </View>

                <View
                  style={[
                    styles.activityContent,
                    !isLast && styles.activityContentBorder,
                  ]}
                >
                  <View style={styles.activityHeaderRow}>
                    <Text style={styles.activityTitle} numberOfLines={1}>
                      {event.title}
                    </Text>
                    <Text style={styles.activityTime}>
                      {formatRelativeTime(event.timestampIso)}
                    </Text>
                  </View>
                  <Text style={styles.activityDesc}>{event.description}</Text>
                  <View style={styles.activityFooter}>
                    <Cpu size={11} color={Colors.brand.emeraldBright} />
                    <Text style={styles.activityNodeText}>
                      {event.nodeId} - {event.zoneName}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.footerSignature}>
          <Sparkles size={13} color={Colors.brand.emeraldMuted} />
          <Text style={styles.footerSignatureText}>
            VibraFauna Agricultural Intelligence - Green Valley Farm iOS Build
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  connectivityBanner: {
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
    gap: Spacing.xs,
  },
  bannerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  bannerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  bannerTitle: {
    fontSize: 11,
    fontWeight: Typography.weight.heavy,
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  switchModeBtn: {
    backgroundColor: Colors.background.secondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border.strong,
  },
  switchModeBtnText: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
  },
  bannerDescription: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    lineHeight: 17,
  },
  bannerMetaFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 8,
  },
  heartbeatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  heartbeatText: {
    fontSize: 11,
    color: Colors.text.secondary,
    fontWeight: Typography.weight.medium,
  },
  heroCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.card,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  heroCenterGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  heroPrimaryStat: {
    flex: 1,
  },
  heroStatEyebrow: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
    letterSpacing: 0.8,
  },
  heroCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 2,
  },
  heroBigNumber: {
    fontSize: 42,
    fontWeight: Typography.weight.heavy,
    color: Colors.text.primary,
    letterSpacing: -1,
  },
  heroTrendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(7, 13, 25, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  heroTrendText: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
  },
  heroStatSub: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  riskIndexBox: {
    backgroundColor: 'rgba(7, 13, 25, 0.65)',
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
    alignItems: 'center',
    minWidth: 104,
  },
  riskIndexLabel: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.text.secondary,
    letterSpacing: 0.6,
  },
  riskIndexValue: {
    fontSize: 26,
    fontWeight: Typography.weight.heavy,
    marginVertical: 2,
  },
  riskIndexMax: {
    fontSize: 13,
    fontWeight: Typography.weight.medium,
    color: Colors.text.muted,
  },
  riskIndexCaption: {
    fontSize: 10,
    color: Colors.brand.emeraldBright,
    fontWeight: Typography.weight.semibold,
  },
  heroActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroActionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.brand.emeraldMuted,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
  },
  heroActionPrimaryText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.text.inverse,
  },
  heroActionSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: Colors.background.card,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border.strong,
  },
  heroActionSecondaryText: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semibold,
    color: Colors.text.primary,
  },
  metricsGrid: {
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  summaryContainer: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  zoneCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    gap: Spacing.sm,
  },
  zoneHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  zoneTitleBlock: {
    flex: 1,
  },
  zoneCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  zoneName: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
  },
  zoneCodeBadge: {
    backgroundColor: Colors.brand.forest,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
  },
  zoneCodeText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
  zoneMeta: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  zoneMetricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.background.secondary,
    borderRadius: Radii.md,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  zoneMetricPill: {
    alignItems: 'center',
    flex: 1,
  },
  zoneMetricLabel: {
    fontSize: 10,
    color: Colors.text.muted,
  },
  zoneMetricValue: {
    fontSize: 12,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    marginTop: 2,
  },
  activityCard: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  activityRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  timelineColumn: {
    alignItems: 'center',
    width: 16,
    paddingTop: 4,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.border.default,
    marginVertical: 4,
  },
  activityContent: {
    flex: 1,
    paddingBottom: Spacing.md,
  },
  activityContentBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.subtle,
    marginBottom: Spacing.sm,
  },
  activityHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  activityTitle: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    flex: 1,
  },
  activityTime: {
    fontSize: 11,
    color: Colors.text.muted,
  },
  activityDesc: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginTop: 3,
    lineHeight: 17,
  },
  activityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  activityNodeText: {
    fontSize: 11,
    fontWeight: Typography.weight.semibold,
    color: Colors.brand.emeraldBright,
  },
  footerSignature: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.xl,
  },
  footerSignatureText: {
    fontSize: 11,
    color: Colors.text.muted,
    fontWeight: Typography.weight.medium,
  },
});