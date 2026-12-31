import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { calculateNightSkyPositions } from '../data/astronomyLogic';
import { planets } from '../data/planets';

const DATE_OFFSETS = [
  { label: '-3 Mo', months: -3 },
  { label: '-1 Mo', months: -1 },
  { label: 'Today', months: 0 },
  { label: '+1 Mo', months: 1 },
  { label: '+3 Mo', months: 3 },
  { label: '+6 Mo', months: 6 },
];

const STARS = [
  { x: 10, y: 66, s: 2 }, { x: 16, y: 42, s: 2.5 }, { x: 24, y: 26, s: 2 }, { x: 31, y: 54, s: 1.5 },
  { x: 38, y: 18, s: 2.5 }, { x: 44, y: 34, s: 2 }, { x: 52, y: 15, s: 3 }, { x: 58, y: 48, s: 2 },
  { x: 64, y: 24, s: 2 }, { x: 72, y: 36, s: 2.5 }, { x: 79, y: 22, s: 1.8 }, { x: 86, y: 48, s: 2.2 },
  { x: 91, y: 64, s: 2 }, { x: 22, y: 68, s: 1.5 }, { x: 49, y: 62, s: 1.8 }, { x: 68, y: 66, s: 2 },
  { x: 34, y: 38, s: 1.6 }, { x: 60, y: 32, s: 1.5 }, { x: 41, y: 52, s: 2 }, { x: 76, y: 56, s: 1.8 },
];

const ECLIPTIC_DOTS = Array.from({ length: 15 }).map((_, i) => {
  const t = i / 14;
  const x = 10 + t * 80;
  const y = 78 - Math.sin(t * Math.PI) * 46;
  return { x, y };
});

function shortTiming(vis: string): string {
  if (vis.includes('Opposition')) return 'All Night';
  if (vis.includes('Evening')) return 'Evening Sky';
  if (vis.includes('Morning')) return 'Morning Sky';
  return 'Near Sun';
}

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
  const selectedBase = planets.find((pl) => pl.id === selected.id) ?? planets[0];

  const dateLabel = targetDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <View>
            <Text style={styles.title}>Tonight in the Sky</Text>
            <Text style={styles.subtitle}>
              {dateLabel} • Approximate planet arc relative to the Sun from Earth
            </Text>
          </View>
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

        {/* Hemisphere Planetarium Sky Dome */}
        <View style={styles.dome}>
          <View style={styles.domeArch} />
          <View style={styles.sunsetGlow} />
          <View style={styles.sunriseGlow} />

          {/* Background Starfield */}
          {STARS.map((st, idx) => (
            <View
              key={`star-${idx}`}
              style={[
                styles.starDot,
                { left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, borderRadius: st.s / 2 },
              ]}
            />
          ))}

          {/* Subtle Constellation Label */}
          <Text style={styles.constellationHint}>✦ Ecliptic Path (Where Planets Travel)</Text>

          {/* Curved Ecliptic Arc Dots */}
          {ECLIPTIC_DOTS.map((pt, idx) => (
            <View
              key={`arc-${idx}`}
              style={[styles.arcDot, { left: `${pt.x}%`, top: `${pt.y}%` }]}
            />
          ))}

          {/* Horizon Compass */}
          <View style={styles.horizonLine} />
          <Text style={styles.horizonWest}>W (Sunset)</Text>
          <Text style={styles.horizonSouth}>S (High Arc)</Text>
          <Text style={styles.horizonEast}>E (Sunrise)</Text>

          {/* Real Planet Thumbnail Markers */}
          {positions.map((p) => {
            const isSel = p.id === selected.id;
            const pBase = planets.find((pl) => pl.id === p.id);
            const size = p.id === 'saturn' ? 46 : p.id === 'jupiter' ? 38 : 30;
            return (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.markerWrap,
                  { left: `${p.domeX * 100}%`, top: `${p.domeY * 100}%` },
                ]}
                onPress={() => setSelectedId(p.id)}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.markerHalo,
                    {
                      borderColor: isSel ? '#FFFFFF' : p.color,
                      shadowColor: p.color,
                      width: size + 12,
                      height: size + 12,
                      borderRadius: (size + 12) / 2,
                      backgroundColor: isSel ? 'rgba(56, 189, 248, 0.28)' : 'rgba(11, 16, 38, 0.45)',
                    },
                  ]}
                >
                  {pBase ? (
                    <Image
                      source={pBase.imageSource}
                      style={{ width: size, height: size }}
                      resizeMode="contain"
                    />
                  ) : null}
                </View>
                <View style={[styles.markerBadge, isSel && { backgroundColor: COLORS.astronomy }]}>
                  <Text style={[styles.markerName, isSel && { color: COLORS.textInverse }]}>
                    {p.name}
                  </Text>
                  <Text style={[styles.markerTime, isSel && { color: COLORS.textInverse }]}>
                    {shortTiming(p.visibility)}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Planet Spotlight */}
        <View style={[styles.spotlightCard, { borderColor: selected.color }]}>
          <Image source={selectedBase.imageSource} style={styles.spotThumb} resizeMode="contain" />
          <View style={styles.spotContent}>
            <View style={styles.spotRow}>
              <Text style={[styles.spotName, { color: selected.color }]}>{selected.name}</Text>
              <View style={styles.timingPill}>
                <Text style={styles.timingPillText}>{selected.visibility}</Text>
              </View>
            </View>
            <Text style={styles.spotMeta}>Angular separation from Sun: {selected.elongationDeg} deg</Text>
            <Text style={styles.spotTip}>{selected.tip}</Text>
            <TouchableOpacity
              style={[styles.exploreBtn, { backgroundColor: selected.color }]}
              onPress={() => navigation.navigate('PlanetDetail', { planetId: selected.id })}
            >
              <Text style={styles.exploreBtnText}>Inspect {selected.name} →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Visibility Summary Cards with Mini Planets */}
        <View style={styles.listGrid}>
          {positions.map((p) => {
            const pBase = planets.find((pl) => pl.id === p.id);
            const isSel = p.id === selected.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.visCard, isSel && { borderColor: p.color, backgroundColor: 'rgba(27, 37, 75, 0.95)' }]}
                onPress={() => setSelectedId(p.id)}
              >
                {pBase ? (
                  <Image source={pBase.imageSource} style={styles.visThumb} resizeMode="contain" />
                ) : null}
                <View style={styles.visInfo}>
                  <Text style={styles.visName}>{p.name}</Text>
                  <Text style={[styles.visLabel, { color: p.color }]}>{shortTiming(p.visibility)}</Text>
                  <Text style={styles.visDeg}>{p.elongationDeg} deg from Sun</Text>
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
  body: {
    padding: SPACING.xl,
    maxWidth: 980,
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
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.md,
  },
  title: { color: COLORS.textPrimary, fontSize: 23, fontWeight: '900' },
  subtitle: { color: COLORS.textMuted, fontSize: 13, marginTop: 2 },
  dateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs + 2 },
  dateBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  dateBtnActive: { backgroundColor: COLORS.astronomy, borderColor: COLORS.astronomy },
  dateBtnText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '800' },
  dateBtnTextActive: { color: COLORS.textInverse },
  dome: {
    height: 360,
    backgroundColor: '#050918',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    position: 'relative',
    overflow: 'hidden',
  },
  domeArch: {
    position: 'absolute',
    left: '-8%',
    right: '-8%',
    top: 22,
    height: 520,
    borderRadius: 480,
    borderWidth: 1.5,
    borderColor: 'rgba(125, 211, 252, 0.25)',
    backgroundColor: 'rgba(15, 27, 58, 0.4)',
  },
  sunsetGlow: {
    position: 'absolute',
    left: -50,
    bottom: -40,
    width: 280,
    height: 160,
    borderRadius: 140,
    backgroundColor: 'rgba(251, 146, 60, 0.22)',
  },
  sunriseGlow: {
    position: 'absolute',
    right: -50,
    bottom: -40,
    width: 260,
    height: 150,
    borderRadius: 130,
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  starDot: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    opacity: 0.72,
  },
  constellationHint: {
    position: 'absolute',
    top: 14,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: 'rgba(199, 210, 254, 0.65)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  arcDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(199, 210, 254, 0.42)',
    marginLeft: -2,
    marginTop: -2,
  },
  horizonLine: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 34,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  horizonWest: { position: 'absolute', bottom: 10, left: 18, color: COLORS.gold, fontSize: 12, fontWeight: '800' },
  horizonSouth: { position: 'absolute', bottom: 10, left: '43%', color: COLORS.textSecondary, fontSize: 12, fontWeight: '800' },
  horizonEast: { position: 'absolute', bottom: 10, right: 18, color: COLORS.astronomy, fontSize: 12, fontWeight: '800' },
  markerWrap: {
    position: 'absolute',
    transform: [{ translateX: -34 }, { translateY: -34 }],
    alignItems: 'center',
    gap: 4,
    zIndex: 10,
  },
  markerHalo: {
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOpacity: 0.65,
    shadowRadius: 8,
  },
  markerBadge: {
    backgroundColor: 'rgba(11, 16, 38, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: RADII.sm,
    paddingHorizontal: 7,
    paddingVertical: 2,
    alignItems: 'center',
  },
  markerName: { color: COLORS.textPrimary, fontSize: 11, fontWeight: '900' },
  markerTime: { color: COLORS.goldLight, fontSize: 9, fontWeight: '700' },
  spotlightCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  spotThumb: { width: 84, height: 84 },
  spotContent: { flex: 1, minWidth: 220, gap: 6 },
  spotRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: SPACING.sm },
  spotName: { fontSize: 23, fontWeight: '900' },
  timingPill: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.45)',
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
  },
  timingPillText: { color: COLORS.goldLight, fontSize: 12, fontWeight: '800' },
  spotMeta: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700' },
  spotTip: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21 },
  exploreBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    marginTop: 4,
  },
  exploreBtnText: { color: COLORS.textInverse, fontSize: 13, fontWeight: '900' },
  listGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  visCard: {
    flexGrow: 1,
    flexBasis: 175,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
  },
  visThumb: { width: 42, height: 42 },
  visInfo: { flex: 1, gap: 2 },
  visName: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  visLabel: { fontSize: 11, fontWeight: '800' },
  visDeg: { color: COLORS.textMuted, fontSize: 11 },
});
