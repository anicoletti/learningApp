import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { calculateNightSkyPositions } from '../data/astronomyLogic';

const DATE_OFFSETS = [
  { label: '-3 Mo', months: -3 },
  { label: '-1 Mo', months: -1 },
  { label: 'Today', months: 0 },
  { label: '+1 Mo', months: 1 },
  { label: '+3 Mo', months: 3 },
  { label: '+6 Mo', months: 6 },
];

export default function NightSkyScreen({ navigation }: any) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedId, setSelectedId] = useState<string>('jupiter');

  const targetDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);

  const positions = useMemo(() => calculateNightSkyPositions(targetDate), [targetDate]);
  const selected = positions.find((p) => p.id === selectedId) ?? positions[0];

  const dateLabel = targetDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <Text style={styles.title}>Sky View for {dateLabel}</Text>
          <Text style={styles.subtitle}>
            Approximate positions of Mercury through Saturn relative to the Sun from Earth.
          </Text>
          <View style={styles.dateRow}>
            {DATE_OFFSETS.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.dateBtn, monthOffset === item.months && styles.dateBtnActive]}
                onPress={() => setMonthOffset(item.months)}
              >
                <Text style={[styles.dateBtnText, monthOffset === item.months && styles.dateBtnTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Interactive Star Dome */}
        <View style={styles.dome}>
          <Text style={styles.horizonWest}>W (Sunset)</Text>
          <Text style={styles.horizonSouth}>S (High Arc)</Text>
          <Text style={styles.horizonEast}>E (Sunrise)</Text>
          <View style={styles.eclipticLine} />

          {positions.map((p) => {
            const isSel = p.id === selected.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.planetMarker,
                  {
                    left: `${p.domeX * 100}%`,
                    top: `${p.domeY * 100}%`,
                    backgroundColor: p.color,
                    borderColor: isSel ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
                    transform: [{ scale: isSel ? 1.25 : 1 }],
                  },
                ]}
                onPress={() => setSelectedId(p.id)}
              >
                <Text style={styles.markerText}>{p.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Planet Spotlight */}
        <View style={[styles.spotlightCard, { borderColor: selected.color }]}>
          <View style={styles.spotRow}>
            <Text style={[styles.spotName, { color: selected.color }]}>{selected.name}</Text>
            <Text style={styles.spotVis}>{selected.visibility}</Text>
          </View>
          <Text style={styles.spotMeta}>
            Angular separation from Sun: {selected.elongationDeg} deg
          </Text>
          <Text style={styles.spotTip}>{selected.tip}</Text>
          <TouchableOpacity
            style={[styles.exploreBtn, { backgroundColor: selected.color }]}
            onPress={() => navigation.navigate('PlanetDetail', { planetId: selected.id })}
          >
            <Text style={styles.exploreBtnText}>Inspect {selected.name} →</Text>
          </TouchableOpacity>
        </View>

        {/* Visibility Summary List */}
        <View style={styles.listGrid}>
          {positions.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[styles.visCard, p.id === selected.id && { borderColor: p.color }]}
              onPress={() => setSelectedId(p.id)}
            >
              <View style={styles.visTop}>
                <View style={[styles.visDot, { backgroundColor: p.color }]} />
                <Text style={styles.visName}>{p.name}</Text>
              </View>
              <Text style={styles.visLabel}>{p.visibility}</Text>
              <Text style={styles.visDeg}>{p.elongationDeg} deg from Sun</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  body: {
    padding: SPACING.xl,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.lg,
    paddingBottom: SPACING.xxl * 2,
  },
  headerCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  title: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '900' },
  subtitle: { color: COLORS.textMuted, fontSize: 13 },
  dateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: 4 },
  dateBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  dateBtnActive: { backgroundColor: COLORS.astronomy, borderColor: COLORS.astronomy },
  dateBtnText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  dateBtnTextActive: { color: COLORS.textInverse },
  dome: {
    height: 290,
    backgroundColor: '#050814',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    position: 'relative',
    overflow: 'hidden',
  },
  eclipticLine: {
    position: 'absolute',
    left: '8%',
    right: '8%',
    bottom: '22%',
    height: 1,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.2)',
  },
  horizonWest: { position: 'absolute', bottom: 10, left: 14, color: COLORS.gold, fontSize: 11, fontWeight: '800' },
  horizonSouth: { position: 'absolute', bottom: 10, left: '43%', color: COLORS.textMuted, fontSize: 11, fontWeight: '800' },
  horizonEast: { position: 'absolute', bottom: 10, right: 14, color: COLORS.astronomy, fontSize: 11, fontWeight: '800' },
  planetMarker: {
    position: 'absolute',
    marginLeft: -22,
    marginTop: -22,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerText: { color: COLORS.textInverse, fontSize: 11, fontWeight: '900' },
  spotlightCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.xl,
    gap: 6,
  },
  spotRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: SPACING.sm },
  spotName: { fontSize: 22, fontWeight: '900' },
  spotVis: { color: COLORS.goldLight, fontSize: 13, fontWeight: '800' },
  spotMeta: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700' },
  spotTip: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21 },
  exploreBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    marginTop: 6,
  },
  exploreBtnText: { color: COLORS.textInverse, fontSize: 13, fontWeight: '900' },
  listGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  visCard: {
    flexGrow: 1,
    flexBasis: 165,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: 4,
  },
  visTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  visDot: { width: 10, height: 10, borderRadius: 5 },
  visName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  visLabel: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  visDeg: { color: COLORS.textMuted, fontSize: 11 },
});
