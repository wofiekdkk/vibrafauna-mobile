import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { CameraOff, Cpu, Radio, RefreshCw, ShieldAlert } from 'lucide-react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { FarmCamera } from '@/types';
import { formatClockTime } from '@/utils/formatters';

export interface CameraPlayerSurfaceProps {
  camera: FarmCamera;
  compact?: boolean;
  onRequestRefresh?: () => void;
  onPressSurface?: () => void;
}

/**
 * Reusable WebRTC-ready camera player surface.
 * Displays DEMO CAMERA — NOT CONNECTED in standalone mode.
 * Does not use fake video or stock CCTV footage.
 */
export const CameraPlayerSurface: React.FC<CameraPlayerSurfaceProps> = ({
  camera,
  compact = false,
  onRequestRefresh,
  onPressSurface,
}) => {
  const isAlert = camera.status === 'alert_locked';

  const body = (
    <View
      style={[
        styles.surface,
        compact ? styles.surfaceCompact : styles.surfaceFull,
        isAlert && styles.surfaceAlert,
      ]}
    >
      {/* Technical Reticle SVG Grid */}
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 320 180"
        style={StyleSheet.absoluteFill}
      >
        <Rect x="0" y="0" width="320" height="180" fill="#060B14" />

        <Line x1="0" y1="60" x2="320" y2="60" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
        <Line x1="0" y1="120" x2="320" y2="120" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
        <Line x1="106" y1="0" x2="106" y2="180" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
        <Line x1="213" y1="0" x2="213" y2="180" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />

        <Circle
          cx="160"
          cy="90"
          r="32"
          stroke={isAlert ? 'rgba(239,68,68,0.22)' : 'rgba(16,185,129,0.18)'}
          strokeWidth="1"
          strokeDasharray="4 4"
          fill="none"
        />
      </Svg>

      {/* Top Telemetry Overlay */}
      <View style={styles.topOverlay}>
        <View style={styles.camIdBadge}>
          <Radio
            size={11}
            color={isAlert ? Colors.status.highRiskSoft : Colors.brand.emeraldBright}
          />
          <Text style={styles.camIdText}>
            {camera.id} • {camera.sectorCode}
          </Text>
        </View>

        <View style={styles.sensorBadge}>
          <Cpu size={11} color={Colors.status.info} />
          <Text style={styles.sensorBadgeText}>{camera.associatedSensorId}</Text>
        </View>
      </View>

      {/* Demo Camera Notice */}
      <View style={styles.centerBlock}>
        <View
          style={[
            styles.iconCircle,
            isAlert && {
              borderColor: Colors.status.highRiskBorder,
              backgroundColor: Colors.status.highRiskBg,
            },
          ]}
        >
          {isAlert ? (
            <ShieldAlert size={compact ? 18 : 24} color={Colors.status.highRiskSoft} />
          ) : (
            <CameraOff size={compact ? 18 : 24} color={Colors.status.warningSoft} />
          )}
        </View>

        <Text style={[styles.demoStatusTitle, compact && styles.demoStatusTitleCompact]}>
          DEMO CAMERA — NOT CONNECTED
        </Text>

        {!compact ? (
          <Text style={styles.demoStatusSub}>
            WebRTC WHEP Player Interface Ready • Awaiting Live Simulator / RTSP Bridge
          </Text>
        ) : null}
      </View>

      {/* Bottom HUD Bar */}
      <View style={styles.bottomOverlay}>
        <Text style={styles.hudText}>
          HDG {camera.headingDeg}° • FOV {camera.fovDeg}° • {formatClockTime(camera.lastUpdateIso)}
        </Text>

        {!compact && onRequestRefresh ? (
          <Pressable
            onPress={onRequestRefresh}
            style={({ pressed }) => [styles.handshakeBtn, pressed && { opacity: 0.75 }]}
          >
            <RefreshCw size={11} color={Colors.brand.emeraldBright} />
            <Text style={styles.handshakeBtnText}>Test WebRTC Handshake</Text>
          </Pressable>
        ) : (
          <Text style={styles.hudProto}>STANDBY</Text>
        )}
      </View>
    </View>
  );

  if (onPressSurface) {
    return (
      <Pressable
        onPress={onPressSurface}
        style={({ pressed }) => [pressed && { opacity: 0.9 }]}
      >
        {body}
      </Pressable>
    );
  }

  return body;
};

const styles = StyleSheet.create({
  surface: {
    borderRadius: Radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.default,
    backgroundColor: '#060B14',
    justifyContent: 'space-between',
    padding: Spacing.sm,
  },
  surfaceCompact: {
    height: 128,
  },
  surfaceFull: {
    height: 215,
  },
  surfaceAlert: {
    borderColor: Colors.status.highRiskBorder,
  },
  topOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  camIdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(11, 19, 36, 0.86)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  camIdText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    fontFamily: Typography.fontFamily.mono,
  },
  sensorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(11, 19, 36, 0.86)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Colors.status.infoBorder,
  },
  sensorBadgeText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.status.info,
  },
  centerBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
    gap: 4,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.status.demoBg,
    borderWidth: 1,
    borderColor: Colors.status.demoBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  demoStatusTitle: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.heavy,
    color: Colors.status.demoText,
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  demoStatusTitleCompact: {
    fontSize: 10,
  },
  demoStatusSub: {
    fontSize: 11,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  bottomOverlay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hudText: {
    fontSize: 10,
    color: Colors.text.muted,
    fontFamily: Typography.fontFamily.mono,
  },
  hudProto: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    color: Colors.status.warningSoft,
  },
  handshakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.brand.forest,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
  },
  handshakeBtnText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
});