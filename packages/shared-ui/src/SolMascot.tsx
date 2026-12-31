import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, RADII, SPACING } from './theme';

export type SolSize = 'sm' | 'md' | 'lg';
export type SolVariant = 'default' | 'space' | 'anatomy' | 'chemistry';

export interface SolMascotProps {
  size?: SolSize;
  variant?: SolVariant;
}

const SIZE_MAP: Record<SolSize, number> = {
  sm: 44,
  md: 72,
  lg: 92,
};

export function SolMascot({ size = 'md', variant = 'default' }: SolMascotProps) {
  const px = SIZE_MAP[size];
  const corePx = Math.round(px * 0.72);
  const eyePx = Math.max(4, Math.round(corePx * 0.13));
  const cheekPx = Math.max(4, Math.round(corePx * 0.12));
  const beadPx = Math.max(5, Math.round(px * 0.11));

  const ringColor =
    variant === 'anatomy'
      ? COLORS.anatomyTeal
      : variant === 'chemistry'
        ? COLORS.chemistry
        : COLORS.goldLight;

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
      {/* Outer mechanical brass orrery ring */}
      <View
        style={[
          styles.outerRing,
          {
            width: px,
            height: px,
            borderRadius: px / 2,
            borderColor: ringColor,
          },
        ]}
      />

      {/* Orbiting planet beads */}
      <View
        style={[
          styles.orbitBead,
          {
            width: beadPx,
            height: beadPx,
            borderRadius: beadPx / 2,
            backgroundColor: COLORS.astronomy,
            top: 1,
            right: Math.round(px * 0.14),
          },
        ]}
      />
      <View
        style={[
          styles.orbitBead,
          {
            width: Math.max(4, beadPx - 2),
            height: Math.max(4, beadPx - 2),
            borderRadius: beadPx / 2,
            backgroundColor: COLORS.anatomy,
            bottom: Math.round(px * 0.08),
            left: Math.round(px * 0.08),
          },
        ]}
      />

      {/* Glowing golden sun core */}
      <View
        style={[
          styles.core,
          {
            width: corePx,
            height: corePx,
            borderRadius: corePx / 2,
          },
        ]}
      >
        {/* Optional lab goggles for Human Anatomy */}
        {variant === 'anatomy' ? (
          <View style={styles.gogglesRow}>
            <View
              style={[
                styles.goggleLens,
                {
                  width: Math.round(corePx * 0.3),
                  height: Math.round(corePx * 0.24),
                  borderRadius: Math.round(corePx * 0.12),
                },
              ]}
            >
              <View style={[styles.eye, { width: eyePx, height: eyePx, borderRadius: eyePx / 2 }]} />
            </View>
            <View style={styles.goggleBridge} />
            <View
              style={[
                styles.goggleLens,
                {
                  width: Math.round(corePx * 0.3),
                  height: Math.round(corePx * 0.24),
                  borderRadius: Math.round(corePx * 0.12),
                },
              ]}
            >
              <View style={[styles.eye, { width: eyePx, height: eyePx, borderRadius: eyePx / 2 }]} />
            </View>
          </View>
        ) : (
          <View style={[styles.eyesRow, { gap: Math.round(corePx * 0.22) }]}>
            <View style={[styles.eye, { width: eyePx, height: eyePx, borderRadius: eyePx / 2 }]} />
            <View style={[styles.eye, { width: eyePx, height: eyePx, borderRadius: eyePx / 2 }]} />
          </View>
        )}

        {/* Cheeks + happy smile */}
        <View style={styles.mouthRow}>
          <View
            style={[
              styles.cheek,
              { width: cheekPx, height: Math.max(3, Math.round(cheekPx * 0.6)), borderRadius: cheekPx },
            ]}
          />
          <View
            style={[
              styles.smile,
              {
                width: Math.round(corePx * 0.24),
                height: Math.round(corePx * 0.12),
                borderBottomLeftRadius: corePx,
                borderBottomRightRadius: corePx,
              },
            ]}
          />
          <View
            style={[
              styles.cheek,
              { width: cheekPx, height: Math.max(3, Math.round(cheekPx * 0.6)), borderRadius: cheekPx },
            ]}
          />
        </View>
      </View>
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
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    borderWidth: 2,
    borderStyle: 'dashed',
    opacity: 0.85,
  },
  orbitBead: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    zIndex: 3,
  },
  core: {
    backgroundColor: COLORS.gold,
    borderWidth: 2.5,
    borderColor: COLORS.goldLight,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  eyesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  eye: {
    backgroundColor: '#1E1B4B',
  },
  gogglesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  goggleLens: {
    backgroundColor: 'rgba(224, 242, 254, 0.92)',
    borderWidth: 1.5,
    borderColor: '#0284C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  goggleBridge: {
    width: 4,
    height: 2,
    backgroundColor: '#0284C7',
  },
  mouthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cheek: {
    backgroundColor: 'rgba(244, 63, 94, 0.45)',
  },
  smile: {
    borderBottomWidth: 2,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: '#1E1B4B',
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
