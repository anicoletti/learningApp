import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { COLORS, RADII, SPACING, SUBJECT_THEMES, SolBanner, SubjectPill } from 'shared-ui';
import { useProgressStore, getSubjectSummaries, type PublicProfile } from 'core-logic';

const SUBJECT_ASTRONOMY = require('../assets/sprites/subject_astronomy.png');
const SUBJECT_ANATOMY = require('../assets/sprites/subject_anatomy.png');
const SUBJECT_CHEMISTRY = require('../assets/sprites/subject_chemistry.png');

export interface HomeScreenProps {
  navigation: any;
  activeProfile?: PublicProfile | null;
  serverOnline?: boolean;
}

export default function HomeScreen({ navigation, activeProfile, serverOnline = true }: HomeScreenProps) {
  const progress = useProgressStore();
  const summaries = getSubjectSummaries(progress);

  const explorerName = activeProfile?.name || 'Explorer';
  const greeting = activeProfile
    ? `Welcome back, ${explorerName}! Ready to explore Space, Human Anatomy, or Chemistry?`
    : 'Welcome back, Explorer! Ready to continue your Human Anatomy adventure or blast off to Space?';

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
            message={greeting}
            actionLabel={continueLabel}
            onActionPress={handleContinue}
          />
          <View style={styles.familyBar}>
            <TouchableOpacity
              style={[styles.familyPill, styles.leaderboardPill]}
              onPress={() => navigation.navigate('Leaderboard')}
              activeOpacity={0.85}
            >
              <Text style={styles.leaderboardPillText}>🏆 Family Leaderboard</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.familyPill, styles.switchPill]}
              onPress={() => navigation.navigate('ProfilePicker')}
              activeOpacity={0.85}
            >
              <Text style={styles.switchPillText}>
                {serverOnline ? '👥 Switch / Manage Profiles' : '👥 Profiles (Offline)'}
              </Text>
            </TouchableOpacity>
          </View>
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
              <Image source={SUBJECT_ASTRONOMY} style={styles.emblemSprite} resizeMode="contain" />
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
              <Image source={SUBJECT_ANATOMY} style={styles.emblemSprite} resizeMode="contain" />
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
              <Image source={SUBJECT_CHEMISTRY} style={styles.emblemSprite} resizeMode="contain" />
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
    gap: SPACING.md,
  },
  familyBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  familyPill: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  leaderboardPill: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderColor: 'rgba(251, 191, 36, 0.5)',
  },
  leaderboardPillText: {
    color: COLORS.goldLight,
    fontSize: 13,
    fontWeight: '800',
  },
  switchPill: {
    backgroundColor: 'rgba(167, 139, 250, 0.14)',
    borderColor: 'rgba(167, 139, 250, 0.45)',
  },
  switchPillText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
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
    paddingVertical: SPACING.md,
  },
  emblemSprite: {
    width: 124,
    height: 124,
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
