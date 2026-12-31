import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING, SolBanner } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { ANATOMY_WEEKS } from '../data/anatomyData';

export default function AnatomyHubScreen({ navigation }: any) {
  const progress = useProgressStore();

  const nextActiveWeek =
    ANATOMY_WEEKS.find((w) => !progress.completedAnatomyWeeks.includes(w.week))?.week ?? 1;

  const openWeek = (week: number) => {
    if (week === 1) navigation.navigate('AnatomyWeek1');
    else if (week === 2) navigation.navigate('AnatomyWeek2');
    else navigation.navigate('AnatomyWeek', { week });
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <View style={styles.bannerWrapper}>
          <SolBanner
            variant="anatomy"
            compact
            message="Explore how your amazing body works, week by week! Earn 3 stars in every week by playing the 2D Arcade!"
          />
        </View>

        <Text style={styles.sectionTitle}>12-WEEK BODY ADVENTURE PATH</Text>

        <View style={styles.weekGrid}>
          {ANATOMY_WEEKS.map((w) => {
            const stars = progress.anatomyStars[w.week] ?? 0;
            const isCompleted = progress.completedAnatomyWeeks.includes(w.week);
            const isActiveNext = w.week === nextActiveWeek;

            return (
              <TouchableOpacity
                key={`week-${w.week}`}
                style={[
                  styles.weekCard,
                  isCompleted && styles.weekCardCompleted,
                  isActiveNext && styles.weekCardActive,
                ]}
                onPress={() => openWeek(w.week)}
                activeOpacity={0.85}
              >
                {isCompleted ? (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkText}>✓</Text>
                  </View>
                ) : null}

                <View style={styles.cardTopRow}>
                  <View style={[styles.iconBox, { borderColor: w.accent }]}>
                    <Text style={styles.iconGlyph}>{w.icon}</Text>
                  </View>
                  <View style={styles.titleBlock}>
                    <Text style={[styles.weekNumber, { color: w.accent }]}>Week {w.week}</Text>
                    <Text style={styles.weekTitle} numberOfLines={2}>
                      {w.title}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.starsRow}>
                    {[1, 2, 3].map((n) => (
                      <Text
                        key={n}
                        style={[styles.starGlyph, n <= stars ? styles.starEarned : styles.starEmpty]}
                      >
                        ★
                      </Text>
                    ))}
                  </View>

                  <View style={styles.badgesRow}>
                    {isActiveNext && !isCompleted ? (
                      <View style={styles.inProgressPill}>
                        <Text style={styles.inProgressText}>In Progress</Text>
                      </View>
                    ) : null}
                    {w.gameScreen ? (
                      <View style={styles.gameBadge}>
                        <Text style={styles.gameBadgeText}>2D Game</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  scrollBody: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl * 2,
    maxWidth: 1180,
    width: '100%',
    alignSelf: 'center',
  },
  bannerWrapper: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    color: COLORS.anatomy,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginBottom: SPACING.lg,
  },
  weekGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  weekCard: {
    flexGrow: 1,
    flexBasis: 250,
    maxWidth: 375,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.lg,
    gap: SPACING.md,
    position: 'relative',
  },
  weekCardCompleted: {
    borderColor: 'rgba(74, 222, 128, 0.45)',
  },
  weekCardActive: {
    borderColor: COLORS.anatomy,
    backgroundColor: 'rgba(255, 107, 107, 0.08)',
  },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkText: {
    color: COLORS.textInverse,
    fontWeight: '900',
    fontSize: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingRight: 20,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconGlyph: {
    fontSize: 26,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  weekNumber: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  weekTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  starGlyph: { fontSize: 15 },
  starEarned: { color: COLORS.gold },
  starEmpty: { color: 'rgba(255,255,255,0.18)' },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  inProgressPill: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.anatomy,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  inProgressText: {
    color: COLORS.anatomy,
    fontSize: 11,
    fontWeight: '800',
  },
  gameBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.astronomy,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  gameBadgeText: {
    color: COLORS.astronomy,
    fontSize: 11,
    fontWeight: '800',
  },
});
