import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS, RADII, SPACING } from './theme';

export type SolSize = 'sm' | 'md' | 'lg';
export type SolVariant = 'default' | 'space' | 'anatomy' | 'chemistry';

export interface SolMascotProps {
  size?: SolSize;
  variant?: SolVariant;
  markOnly?: boolean;
}

const SOL_DEFAULT = require('../assets/sol_default.png');
const SOL_ANATOMY = require('../assets/sol_anatomy.png');
const SOL_MARK = require('../assets/sol_mark.png');

const SIZE_MAP: Record<SolSize, number> = {
  sm: 44,
  md: 76,
  lg: 102,
};

export function SolMascot({ size = 'md', variant = 'default', markOnly = false }: SolMascotProps) {
  const px = markOnly ? (size === 'sm' ? 32 : SIZE_MAP[size]) : SIZE_MAP[size];
  const source = markOnly ? SOL_MARK : variant === 'anatomy' ? SOL_ANATOMY : SOL_DEFAULT;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="Sol the mechanical orrery mascot"
      style={[
        styles.root,
        {
          width: px,
          height: px,
        },
      ]}
    >
      <Image source={source} style={{ width: px, height: px }} resizeMode="contain" />
    </View>
  );
}

export interface SolBannerProps {
  message: string;
  variant?: SolVariant;
  size?: SolSize;
  actionLabel?: string;
  onActionPress?: () => void;
  compact?: boolean;
}

export function SolBanner({
  message,
  variant = 'default',
  size = 'md',
  actionLabel,
  onActionPress,
  compact = false,
}: SolBannerProps) {
  return (
    <View style={[styles.banner, compact && styles.bannerCompact]}>
      <SolMascot size={compact ? 'sm' : size} variant={variant} />
      <View style={styles.bannerContent}>
        <View style={styles.bubble}>
          <Text style={styles.solLabel}>Sol</Text>
          <Text style={[styles.message, compact && styles.messageCompact]}>{message}</Text>
        </View>
        {actionLabel && onActionPress ? (
          <TouchableOpacity style={styles.ctaButton} onPress={onActionPress} activeOpacity={0.85}>
            <Text style={styles.ctaText}>{actionLabel}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgGlass,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  bannerCompact: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
    gap: SPACING.md,
  },
  bannerContent: {
    flex: 1,
    gap: SPACING.sm,
  },
  bubble: {
    gap: 2,
  },
  solLabel: {
    color: COLORS.gold,
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  message: {
    color: COLORS.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  messageCompact: {
    fontSize: 13,
    lineHeight: 18,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.gold,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
  },
  ctaText: {
    color: COLORS.textInverse,
    fontWeight: '800',
    fontSize: 13,
  },
});
