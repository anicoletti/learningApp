import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING, SUBJECT_THEMES, SolBanner, SubjectPill } from 'shared-ui';
import { useProgressStore, getSubjectSummaries } from 'core-logic';

export default function HomeScreen({ navigation }: any) {
  const progress = useProgressStore();
  const summaries = getSubjectSummaries(progress);

  const continueLabel = progress.lastActivity
    ? `Continue: ${progress.lastActivity.label} →`
    : 'Start: Solar System →';

  const handleContinue = () => {
    if (progress.lastActivity) {
      navigation.navigate(progress.lastActivity.screen, progress.lastActivity.params ?? {});
    } else {
      navigation.navigate('SpaceHub');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <View style={styles.heroWrapper}>
          <SolBanner
            size="lg"
            message="Welcome back, Explorer! Ready to continue your Human Anatomy adventure or blast off to Space?"
            actionLabel={continueLabel}
            onActionPress={handleContinue}
          />
        </View>

        <Text style={styles.sectionTitle}>✦ EXPLORE SUBJECTS</Text>

        <View style={styles.cardsGrid}>
          {/* Astronomy / Solar System Card */}
          <TouchableOpacity
            style={[styles.card, { borderColor: SUBJECT_THEMES.astronomy.border }]}
            onPress={() => navigation.navigate('SpaceHub')}
            activeOpacity={0.85}
          >
            <SubjectPill subject="astronomy" />
            <View style={styles.emblemArea}>
              <View style={[styles.emblemGlow, { backgroundColor: 'rgba(56, 189, 248, 0.16)' }]}>
                <Text style={styles.emblemIcon}>🪐</Text>
              </View>
            </View>
            <View style={styles.cardBottom}>
              <Text style={styles.cardTitle}>Solar System</Text>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.max(8, Math.round(summaries.astronomy.ratio * 100))}%`,
                      backgroundColor: COLORS.astronomy,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressLabel}>
                {summaries.astronomy.completed} of {summaries.astronomy.total} Worlds Explored
              </Text>
              <View style={styles.cardFooterRow}>
                <View style={styles.starPill}>
                  <Text style={styles.starPillText}>
                    ⭐ {summaries.astronomy.stars}/{summaries.astronomy.maxStars} Stars
                  </Text>
                </View>
                <View style={[styles.cardButton, { backgroundColor: SUBJECT_THEMES.astronomy.buttonBg }]}>
                  <Text style={[styles.cardButtonText, { color: SUBJECT_THEMES.astronomy.buttonText }]}>
                    Explore
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Human Anatomy Card */}
          <TouchableOpacity
            style={[styles.card, { borderColor: SUBJECT_THEMES.anatomy.border }]}
            onPress={() => navigation.navigate('AnatomyHub')}
            activeOpacity={0.85}
          >
            <SubjectPill subject="anatomy" />
            <View style={styles.emblemArea}>
              <View style={[styles.emblemGlow, { backgroundColor: 'rgba(255, 107, 107, 0.16)' }]}>
                <Text style={styles.emblemIcon}>🫀</Text>
              </View>
            </View>
            <View style={styles.cardBottom}>
              <Text style={styles.cardTitle}>Human Anatomy</Text>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.max(8, Math.round(summaries.anatomy.ratio * 100))}%`,
                      backgroundColor: COLORS.anatomy,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressLabel}>
                Week {summaries.anatomy.completed} of {summaries.anatomy.total} Completed
              </Text>
              <View style={styles.cardFooterRow}>
                <View style={styles.starPill}>
                  <Text style={styles.starPillText}>
                    ⭐ {summaries.anatomy.stars}/{summaries.anatomy.maxStars} Stars
                  </Text>
                </View>
                <View style={[styles.cardButton, { backgroundColor: SUBJECT_THEMES.anatomy.buttonBg }]}>
                  <Text style={[styles.cardButtonText, { color: SUBJECT_THEMES.anatomy.buttonText }]}>
                    Explore
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Chemistry / Periodic Table Card */}
          <TouchableOpacity
            style={[styles.card, { borderColor: SUBJECT_THEMES.chemistry.border }]}
            onPress={() => navigation.navigate('ChemistryHub')}
            activeOpacity={0.85}
          >
            <SubjectPill subject="chemistry" />
            <View style={styles.emblemArea}>
              <View style={[styles.emblemGlow, { backgroundColor: 'rgba(52, 211, 153, 0.16)' }]}>
                <Text style={styles.emblemIcon}>⚛️</Text>
              </View>
            </View>
            <View style={styles.cardBottom}>
              <Text style={styles.cardTitle}>Periodic Table</Text>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.max(8, Math.round(summaries.chemistry.ratio * 100))}%`,
                      backgroundColor: COLORS.chemistry,
                    },
                  ]}
                />
              </View>
              <Text style={styles.progressLabel}>
                {summaries.chemistry.completed} of {summaries.chemistry.total} Levels Completed
              </Text>
              <View style={styles.cardFooterRow}>
                <View style={styles.starPill}>
                  <Text style={styles.starPillText}>
                    ⭐ {summaries.chemistry.stars}/{summaries.chemistry.maxStars} Stars
                  </Text>
                </View>
                <View style={[styles.cardButton, { backgroundColor: SUBJECT_THEMES.chemistry.buttonBg }]}>
                  <Text style={[styles.cardButtonText, { color: SUBJECT_THEMES.chemistry.buttonText }]}>
                    Explore
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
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
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  heroWrapper: {
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    color: COLORS.astronomy,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: SPACING.lg,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xl,
  },
  card: {
    flexGrow: 1,
    flexBasis: 290,
    minHeight: 330,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.xl,
    justifyContent: 'space-between',
    elevation: 6,
  },
  cardMuted: {
    opacity: 0.85,
  },
  emblemArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
  },
  emblemGlow: {
    width: 108,
    height: 108,
    borderRadius: 54,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  emblemIcon: {
    fontSize: 54,
  },
  cardBottom: {
    gap: SPACING.sm,
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 23,
    fontWeight: '800',
  },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADII.pill,
  },
  progressLabel: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    gap: SPACING.sm,
  },
  starPill: {
    backgroundColor: 'rgba(11, 16, 38, 0.75)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  starPillText: {
    color: COLORS.goldLight,
    fontSize: 12,
    fontWeight: '700',
  },
  cardButton: {
    paddingVertical: 9,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  cardButtonText: {
    fontWeight: '800',
    fontSize: 14,
  },
  comingSoonPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  comingSoonText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
});
