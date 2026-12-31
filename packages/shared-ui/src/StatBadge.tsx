import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADII, SPACING, SUBJECT_THEMES, SubjectKey } from './theme';

export interface StatBadgeProps {
  icon?: string;
  label: string;
  tone?: 'gold' | 'accent' | 'neutral';
  compact?: boolean;
}

export function StatBadge({ icon, label, tone = 'neutral', compact = false }: StatBadgeProps) {
  const borderColor =
    tone === 'gold'
      ? 'rgba(251, 191, 36, 0.5)'
      : tone === 'accent'
        ? 'rgba(56, 189, 248, 0.5)'
        : COLORS.borderSubtle;

  const textColor =
    tone === 'gold'
      ? COLORS.goldLight
      : tone === 'accent'
        ? COLORS.astronomy
        : COLORS.textPrimary;

  return (
    <View style={[styles.pill, compact && styles.pillCompact, { borderColor }]}>
      {icon ? <Text style={[styles.icon, compact && styles.iconCompact]}>{icon}</Text> : null}
      <Text style={[styles.label, compact && styles.labelCompact, { color: textColor }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export interface SubjectPillProps {
  subject: SubjectKey;
  label?: string;
}

export function SubjectPill({ subject, label }: SubjectPillProps) {
  const theme = SUBJECT_THEMES[subject];
  return (
    <View style={[styles.subjectPill, { backgroundColor: theme.badgeBg, borderColor: theme.border }]}>
      <Text style={[styles.subjectText, { color: theme.accent }]}>{label ?? theme.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(19, 27, 54, 0.9)',
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    gap: 6,
    flexShrink: 0,
  },
  pillCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  icon: {
    fontSize: 13,
  },
  iconCompact: {
    fontSize: 11,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  labelCompact: {
    fontSize: 12,
  },
  subjectPill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  subjectText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
});
