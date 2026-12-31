import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { COLORS, RADII, SPACING } from './theme';

export interface SurfaceCardProps {
  children: React.ReactNode;
  accentColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function SurfaceCard({ children, accentColor, style }: SurfaceCardProps) {
  return (
    <View
      style={[
        styles.card,
        accentColor ? { borderColor: accentColor } : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xl,
    elevation: 4,
  },
});
