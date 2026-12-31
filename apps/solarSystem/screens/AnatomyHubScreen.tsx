import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ImageBackground } from 'react-native';
import { COLORS, RADII, SPACING, SolBanner } from 'shared-ui';

const ANATOMY_BG = 'https://images.unsplash.com/photo-1530213786676-4c5520e03e48?q=80&w=3000&auto=format&fit=crop';

export default function AnatomyHubScreen({ navigation }: any) {
  const weeks = [
    { week: 1, title: 'Four Types of Tissue' },
    { week: 2, title: 'Axial Skeleton' },
    { week: 3, title: 'Three Kinds of Muscle' },
    { week: 4, title: 'Nervous System' },
    { week: 5, title: 'Five Main Senses' },
    { week: 6, title: 'Digestive System' },
    { week: 7, title: 'Excretory System' },
    { week: 8, title: 'Circulatory System' },
    { week: 9, title: 'Lymph System' },
    { week: 10, title: 'Respiratory System' },
    { week: 11, title: 'Endocrine System' },
    { week: 12, title: 'Purposes of Blood' },
  ];

  return (
    <ImageBackground source={{ uri: ANATOMY_BG }} style={styles.container}>
      <View style={styles.darkOverlay} />

      <View style={styles.inner}>
        <View style={styles.bannerWrapper}>
          <SolBanner
            variant="anatomy"
            compact
            message="Explore how your amazing body works, week by week!"
          />
        </View>

        <Text style={styles.sectionTitle}>12 WEEKS OF BIOLOGY</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollContainer}>
          {weeks.map((w) => {
            const isLocked = false;
            return (
              <TouchableOpacity
                key={`week-${w.week}`}
                style={[styles.card, isLocked && styles.cardLocked]}
                disabled={isLocked}
                onPress={() => {
                  if (w.week === 1) navigation.navigate('AnatomyWeek1');
                  else if (w.week === 2) navigation.navigate('AnatomyWeek2');
                  else navigation.navigate('AnatomyWeek', { week: w.week });
                }}
              >
                <Text style={[styles.cardWeek, isLocked && { color: '#777' }]}>WEEK {w.week}</Text>
                <Text style={[styles.cardTitle, isLocked && { color: '#555' }]}>{w.title}</Text>
                <View style={[styles.cardButton, isLocked && { borderColor: '#555' }]}>
                  <Text style={[styles.cardButtonText, isLocked && { color: '#555' }]}>
                    {isLocked ? 'LOCKED' : 'PLAY'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  darkOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20, 10, 18, 0.78)' },
  inner: { flex: 1, padding: SPACING.xl },
  bannerWrapper: { marginBottom: SPACING.xl },
  sectionTitle: {
    color: COLORS.anatomy,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: SPACING.lg,
  },
  scrollContainer: { flexGrow: 0 },
  card: {
    backgroundColor: 'rgba(30, 20, 32, 0.85)',
    width: 220,
    height: 300,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    marginRight: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.anatomy,
    justifyContent: 'flex-end',
  },
  cardLocked: { borderColor: '#444', backgroundColor: 'rgba(20,20,20,0.8)' },
  cardWeek: { color: COLORS.anatomy, fontSize: 13, fontWeight: '800', marginBottom: 5 },
  cardTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '800', marginBottom: 30 },
  cardButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.anatomy,
    padding: 10,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  cardButtonText: { color: COLORS.anatomy, fontWeight: '800' },
});
