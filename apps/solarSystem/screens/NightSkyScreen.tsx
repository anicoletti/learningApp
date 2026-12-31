import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Platform } from 'react-native';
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

const NATIVE_STARS = [
  { x: 10, y: 66, s: 2 }, { x: 16, y: 42, s: 2.5 }, { x: 24, y: 26, s: 2 }, { x: 31, y: 54, s: 1.5 },
  { x: 38, y: 18, s: 2.5 }, { x: 44, y: 34, s: 2 }, { x: 52, y: 15, s: 3 }, { x: 58, y: 48, s: 2 },
  { x: 64, y: 24, s: 2 }, { x: 72, y: 36, s: 2.5 }, { x: 79, y: 22, s: 1.8 }, { x: 86, y: 48, s: 2.2 },
  { x: 91, y: 64, s: 2 }, { x: 22, y: 68, s: 1.5 }, { x: 49, y: 62, s: 1.8 }, { x: 68, y: 66, s: 2 },
  { x: 34, y: 38, s: 1.6 }, { x: 60, y: 32, s: 1.5 }, { x: 41, y: 52, s: 2 }, { x: 76, y: 56, s: 1.8 },
];

const NATIVE_ECLIPTIC_DOTS = Array.from({ length: 15 }).map((_, i) => {
  const t = i / 14;
  const x = 10 + t * 80;
  const y = 78 - Math.sin(t * Math.PI) * 46;
  return { x, y };
});

interface SvgStar {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  fill: string;
}

const SVG_STARS: SvgStar[] = [
  { cx: 68, cy: 292, r: 1.1, opacity: 0.45, fill: '#FFFFFF' },
  { cx: 92, cy: 244, r: 1.5, opacity: 0.72, fill: '#E0F2FE' },
  { cx: 112, cy: 205, r: 1.0, opacity: 0.52, fill: '#FFFFFF' },
  { cx: 128, cy: 274, r: 1.2, opacity: 0.48, fill: '#FEF3C7' },
  { cx: 152, cy: 230, r: 1.8, opacity: 0.78, fill: '#FFFFFF' },
  { cx: 170, cy: 196, r: 0.9, opacity: 0.42, fill: '#C7D2FE' },
  { cx: 188, cy: 108, r: 1.3, opacity: 0.68, fill: '#FFFFFF' },
  { cx: 206, cy: 268, r: 1.1, opacity: 0.5, fill: '#E0F2FE' },
  { cx: 222, cy: 84, r: 1.6, opacity: 0.74, fill: '#FFFFFF' },
  { cx: 244, cy: 220, r: 1.0, opacity: 0.45, fill: '#FEF3C7' },
  { cx: 256, cy: 64, r: 1.2, opacity: 0.62, fill: '#C7D2FE' },
  { cx: 278, cy: 288, r: 1.4, opacity: 0.55, fill: '#FFFFFF' },
  { cx: 292, cy: 192, r: 1.7, opacity: 0.8, fill: '#E0F2FE' },
  { cx: 306, cy: 146, r: 1.0, opacity: 0.5, fill: '#FFFFFF' },
  { cx: 320, cy: 248, r: 1.2, opacity: 0.6, fill: '#FEF3C7' },
  { cx: 336, cy: 176, r: 1.5, opacity: 0.7, fill: '#FFFFFF' },
  { cx: 350, cy: 298, r: 0.9, opacity: 0.4, fill: '#C7D2FE' },
  { cx: 368, cy: 148, r: 1.1, opacity: 0.56, fill: '#FFFFFF' },
  { cx: 382, cy: 214, r: 1.9, opacity: 0.82, fill: '#E0F2FE' },
  { cx: 400, cy: 132, r: 1.2, opacity: 0.65, fill: '#FFFFFF' },
  { cx: 414, cy: 266, r: 1.0, opacity: 0.48, fill: '#FEF3C7' },
  { cx: 426, cy: 62, r: 1.4, opacity: 0.72, fill: '#FFFFFF' },
  { cx: 438, cy: 198, r: 1.1, opacity: 0.54, fill: '#C7D2FE' },
  { cx: 454, cy: 286, r: 1.3, opacity: 0.46, fill: '#FFFFFF' },
  { cx: 468, cy: 236, r: 1.6, opacity: 0.75, fill: '#E0F2FE' },
  { cx: 492, cy: 204, r: 0.9, opacity: 0.44, fill: '#FFFFFF' },
  { cx: 510, cy: 256, r: 1.4, opacity: 0.64, fill: '#FEF3C7' },
  { cx: 528, cy: 174, r: 1.1, opacity: 0.52, fill: '#FFFFFF' },
  { cx: 546, cy: 76, r: 1.5, opacity: 0.76, fill: '#E0F2FE' },
  { cx: 556, cy: 294, r: 1.0, opacity: 0.42, fill: '#C7D2FE' },
  { cx: 568, cy: 138, r: 1.3, opacity: 0.66, fill: '#FFFFFF' },
  { cx: 584, cy: 238, r: 1.7, opacity: 0.8, fill: '#FFFFFF' },
  { cx: 604, cy: 96, r: 1.1, opacity: 0.58, fill: '#FEF3C7' },
  { cx: 618, cy: 278, r: 1.2, opacity: 0.48, fill: '#E0F2FE' },
  { cx: 636, cy: 248, r: 1.0, opacity: 0.5, fill: '#FFFFFF' },
  { cx: 658, cy: 146, r: 1.4, opacity: 0.68, fill: '#C7D2FE' },
  { cx: 672, cy: 224, r: 1.8, opacity: 0.78, fill: '#FFFFFF' },
  { cx: 688, cy: 172, r: 1.1, opacity: 0.54, fill: '#E0F2FE' },
  { cx: 702, cy: 264, r: 1.3, opacity: 0.6, fill: '#FEF3C7' },
  { cx: 718, cy: 210, r: 0.9, opacity: 0.45, fill: '#FFFFFF' },
  { cx: 736, cy: 288, r: 1.2, opacity: 0.48, fill: '#E0F2FE' },
  { cx: 146, cy: 304, r: 0.9, opacity: 0.36, fill: '#FFFFFF' },
  { cx: 264, cy: 108, r: 1.0, opacity: 0.52, fill: '#E0F2FE' },
  { cx: 342, cy: 226, r: 1.2, opacity: 0.58, fill: '#FFFFFF' },
  { cx: 518, cy: 298, r: 1.1, opacity: 0.42, fill: '#FFFFFF' },
  { cx: 668, cy: 296, r: 1.0, opacity: 0.4, fill: '#E0F2FE' },
];

interface ConstellationDef {
  name: string;
  stars: Array<[number, number]>;
  edges: Array<[number, number]>;
  labelX: number;
  labelY: number;
}

const CONSTELLATIONS: ConstellationDef[] = [
  {
    name: 'Ursa Major',
    stars: [
      [142, 166], [174, 148], [202, 144], [226, 136],
      [234, 164], [272, 154], [268, 122],
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
    labelX: 206,
    labelY: 184,
  },
  {
    name: 'Cassiopeia',
    stars: [
      [308, 72], [329, 94], [352, 74], [374, 96], [398, 70],
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
    labelX: 353,
    labelY: 114,
  },
  {
    name: 'Cygnus',
    stars: [
      [486, 68], [482, 102], [476, 142], [442, 92], [524, 112],
    ],
    edges: [[0, 1], [1, 2], [3, 1], [1, 4]],
    labelX: 484,
    labelY: 159,
  },
  {
    name: 'Orion',
    stars: [
      [588, 122], [638, 116], [604, 162], [615, 160],
      [626, 158], [594, 200], [648, 194],
    ],
    edges: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]],
    labelX: 620,
    labelY: 218,
  },
];

function renderWebSkyDomeSvg() {
  const h = React.createElement;
  return h(
    'svg',
    {
      viewBox: '0 0 800 360',
      preserveAspectRatio: 'xMidYMax slice',
      style: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      },
      'aria-hidden': true,
    },
    h(
      'defs',
      null,
      h(
        'clipPath',
        { id: 'skyDomeClip' },
        h('path', { d: 'M 18 326 A 382 310 0 0 1 782 326 Z' })
      ),
      h(
        'linearGradient',
        { id: 'domeSkyGrad', x1: '0', y1: '0', x2: '0', y2: '1' },
        h('stop', { offset: '0%', stopColor: '#060C22' }),
        h('stop', { offset: '62%', stopColor: '#0C1736' }),
        h('stop', { offset: '100%', stopColor: '#09112A' })
      ),
      h(
        'radialGradient',
        { id: 'sunsetGrad', cx: '115', cy: '328', r: '245', gradientUnits: 'userSpaceOnUse' },
        h('stop', { offset: '0%', stopColor: '#FB923C', stopOpacity: 0.45 }),
        h('stop', { offset: '48%', stopColor: '#9A3412', stopOpacity: 0.16 }),
        h('stop', { offset: '100%', stopColor: '#050918', stopOpacity: 0 })
      ),
      h(
        'radialGradient',
        { id: 'sunriseGrad', cx: '685', cy: '328', r: '210', gradientUnits: 'userSpaceOnUse' },
        h('stop', { offset: '0%', stopColor: '#38BDF8', stopOpacity: 0.25 }),
        h('stop', { offset: '50%', stopColor: '#1E3A8A', stopOpacity: 0.1 }),
        h('stop', { offset: '100%', stopColor: '#050918', stopOpacity: 0 })
      )
    ),
    h(
      'g',
      { clipPath: 'url(#skyDomeClip)' },
      h('rect', { x: 0, y: 0, width: 800, height: 360, fill: 'url(#domeSkyGrad)' }),
      h('rect', { x: 0, y: 0, width: 800, height: 360, fill: 'url(#sunsetGrad)' }),
      h('rect', { x: 0, y: 0, width: 800, height: 360, fill: 'url(#sunriseGrad)' }),
      ...SVG_STARS.map((st, idx) =>
        h('circle', {
          key: `svg-star-${idx}`,
          cx: st.cx,
          cy: st.cy,
          r: st.r,
          fill: st.fill,
          opacity: st.opacity,
        })
      ),
      ...CONSTELLATIONS.map((c) =>
        h(
          'g',
          { key: c.name },
          ...c.edges.map(([a, b], idx) =>
            h('line', {
              key: `${c.name}-e-${idx}`,
              x1: c.stars[a][0],
              y1: c.stars[a][1],
              x2: c.stars[b][0],
              y2: c.stars[b][1],
              stroke: 'rgba(199, 210, 254, 0.34)',
              strokeWidth: '1',
            })
          ),
          ...c.stars.map(([x, y], idx) =>
            h('circle', {
              key: `${c.name}-s-${idx}`,
              cx: x,
              cy: y,
              r: '2',
              fill: '#EEF2FF',
              opacity: 0.92,
            })
          ),
          h(
            'text',
            {
              x: c.labelX,
              y: c.labelY,
              fill: 'rgba(199, 210, 254, 0.56)',
              fontSize: '10',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: '600',
              textAnchor: 'middle',
              letterSpacing: '0.6',
            },
            c.name
          )
        )
      ),
      h('path', {
        d: 'M 55 316 Q 400 46 745 316',
        fill: 'none',
        stroke: 'rgba(199,210,254,0.42)',
        strokeWidth: '1.5',
        strokeDasharray: '6 6',
      })
    ),
    h('path', {
      d: 'M 18 326 A 382 310 0 0 1 782 326',
      fill: 'none',
      stroke: 'rgba(125,211,252,0.32)',
      strokeWidth: '1.5',
    }),
    h('line', {
      x1: 18,
      y1: 326,
      x2: 782,
      y2: 326,
      stroke: 'rgba(255,255,255,0.22)',
      strokeWidth: '1',
    })
  );
}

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
          {Platform.OS === 'web' ? (
            renderWebSkyDomeSvg()
          ) : (
            <>
              <View style={styles.nativeDomeTint} />
              {NATIVE_STARS.map((st, idx) => (
                <View
                  key={`star-${idx}`}
                  style={[
                    styles.starDot,
                    { left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, borderRadius: st.s / 2 },
                  ]}
                />
              ))}
              {NATIVE_ECLIPTIC_DOTS.map((pt, idx) => (
                <View
                  key={`arc-${idx}`}
                  style={[styles.nativeArchDot, { left: `${pt.x}%`, top: `${pt.y}%` }]}
                />
              ))}
              <View style={styles.horizonLine} />
            </>
          )}

          {/* Subtle Ecliptic Label */}
          <Text style={styles.constellationHint}>✦ Ecliptic Path (Where Planets Travel)</Text>

          {/* Horizon Compass */}
          <Text style={styles.horizonWest}>W (Sunset)</Text>
          <Text style={styles.horizonSouth}>S (High Arc)</Text>
          <Text style={styles.horizonEast}>E (Sunrise)</Text>

          {/* Borderless Floating Planet Markers */}
          {positions.map((p) => {
            const isSel = p.id === selected.id;
            const pBase = planets.find((pl) => pl.id === p.id);
            const size = p.id === 'saturn' ? 46 : p.id === 'jupiter' ? 38 : 30;
            const webGlowStyle =
              Platform.OS === 'web' && isSel
                ? { filter: `drop-shadow(0 0 10px ${p.color})` }
                : undefined;
            return (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.markerWrap,
                  {
                    left: `${p.domeX * 100}%`,
                    top: `${p.domeY * 100}%`,
                    transform: [{ translateX: -38 }, { translateY: -(size / 2) }],
                    zIndex: isSel ? 20 : 10,
                  },
                ]}
                onPress={() => setSelectedId(p.id)}
                activeOpacity={0.85}
              >
                {pBase ? (
                  <Image
                    source={pBase.imageSource}
                    style={[
                      { width: size, height: size },
                      isSel && { transform: [{ scale: 1.16 }] },
                      webGlowStyle as any,
                    ]}
                    resizeMode="contain"
                  />
                ) : null}
                <View style={styles.markerLabel}>
                  <Text style={[styles.markerName, isSel && styles.markerNameSelected]}>
                    {p.name}
                  </Text>
                  <Text style={[styles.markerTime, { color: isSel ? COLORS.goldLight : p.color }]}>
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
  nativeDomeTint: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 34,
    backgroundColor: 'rgba(12, 23, 54, 0.55)',
  },
  starDot: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    opacity: 0.72,
  },
  nativeArchDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(199, 210, 254, 0.42)',
    marginLeft: -2,
    marginTop: -2,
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
  horizonLine: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 34,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  horizonWest: { position: 'absolute', bottom: 10, left: 18, color: COLORS.gold, fontSize: 12, fontWeight: '800' },
  horizonSouth: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    pointerEvents: 'none',
  },
  horizonEast: { position: 'absolute', bottom: 10, right: 18, color: COLORS.astronomy, fontSize: 12, fontWeight: '800' },
  markerWrap: {
    position: 'absolute',
    width: 76,
    alignItems: 'center',
    gap: 3,
  },
  markerLabel: {
    alignItems: 'center',
  },
  markerName: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textShadowColor: 'rgba(5, 9, 24, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  markerNameSelected: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  markerTime: {
    fontSize: 9,
    fontWeight: '700',
    textShadowColor: 'rgba(5, 9, 24, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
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
