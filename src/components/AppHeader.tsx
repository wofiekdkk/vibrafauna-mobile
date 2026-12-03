import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Bell, FlaskConical, Radio, ShieldCheck, WifiOff } from 'lucide-react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { ConnectionStatus } from '@/types';

export interface AppHeaderProps {
  farmName: string;
  subtitle?: string;
  demoMode: boolean;
  connectionStatus: ConnectionStatus;
  unreadCount?: number;
  onPressNotifications?: () => void;
  onPressDemoBadge?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  farmName,
  subtitle = 'Bio-Acoustic & Seismic Intelligence',
  demoMode,
  connectionStatus,
  unreadCount = 0,
  onPressNotifications,
  onPressDemoBadge,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <View style={styles.logoWrapper}>
            <Svg width={40} height={40} viewBox="0 0 44 44" fill="none">
              <Rect
                x="1"
                y="1"
                width="42"
                height="42"
                rx="12"
                fill={Colors.brand.forest}
                stroke={Colors.brand.emeraldMuted}
                strokeWidth="1.5"
              />
              <Circle
                cx="22"
                cy="22"
                r="14"
                stroke={Colors.brand.emeraldBright}
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              <Circle
                cx="22"
                cy="22"
                r="8.5"
                stroke={Colors.brand.emeraldMuted}
                strokeWidth="1.6"
              />
              <Path
                d="M12 22H16L18.5 16L22 28L25.5 18L28 22H32"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <View style={styles.titleBlock}>
            <View style={styles.identityLine}>
              <Text style={styles.brandTitle}>VIBRAFAUNA</Text>
              <View style={styles.proTag}>
                <Text style={styles.proTagText}>OS 4.2</Text>
              </View>
            </View>
            <Text style={styles.farmName} numberOfLines={1}>
              {farmName}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onPressNotifications}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.iconButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <Bell size={20} color={Colors.text.primary} strokeWidth={2.1} />
          {unreadCount > 0 ? (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <View style={styles.statusStrip}>
        <Pressable
          onPress={onPressDemoBadge}
          style={({ pressed }) => [
            styles.modeBadge,
            demoMode ? styles.modeBadgeDemo : styles.modeBadgeLive,
            pressed && { opacity: 0.8 },
          ]}
        >
          <FlaskConical
            size={13}
            color={demoMode ? Colors.status.demoText : Colors.status.optimalSoft}
            strokeWidth={2.3}
          />
          <Text
            style={[
              styles.modeBadgeText,
              { color: demoMode ? Colors.status.demoText : Colors.status.optimalSoft },
            ]}
          >
            {demoMode ? 'DEMO MODE ACTIVE' : 'LIVE HARDWARE MODE'}
          </Text>
        </Pressable>

        <View style={styles.connectionPill}>
          {connectionStatus === 'connected' ? (
            <>
              <ShieldCheck size={13} color={Colors.status.optimalSoft} />
              <Text style={[styles.connectionText, { color: Colors.status.optimalSoft }]}>
                Backend: Live Stream
              </Text>
            </>
          ) : connectionStatus === 'demo' ? (
            <>
              <Radio size={13} color={Colors.text.secondary} />
              <Text style={styles.connectionText}>Backend: Simulated Local Feed</Text>
            </>
          ) : (
            <>
              <WifiOff size={13} color={Colors.status.highRiskSoft} />
              <Text style={[styles.connectionText, { color: Colors.status.highRiskSoft }]}>
                Backend: Disconnected
              </Text>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.subtle,
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  logoWrapper: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
  },
  identityLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandTitle: {
    fontSize: 11,
    fontWeight: Typography.weight.heavy,
    color: Colors.brand.emeraldBright,
    letterSpacing: 1.4,
  },
  proTag: {
    backgroundColor: Colors.brand.forest,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Radii.xs,
    borderWidth: 1,
    borderColor: Colors.border.emerald,
  },
  proTagText: {
    fontSize: 9,
    fontWeight: Typography.weight.bold,
    color: Colors.brand.emeraldBright,
  },
  farmName: {
    fontSize: Typography.size.xl,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    marginTop: 1,
  },
  subtitle: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginTop: 1,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: Radii.md,
    backgroundColor: Colors.background.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    backgroundColor: Colors.background.cardElevated,
    transform: [{ scale: 0.96 }],
  },
  notificationBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: Colors.status.highRisk,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: Colors.background.primary,
  },
  notificationBadgeText: {
    fontSize: 9,
    fontWeight: Typography.weight.heavy,
    color: Colors.text.primary,
  },
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  modeBadgeDemo: {
    backgroundColor: Colors.status.demoBg,
    borderColor: Colors.status.demoBorder,
  },
  modeBadgeLive: {
    backgroundColor: Colors.status.optimalBg,
    borderColor: Colors.status.optimalBorder,
  },
  modeBadgeText: {
    fontSize: 10,
    fontWeight: Typography.weight.heavy,
    letterSpacing: 0.5,
  },
  connectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.background.card,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border.subtle,
  },
  connectionText: {
    fontSize: 11,
    fontWeight: Typography.weight.medium,
    color: Colors.text.secondary,
  },
});