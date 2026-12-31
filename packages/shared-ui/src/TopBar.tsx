import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { COLORS, RADII, SPACING } from './theme';
import { SolMascot } from './SolMascot';

export interface TopBarProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  showBrandLogo?: boolean;
  accentColor?: string;
  rightSlot?: React.ReactNode;
}

export function TopBar({
  title,
  onBack,
  backLabel = 'Back',
  showBrandLogo = false,
  accentColor = COLORS.gold,
  rightSlot,
}: TopBarProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.inner}>
        <View style={styles.leftSlot}>
          {onBack ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Back to ${backLabel}`}
              style={styles.backButton}
              onPress={onBack}
              activeOpacity={0.8}
            >
              <Text style={styles.backArrow}>←</Text>
              <Text style={styles.backLabel} numberOfLines={1}>
                {backLabel}
              </Text>
            </TouchableOpacity>
          ) : showBrandLogo ? (
            <View style={styles.brandRow}>
              <SolMascot size="sm" />
              <Text style={styles.brandTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>
          ) : null}
        </View>

        {!showBrandLogo ? (
          <View style={styles.centerSlot}>
            <Text style={[styles.title, { color: COLORS.textPrimary }]} numberOfLines={1}>
              {title}
            </Text>
            <View style={[styles.accentUnderline, { backgroundColor: accentColor }]} />
          </View>
        ) : null}

        <View style={styles.rightSlot}>{rightSlot}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    backgroundColor: COLORS.bgTopBar,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingTop: Platform.OS === 'web' ? SPACING.sm : 38,
    paddingBottom: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    zIndex: 50,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    gap: SPACING.md,
  },
  leftSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
    gap: 6,
  },
  backArrow: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  backLabel: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    maxWidth: 140,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandTitle: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  accentUnderline: {
    marginTop: 3,
    width: 32,
    height: 3,
    borderRadius: 2,
    opacity: 0.9,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: SPACING.sm,
  },
});
