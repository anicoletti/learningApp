import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ImageBackground } from 'react-native';
import { COLORS, RADII, SPACING, SUBJECT_THEMES, SolBanner, SubjectPill } from 'shared-ui';

const SCIENCE_BG = 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=3000&auto=format&fit=crop';

export default function HomeScreen({ navigation }: any) {
  return (
    <ImageBackground source={{ uri: SCIENCE_BG }} style={styles.container}>
      <View style={styles.darkOverlay} />

      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <View style={styles.heroWrapper}>
          <SolBanner
            size="lg"
            message="Welcome back, Explorer! Which science adventure shall we explore today?"
            actionLabel="Blast Off: Astronomy →"
            onActionPress={() => navigation.navigate('SpaceHub')}
          />
        </View>

        <Text style={styles.sectionTitle}>EXPLORE SUBJECTS</Text>

        <View style={styles.cardsGrid}>
          {/* Space Card */}
          <TouchableOpacity
            style={[styles.card, { borderColor: SUBJECT_THEMES.astronomy.border }]}
            onPress={() => navigation.navigate('SpaceHub')}
            activeOpacity={0.85}
          >
            <ImageBackground
              source={{ uri: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=1000' }}
              style={styles.cardBg}
              imageStyle={{ borderRadius: RADII.lg }}
            >
              <View style={styles.cardDarken} />
              <SubjectPill subject="astronomy" />
              <View style={styles.cardBottom}>
                <Text style={styles.cardTitle}>Solar System</Text>
                <Text style={styles.cardSubtitle}>10 Worlds, Orbital Map & Quiz</Text>
                <View style={[styles.cardButton, { backgroundColor: SUBJECT_THEMES.astronomy.buttonBg }]}>
                  <Text style={[styles.cardButtonText, { color: SUBJECT_THEMES.astronomy.buttonText }]}>
                    Explore
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>

          {/* Anatomy Card */}
          <TouchableOpacity
            style={[styles.card, { borderColor: SUBJECT_THEMES.anatomy.border }]}
            onPress={() => navigation.navigate('AnatomyHub')}
            activeOpacity={0.85}
          >
            <ImageBackground
              source={{ uri: 'https://images.unsplash.com/photo-1530213786676-4c5520e03e48?q=80&w=1000' }}
              style={styles.cardBg}
              imageStyle={{ borderRadius: RADII.lg }}
            >
              <View style={styles.cardDarken} />
              <SubjectPill subject="anatomy" />
              <View style={styles.cardBottom}>
                <Text style={styles.cardTitle}>Human Anatomy</Text>
                <Text style={styles.cardSubtitle}>12 Weeks of Lessons & 2D Games</Text>
                <View style={[styles.cardButton, { backgroundColor: SUBJECT_THEMES.anatomy.buttonBg }]}>
                  <Text style={[styles.cardButtonText, { color: SUBJECT_THEMES.anatomy.buttonText }]}>
                    Explore
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>

          {/* Chemistry Card */}
          <View style={[styles.card, styles.cardLocked, { borderColor: SUBJECT_THEMES.chemistry.border }]}>
            <ImageBackground
              source={{ uri: 'https://images.unsplash.com/photo-1603126857599-f6e157824fce?q=80&w=1000' }}
              style={styles.cardBg}
              imageStyle={{ borderRadius: RADII.lg }}
            >
              <View style={[styles.cardDarken, { backgroundColor: 'rgba(11, 16, 38, 0.82)' }]} />
              <SubjectPill subject="chemistry" />
              <View style={styles.cardBottom}>
                <Text style={styles.cardTitle}>Periodic Table</Text>
                <Text style={styles.cardSubtitle}>4 Chemistry Levels Planned</Text>
                <View style={[styles.cardButton, styles.lockedButton]}>
                  <Text style={[styles.cardButtonText, { color: COLORS.textMuted }]}>Coming Soon</Text>
                </View>
              </View>
            </ImageBackground>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  darkOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.bgOverlay },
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
    flexBasis: 280,
    minHeight: 300,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    elevation: 6,
  },
  cardLocked: {
    opacity: 0.85,
  },
  cardBg: {
    flex: 1,
    padding: SPACING.xl,
    justifyContent: 'space-between',
    borderRadius: RADII.lg,
  },
  cardDarken: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 16, 38, 0.58)',
    borderRadius: RADII.lg,
  },
  cardBottom: {
    marginTop: SPACING.xxl,
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: SPACING.lg,
  },
  cardButton: {
    paddingVertical: 11,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  lockedButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  cardButtonText: {
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.4,
  },
});
