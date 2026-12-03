import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants';
import { RiskLevel } from '@/types';
import { formatRiskLabel } from '@/utils/formatters';

export interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  style?: ViewStyle;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  level,
  size = 'md',
  showIcon = true,
  style,
}) => {
  const palette = getRiskPalette(level);
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;

  const renderIcon = () => {
    if (!showIcon) return null;
    if (level === 'critical' || level === 'high') {
      return <AlertOctagon size={iconSize} color={palette.text} strokeWidth={2.4} />;
    }
    if (level === 'elevated' || level === 'moderate') {
      return <AlertTriangle size={iconSize} color={palette.text} strokeWidth={2.3} />;
    }
    return <CheckCircle2 size={iconSize} color={palette.text} strokeWidth={2.3} />;
  };

  return (
    <View
      style={[
        styles.container,
        size === 'sm' && styles.containerSm,
        size === 'lg' && styles.containerLg,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      {renderIcon()}
      <Text
        style={[
          styles.label,
          size === 'sm' && styles.labelSm,
          size === 'lg' && styles.labelLg,
          { color: palette.text },
        ]}
      >
        {formatRiskLabel(level)}
      </Text>
    </View>
  );
};

function getRiskPalette(level: RiskLevel) {
  switch (level) {
    case 'critical':
    case 'high':
      return {
        bg: Colors.status.highRiskBg,
        border: Colors.status.highRiskBorder,
        text: Colors.status.highRiskSoft,
      };
    case 'elevated':
    case 'moderate':
      return {
        bg: Colors.status.warningBg,
        border: Colors.status.warningBorder,
        text: Colors.status.warningSoft,
      };
    case 'low':
    default:
      return {
        bg: Colors.status.optimalBg,
        border: Colors.status.optimalBorder,
        text: Colors.status.optimalSoft,
      };
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  containerSm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
  },
  containerLg: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    gap: 6,
  },
  label: {
    fontSize: Typography.size.xs,
    fontWeight: Typography.weight.bold,
    letterSpacing: 0.6,
  },
  labelSm: {
    fontSize: 10,
  },
  labelLg: {
    fontSize: Typography.size.sm,
  },
});