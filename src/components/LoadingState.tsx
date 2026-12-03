import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants';

export interface LoadingStateProps {
  message?: string;
  submessage?: string;
  style?: ViewStyle;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Synchronizing Bio-Radar Array...',
  submessage = 'Calibrating seismic geophones & acoustic nodes across Green Valley Farm',
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size="large" color={Colors.brand.emeraldBright} />
      <Text style={styles.message}>{message}</Text>
      <Text style={styles.submessage}>{submessage}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.card,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border.default,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  message: {
    fontSize: Typography.size.md,
    fontWeight: Typography.weight.bold,
    color: Colors.text.primary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  submessage: {
    fontSize: Typography.size.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});