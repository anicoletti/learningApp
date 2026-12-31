import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, useWindowDimensions } from 'react-native';
import { COLORS, RADII, SPACING, SolBanner } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { planets } from '../data/planets';

const PLANET_NICKNAMES: Record<string, string> = {
  sun: 'The Living Star',
  mercury: 'The Swift Planet',
  venus: 'The Morning Star',
  earth: 'Our Home World',
  mars: 'The Red Planet',
  jupiter: 'The Giant Planet',
  saturn: 'The Ringed Planet',
  uranus: 'The Ice Giant',
  neptune: 'The Windy Giant',
  pluto: 'The Dwarf World',
};

export default function SpaceHubScreen({ navigation }: any) {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  const progress = useProgressStore();
  const level1Stars = progress.levelStars['space-level-1'] ?? 0;
  const level2Stars = progress.levelStars['space-level-2'] ?? 0;
  const level3Stars = progress.levelStars['space-level-3'] ?? 0;
  const level4Stars = progress.levelStars['space-level-4'] ?? 0;

  const renderStars = (count: number) => {
    return (
      <View style={styles.starsRow}>
        {[1, 2, 3].map((n) => (
          <Text key={n} style={[styles.starGlyph, n <= count ? styles.starEarned : styles.starEmpty]}>
            ★
          </Text>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        {/* Top Mission Progression Strip + Quick Actions */}
        <View style={styles.missionBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.levelsRow}>
            <TouchableOpacity
              style={[styles.levelCard, styles.levelActive]}
              onPress={() => navigation.navigate('Level1')}
              activeOpacity={0.85}
            >
              <Text style={styles.levelTitle}>Level 1: Meet the Neighbors</Text>
              <View style={styles.levelMetaRow}>
                <Text style={styles.levelScore}>{level1Stars}/3</Text>
                {renderStars(level1Stars)}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.levelCard, level2Stars > 0 ? styles.levelActive : styles.levelUnlocked]}
              onPress={() => navigation.navigate('Level2FunFacts')}
              activeOpacity={0.85}
            >
              <Text style={styles.levelTitle}>Level 2: Fun Facts</Text>
              <View style={styles.levelMetaRow}>
                <Text style={styles.levelScore}>{level2Stars}/3</Text>
                {renderStars(level2Stars)}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.levelCard, level3Stars > 0 ? styles.levelActive : styles.levelUnlocked]}
              onPress={() => navigation.navigate('Level3OrbitalMechanics')}
              activeOpacity={0.85}
            >
              <Text style={styles.levelTitle}>Level 3: Orbital Speed</Text>
              <View style={styles.levelMetaRow}>
                <Text style={styles.levelScore}>{level3Stars}/3</Text>
                {renderStars(level3Stars)}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.levelCard, level4Stars > 0 ? styles.levelActive : styles.levelUnlocked]}
              onPress={() => navigation.navigate('Level4BuildPlanet')}
              activeOpacity={0.85}
            >
              <Text style={styles.levelTitle}>Level 4: Build a Planet</Text>
              <View style={styles.levelMetaRow}>
                <Text style={styles.levelScore}>{level4Stars}/3</Text>
                {renderStars(level4Stars)}
              </View>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionPill, { backgroundColor: COLORS.gold }]}
              onPress={() => navigation.navigate('Quiz')}
              activeOpacity={0.85}
            >
              <Text style={[styles.actionPillText, { color: COLORS.textInverse }]}>Take Quiz</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionPill, { backgroundColor: COLORS.purple }]}
              onPress={() => navigation.navigate('Level1Game')}
              activeOpacity={0.85}
            >
              <Text style={[styles.actionPillText, { color: COLORS.textPrimary }]}>🪐 Orbit Game</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionPill, { backgroundColor: COLORS.astronomy }]}
              onPress={() => navigation.navigate('SolarSystem3D')}
              activeOpacity={0.85}
            >
              <Text style={[styles.actionPillText, { color: COLORS.textInverse }]}>🌐 3D Space View</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionPill, { backgroundColor: '#1E293B', borderWidth: 1, borderColor: COLORS.astronomy }]}
              onPress={() => navigation.navigate('NightSkyView')}
              activeOpacity={0.85}
            >
              <Text style={[styles.actionPillText, { color: COLORS.astronomy }]}>🌌 Night Sky</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>● PLANETS & WORLDS</Text>

        <View style={[styles.planetGrid, isMobile && styles.planetGridMobile]}>
          {planets.map((planet) => {
            const isExplored = progress.exploredPlanets.includes(planet.id);
            const stars = progress.planetStars[planet.id] ?? 0;
            return (
              <TouchableOpacity
                key={planet.id}
                style={[
                  styles.planetCard,
                  isMobile ? styles.planetCardMobile : styles.planetCardDesktop,
                  isExplored && styles.planetCardExplored,
                ]}
                onPress={() => navigation.navigate('PlanetDetail', { planetId: planet.id })}
                activeOpacity={0.85}
              >
                {isExplored ? (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkText}>✓</Text>
                  </View>
                ) : null}

                <View style={[styles.planetImageWrap, isMobile && styles.planetImageWrapMobile]}>
                  <Image
                    source={planet.imageSource}
                    style={
                      planet.id === 'saturn'
                        ? [styles.saturnImage, isMobile && styles.saturnImageMobile]
                        : [styles.planetImage, isMobile && styles.planetImageMobile]
                    }
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.planetName}>{planet.name}</Text>
                <Text style={styles.planetNick}>{PLANET_NICKNAMES[planet.id] ?? planet.type}</Text>
                {renderStars(stars)}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.solFooter}>
          <SolBanner
            variant="space"
            compact
            message="Tap any world to inspect its atmosphere, moons, and real NASA photos, or launch 3D Space View!"
          />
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
  missionBar: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  levelsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  levelCard: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    minWidth: 175,
    justifyContent: 'center',
  },
  levelActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: COLORS.astronomy,
  },
  levelUnlocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: COLORS.borderStrong,
  },
  levelLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: COLORS.borderSubtle,
  },
  levelTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  levelLockedText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  levelSubMeta: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  levelMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  levelScore: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  actionPill: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 9,
    borderRadius: RADII.pill,
  },
  actionPillText: {
    fontWeight: '800',
    fontSize: 13,
  },
  sectionTitle: {
    color: COLORS.astronomy,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginBottom: SPACING.lg,
  },
  planetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
  },
  planetGridMobile: {
    gap: SPACING.md,
  },
  planetCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.lg,
    alignItems: 'center',
    position: 'relative',
  },
  planetCardDesktop: {
    flexGrow: 1,
    flexBasis: 190,
    maxWidth: 265,
  },
  planetCardMobile: {
    width: '48%',
    flexGrow: 0,
    flexBasis: '48%',
    padding: SPACING.md,
  },
  planetCardExplored: {
    borderColor: 'rgba(74, 222, 128, 0.45)',
  },
  checkBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkText: {
    color: COLORS.textInverse,
    fontWeight: '900',
    fontSize: 13,
  },
  planetImageWrap: {
    width: 112,
    height: 112,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  planetImageWrapMobile: {
    width: 84,
    height: 84,
  },
  planetImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  planetImageMobile: {
    width: 74,
    height: 74,
    borderRadius: 37,
  },
  saturnImage: {
    width: 118,
    height: 96,
  },
  saturnImageMobile: {
    width: 90,
    height: 74,
  },
  planetName: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  planetNick: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  starGlyph: {
    fontSize: 15,
  },
  starEarned: {
    color: COLORS.gold,
  },
  starEmpty: {
    color: 'rgba(255, 255, 255, 0.2)',
  },
  solFooter: {
    marginTop: SPACING.xxl,
  },
});
