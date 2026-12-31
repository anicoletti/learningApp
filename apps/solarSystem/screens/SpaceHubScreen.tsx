import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ImageBackground, Image } from 'react-native';
import { COLORS, RADII, SPACING, SolBanner } from 'shared-ui';
import { planets } from '../data/planets';

const SPACE_BG = 'https://images-assets.nasa.gov/image/NHQ202508030001/NHQ202508030001~orig.jpg';

export default function SpaceHubScreen({ navigation }: any) {
  const modules = [
    { id: 'intro', title: 'Introduction to Our Solar System', desc: 'Learn the basics of our celestial neighborhood.' },
    // { id: 'test_3d', title: '3D Test (R3F)', desc: 'Interactive 3D Solar System rendering with React Three Fiber.' },
    // { id: 'test_2d', title: '2D Test (Phaser)', desc: 'Interactive 2D Solar System game engine rendering with Phaser.' },
    { id: 'sun', title: 'The Sun', desc: 'Our Star' },
    { id: 'mercury', title: 'Mercury', desc: 'The Swift Planet' },
    { id: 'venus', title: 'Venus', desc: 'The Morning Star' },
    { id: 'earth', title: 'Earth', desc: 'Our Home' },
    { id: 'mars', title: 'Mars', desc: 'The Red Planet' },
    { id: 'jupiter', title: 'Jupiter', desc: 'Giant of Gas' },
    { id: 'saturn', title: 'Saturn', desc: 'The Ringed Planet' },
    { id: 'uranus', title: 'Uranus', desc: 'The Ice Giant' },
    { id: 'neptune', title: 'Neptune', desc: 'The Blue Planet' },
    { id: 'pluto', title: 'Pluto & Dwarf Planets', desc: 'The Outer Reaches' },
  ];

  return (
    <ImageBackground source={{ uri: SPACE_BG }} style={styles.container}>
      <View style={styles.darkOverlay} />
      <View style={styles.inner}>
        <View style={styles.bannerWrapper}>
          <SolBanner
            variant="space"
            compact
            message="Hey, Explorer! Select a planet to inspect its facts, atmosphere, and NASA photos."
          />
        </View>

        <Text style={styles.sectionTitle}>ASTRONOMY MODULES</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollContainer}>
          {modules.map((m, index) => {
            const planetData = planets.find((p) => p.id === m.id);
            return (
              <TouchableOpacity
                key={m.id}
                style={styles.cardWrapper}
                onPress={() => {
                  if (m.id === 'intro') navigation.navigate('Level1');
                  else if (m.id === 'test_3d') navigation.navigate('SolarSystem3D');
                  else if (m.id === 'test_2d') navigation.navigate('SolarSystem2D');
                  else navigation.navigate('PlanetDetail', { planetId: m.id });
                }}
              >
                <View style={styles.card}>
                  <Image
                    source={planetData?.imageSource || { uri: SPACE_BG }}
                    style={[
                      StyleSheet.absoluteFillObject,
                      { width: '100%', height: '100%', opacity: 0.8 },
                      planetData && m.id !== 'sun'
                        ? { transform: [{ scale: 2.2 }, { translateX: -15 }, { translateY: -15 }] }
                        : null,
                    ]}
                    resizeMode={planetData ? 'contain' : 'cover'}
                  />
                  <View style={styles.cardDarkOverlay} />
                  <Text style={styles.cardLevel}>MODULE {index + 1}</Text>
                  <Text style={styles.cardTitle}>{m.title}</Text>
                  <Text style={styles.cardDesc}>{m.desc}</Text>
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
  darkOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11, 16, 38, 0.55)' },
  inner: { flex: 1, padding: SPACING.xl },
  bannerWrapper: { marginBottom: SPACING.xl },
  sectionTitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: SPACING.lg,
  },
  scrollContainer: { flexGrow: 0 },
  cardWrapper: {
    width: 220,
    height: 300,
    borderRadius: RADII.lg,
    marginRight: SPACING.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  card: { flex: 1, padding: SPACING.xl, justifyContent: 'flex-end', backgroundColor: 'transparent' },
  cardDarkOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10, 10, 20, 0.65)' },
  cardLevel: { color: COLORS.astronomy, fontSize: 13, fontWeight: '800', marginBottom: 5, zIndex: 2 },
  cardTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '800', marginBottom: 8, zIndex: 2 },
  cardDesc: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 8, zIndex: 2 },
});
