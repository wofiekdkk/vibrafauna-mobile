import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants';

export type MetricAccent = 'emerald' | 'amber' | 'red' | 'cyan' | 'neutral';

export interface MetricCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  badgeText?: string;
  accent?: MetricAccent;
  icon?: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtitle,
  badgeText,
  accent = 'emerald',
  icon,
  onPress,
  style,
}) => {
  const palette = getAccentColors(accent);

  const content = (
    <View
      style={[
        styles.card,
        { borderColor: palette.borderColor, backgroundColor: Colors.background.card },
        style,
      ]}
    >
      <View style={[styles.topAccentBar, { backgroundColor: palette.accentColor }]} />
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: palette.iconBg }]}>{icon}</View>
        {badgeText ? (
          <View
            style={[
              styles.badge,
              { backgroundColor: palette.badgeBg, borderColor: palette.badgeBorder },
            ]}
          >
            <Text style={[styles.badgeText, { color: palette.accentColor }]}>
              {badgeText}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.pressable, pressed && { opacity: 0.88 }]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
};

function getAccentColors(accent: MetricAccent) {
  switch (accent) {
    case 'red':
      return {
        accentColor: Colors.status.highRiskSoft,
        borderColor: Colors.status.highRiskBorder,
        iconBg: Colors.status.highRiskBg,
        badgeBg: Colors.status.highRiskBg,
        badgeBorder: Colors.status.highRiskBorder,
      };
    case 'amber':
      return {
        accentColor: Colors.status.warningSoft,
        borderColor: Colors.status.warningBorder,
        iconBg: Colors.status.warningBg,
        badgeBg: Colors.status.warningBg,
        badgeBorder: Colors.status.warningBorder,
      };
    case 'cyan':
      return {
        accentColor: Colors.status.info,
        borderColor: Colors.status.infoBorder,
        iconBg: Colors.status.infoBg,
        badgeBg: Colors.status.infoBg,
        badgeBorder: Colors.status.infoBorder,
      };
    case 'neutral':
      return {
        accentColor: Colors.text.secondary,
        borderColor: Colors.border.default,
        iconBg: Colors.background.subtle,
        badgeBg: Colors.background.subtle,
        badgeBorder: Colors.border.strong,
      };
    case 'emerald':
    default:
      return {
        accentColor: Colors.brand.emeraldBright,
        borderColor: Colors.border.emerald,
        iconBg: Colors.brand.emeraldGlow,
        badgeBg: Colors.status.optimalBg,
        badgeBorder: Colors.status.optimalBorder,
      };
  }
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  card: {
    flex: 1,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    overflow: 'hidden',
    ...Shadows.card,
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.4,
  },
  value: {
    fontSize: Typography.size.xxl,
    fontWeight: Typography.weight.heavy,
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  label: {
    fontSize: Typography.size.sm,
    fontWeight: Typography.weight.semibold,
    color: Colors.text.primary,
    marginTop: 2,
  },
  subtitle: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    marginTop: 3,
  },
});