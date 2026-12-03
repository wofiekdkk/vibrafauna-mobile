import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { ConnectionStatus, FarmOperationalStatus } from '@/types';

export interface StatusIndicatorProps {
  variant: 'connection' | 'farm' | 'custom';
  connectionStatus?: ConnectionStatus;
  farmStatus?: FarmOperationalStatus;
  customLabel?: string;
  customTone?: 'emerald' | 'amber' | 'red' | 'slate';
  sublabel?: string;
  compact?: boolean;
  style?: ViewStyle;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  variant,
  connectionStatus = 'demo',
  farmStatus = 'armed_optimal',
  customLabel,
  customTone = 'emerald',
  sublabel,
  compact = false,
  style,
}) => {
  const config = resolveStatusConfig(
    variant,
    connectionStatus,
    farmStatus,
    customLabel,
    customTone
  );

  return (
    <View
      style={[
        styles.wrapper,
        compact && styles.wrapperCompact,
        { backgroundColor: config.bgColor, borderColor: config.borderColor },
        style,
      ]}
    >
      <View style={styles.dotContainer}>
        <View style={[styles.dotOuter, { backgroundColor: config.dotGlow }]} />
        <View style={[styles.dotInner, { backgroundColor: config.dotColor }]} />
      </View>
      <View style={styles.textBlock}>
        <Text style={[styles.label, { color: config.textColor }]} numberOfLines={1}>
          {config.label}
        </Text>
        {sublabel ? (
          <Text style={styles.sublabel} numberOfLines={1}>
            {sublabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

function resolveStatusConfig(
  variant: 'connection' | 'farm' | 'custom',
  connectionStatus: ConnectionStatus,
  farmStatus: FarmOperationalStatus,
  customLabel?: string,
  customTone?: 'emerald' | 'amber' | 'red' | 'slate'
) {
  if (variant === 'connection') {
    switch (connectionStatus) {
      case 'connected':
        return {
          label: 'LIVE BACKEND CONNECTED',
          dotColor: Colors.status.optimal,
          dotGlow: 'rgba(16, 185, 129, 0.35)',
          textColor: Colors.status.optimalSoft,
          bgColor: Colors.status.optimalBg,
          borderColor: Colors.status.optimalBorder,
        };
      case 'demo':
        return {
          label: 'DEMO TELEMETRY (NO LIVE BACKEND)',
          dotColor: Colors.status.warning,
          dotGlow: 'rgba(245, 158, 11, 0.35)',
          textColor: Colors.status.demoText,
          bgColor: Colors.status.demoBg,
          borderColor: Colors.status.demoBorder,
        };
      case 'connecting':
        return {
          label: 'HANDSHAKING GATEWAY...',
          dotColor: Colors.status.info,
          dotGlow: 'rgba(56, 189, 248, 0.35)',
          textColor: Colors.status.info,
          bgColor: Colors.status.infoBg,
          borderColor: Colors.status.infoBorder,
        };
      case 'disconnected':
      case 'error':
      default:
        return {
          label: 'BACKEND OFFLINE (UNREACHABLE)',
          dotColor: Colors.status.highRisk,
          dotGlow: 'rgba(239, 68, 68, 0.35)',
          textColor: Colors.status.highRiskSoft,
          bgColor: Colors.status.highRiskBg,
          borderColor: Colors.status.highRiskBorder,
        };
    }
  }

  if (variant === 'farm') {
    switch (farmStatus) {
      case 'active_intrusion':
        return {
          label: 'INTRUSION ALERT - PERIMETER ACTIVE',
          dotColor: Colors.status.highRisk,
          dotGlow: 'rgba(239, 68, 68, 0.35)',
          textColor: Colors.status.highRiskSoft,
          bgColor: Colors.status.highRiskBg,
          borderColor: Colors.status.highRiskBorder,
        };
      case 'elevated_watch':
        return {
          label: 'ELEVATED WATCH - TRIAGE IN PROGRESS',
          dotColor: Colors.status.warning,
          dotGlow: 'rgba(245, 158, 11, 0.35)',
          textColor: Colors.status.warningSoft,
          bgColor: Colors.status.warningBg,
          borderColor: Colors.status.warningBorder,
        };
      case 'maintenance':
        return {
          label: 'ARRAY CALIBRATION MODE',
          dotColor: Colors.status.info,
          dotGlow: 'rgba(56, 189, 248, 0.35)',
          textColor: Colors.status.info,
          bgColor: Colors.status.infoBg,
          borderColor: Colors.status.infoBorder,
        };
      case 'armed_optimal':
      default:
        return {
          label: 'PERIMETER SHIELD ARMED & OPTIMAL',
          dotColor: Colors.status.optimal,
          dotGlow: 'rgba(16, 185, 129, 0.35)',
          textColor: Colors.status.optimalSoft,
          bgColor: Colors.status.optimalBg,
          borderColor: Colors.status.optimalBorder,
        };
    }
  }

  if (customTone === 'red') {
    return {
      label: customLabel ?? 'ALERT',
      dotColor: Colors.status.highRisk,
      dotGlow: 'rgba(239, 68, 68, 0.35)',
      textColor: Colors.status.highRiskSoft,
      bgColor: Colors.status.highRiskBg,
      borderColor: Colors.status.highRiskBorder,
    };
  }
  if (customTone === 'amber') {
    return {
      label: customLabel ?? 'WARNING',
      dotColor: Colors.status.warning,
      dotGlow: 'rgba(245, 158, 11, 0.35)',
      textColor: Colors.status.warningSoft,
      bgColor: Colors.status.warningBg,
      borderColor: Colors.status.warningBorder,
    };
  }
  return {
    label: customLabel ?? 'ONLINE',
    dotColor: Colors.status.optimal,
    dotGlow: 'rgba(16, 185, 129, 0.35)',
    textColor: Colors.status.optimalSoft,
    bgColor: Colors.status.optimalBg,
    borderColor: Colors.status.optimalBorder,
  };
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    gap: Spacing.xs,
    alignSelf: 'flex-start',
  },
  wrapperCompact: {
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  dotContainer: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOuter: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dotInner: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  textBlock: {
    flexShrink: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.45,
  },
  sublabel: {
    fontSize: 10,
    color: Colors.text.secondary,
    marginTop: 1,
  },
});