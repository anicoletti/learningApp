import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, useWindowDimensions } from 'react-native';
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
  const { width } = useWindowDimensions();
  const isNarrow = width < 520;

  return (
    <View style={[styles.wrapper, isNarrow && styles.wrapperNarrow]}>
      <View style={[styles.inner, isNarrow && styles.innerNarrow]}>
        <View style={[styles.leftSlot, showBrandLogo && styles.leftSlotBrand]}>
          {onBack ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Back to ${backLabel}`}
              style={[styles.backButton, isNarrow && styles.backButtonNarrow]}
              onPress={onBack}
              activeOpacity={0.8}
            >
              <Text style={styles.backArrow}>←</Text>
              <Text style={[styles.backLabel, isNarrow && styles.backLabelNarrow]} numberOfLines={1}>
                {backLabel}
              </Text>
            </TouchableOpacity>
          ) : showBrandLogo ? (
            <View style={styles.brandRow}>
              <SolMascot size="sm" markOnly />
              <Text
                style={[styles.brandTitle, isNarrow && styles.brandTitleNarrow]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {title}
              </Text>
            </View>
          ) : null}
        </View>

        {!showBrandLogo ? (
          <View style={styles.centerSlot}>
            <Text style={[styles.title, isNarrow && styles.titleNarrow]} numberOfLines={1}>
              {title}
            </Text>
            <View style={[styles.accentUnderline, { backgroundColor: accentColor }]} />
          </View>
        ) : null}

        {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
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
  wrapperNarrow: {
    paddingHorizontal: SPACING.md,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    gap: SPACING.md,
  },
  innerNarrow: {
    gap: SPACING.sm,
  },
  leftSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    minWidth: 0,
  },
  leftSlotBrand: {
    flex: 1,
    minWidth: 0,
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
  backButtonNarrow: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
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
  backLabelNarrow: {
    fontSize: 12,
    maxWidth: 88,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
    minWidth: 0,
  },
  brandTitle: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0.4,
    flexShrink: 1,
  },
  brandTitleNarrow: {
    fontSize: 15,
    letterSpacing: 0.1,
  },
  centerSlot: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  titleNarrow: {
    fontSize: 15,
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
    flexShrink: 0,
    gap: 6,
  },
});
