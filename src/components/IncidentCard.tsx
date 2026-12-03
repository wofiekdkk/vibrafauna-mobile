import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Activity,
  Camera,
  CheckCircle,
  Clock,
  Compass,
  Eye,
  MapPin,
  Radio,
} from 'lucide-react-native';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants';
import { Incident } from '@/types';
import { formatWorldCoords } from '@/utils/coordinates';
import { formatRelativeTime } from '@/utils/formatters';
import { RiskBadge } from './RiskBadge';

export interface IncidentCardProps {
  incident: Incident;
  onAcknowledge?: (id: string) => void;
  onResolve?: (id: string) => void;
  onPress?: (incident: Incident) => void;
  compact?: boolean;
}

export const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  onAcknowledge,
  onResolve,
  onPress,
  compact = false,
}) => {
  const isHighPriority =
    incident.riskLevel === 'critical' || incident.riskLevel === 'high';

  return (
    <Pressable
      onPress={() => onPress?.(incident)}
      style={({ pressed }) => [
        styles.card,
        isHighPriority && styles.cardHighRisk,
        pressed && onPress && { opacity: 0.92 },
      ]}
    >
      {/* Top Row */}
      <View style={styles.topRow}>
        <View style={styles.badgeGroup}>
          <RiskBadge level={incident.riskLevel} size="sm" />

          <View style={styles.idPill}>
            <Text style={styles.idPillText}>{incident.id}</Text>
          </View>

          <View style={styles.sectorPill}>
            <MapPin size={11} color={Colors.brand.emeraldBright} />
            <Text style={styles.sectorText}>
              {incident.zoneName} ({incident.sectorCode})
            </Text>
          </View>
        </View>

        <View style={styles.timeRow}>
          <Clock size={12} color={Colors.text.secondary} />
          <Text style={styles.timeText}>
            {formatRelativeTime(incident.detectedAtIso)}
          </Text>
        </View>
      </View>

      {/* Animal Identity */}
      <Text style={styles.title} numberOfLines={2}>
        {incident.title}
      </Text>

      <Text style={styles.speciesLine}>
        Animal: <Text style={styles.animalHighlight}>{incident.species}</Text> • AI
        Confidence:{' '}
        <Text style={styles.confidenceHighlight}>{incident.confidencePercent}%</Text>
      </Text>

      {/* Telemetry */}
      <View style={styles.telemetryGrid}>
        <View style={styles.telemetryItem}>
          <Camera size={13} color={Colors.brand.emeraldBright} />
          <Text style={styles.telemetryLabel}>Cam</Text>
          <Text style={styles.telemetryValue}>
            {incident.cameraRefId ?? 'CAM-04'}
          </Text>
        </View>

        <View style={styles.telemetryDivider} />

        <View style={styles.telemetryItem}>
          <Radio size={13} color={Colors.status.info} />
          <Text style={styles.telemetryLabel}>Sensor</Text>
          <Text style={styles.telemetryValue}>{incident.sensorNodeId}</Text>
        </View>

        <View style={styles.telemetryDivider} />

        <View style={styles.telemetryItem}>
          <Activity size={13} color={Colors.status.warningSoft} />
          <Text style={styles.telemetryLabel}>Seismic</Text>
          <Text style={styles.telemetryValue}>
            {incident.seismicPeakMmPerSec.toFixed(2)} mm/s
          </Text>
        </View>
      </View>

      {!compact ? (
        <View style={styles.metaRow}>
          <View style={styles.vectorRow}>
            <Compass size={12} color={Colors.text.secondary} />
            <Text style={styles.vectorText} numberOfLines={1}>
              {incident.coordinates
                ? formatWorldCoords(incident.coordinates)
                : `Vector: ${incident.directionVector}`}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Footer Status & Actions */}
      <View style={styles.footerRow}>
        <View style={styles.statusTag}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  incident.status === 'active'
                    ? Colors.status.highRisk
                    : incident.status === 'investigating' || incident.status === 'reviewed'
                    ? Colors.status.warning
                    : Colors.status.optimal,
              },
            ]}
          />

          <Text style={styles.statusText}>
            {incident.status === 'active'
              ? 'ACTIVE INTRUSION'
              : incident.status === 'reviewed'
              ? 'REVIEWED'
              : incident.status === 'investigating'
              ? 'INVESTIGATING'
              : 'RESOLVED'}
          </Text>
        </View>

        <View style={styles.actionGroup}>
          {!incident.acknowledged && onAcknowledge ? (
            <Pressable
              onPress={() => onAcknowledge(incident.id)}
              style={({ pressed }) => [styles.ackButton, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.ackButtonText}>Mark Reviewed</Text>
            </Pressable>
          ) : null}

          {incident.status !== 'resolved' && onResolve ? (
            <Pressable
              onPress={() => onResolve(incident.id)}
              style={({ pressed }) => [
                styles.resolveButton,
                pressed && { opacity: 0.8 },
              ]}
            >
              <CheckCircle size={13} color={Colors.brand.emeraldBright} />
              <Text style={styles.resolveButtonText}>Resolve</Text>
            </Pressable>
          ) : null}

          {onPress ? (
            <Pressable
              onPress={() => onPress(incident)}
              style={({ pressed }) => [styles.detailButton, pressed && { opacity: 0.8 }]}
            >
              <Eye size={13} color={Colors.text.primary} />
              <Text style={styles.detailButtonText}>Details</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    marginBottom: Spacing.sm,
    gap: Spacing.xs,
    ...Shadows.card,
  },
  cardHighRisk: {
    borderColor: Colors.status.highRiskBorder,
    backgroundColor: '#171D2E',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  idPill: {
    backgroundColor: Colors.background.subtle,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radii.xs,
  },
  idPillText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    fontFamily: Typography.fontFamily.mono,
  },
  sectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.background.secondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  sectorText: {
    fontSize: 11,
    fontWeight: Typography.weight.semibold,
    color: Colors.text.secondary,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    color: Colors.text.secondary,
    fontWeight: Typography.weight.medium,
  },
  title: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    marginTop: 2,
  },
  speciesLine: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
  },
  animalHighlight: {
    color: Colors.text.primary,
    fontWeight: Typography.weight.semibold,
  },
  confidenceHighlight: {
    color: Colors.brand.emeraldBright,
    fontWeight: Typography.weight.bold,
  },
  telemetryGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.background.secondary,
    borderRadius: Radii.md,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    marginTop: 4,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  telemetryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  telemetryDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border.default,
  },
  telemetryLabel: {
    fontSize: 10,
    color: Colors.text.muted,
  },
  telemetryValue: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  vectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },
  vectorText: {
    fontSize: 11,
    color: Colors.text.secondary,
    fontFamily: Typography.fontFamily.mono,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border.subtle,
    flexWrap: 'wrap',
    gap: 6,
  },
  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.text.secondary,
    letterSpacing: 0.5,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ackButton: {
    backgroundColor: Colors.status.warningBg,
    borderColor: Colors.status.warningBorder,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radii.sm,
  },
  ackButtonText: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.status.warningSoft,
  },
  resolveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.status.optimalBg,
    borderColor: Colors.status.optimalBorder,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radii.sm,
  },
  resolveButtonText: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
  detailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.background.subtle,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radii.sm,
  },
  detailButtonText: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
  },
});