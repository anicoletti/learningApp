import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import {
  AtmosphereGas,
  PLANET_MISSIONS,
  PlanetMission,
  evaluateBuiltPlanet,
} from '../data/astronomyLogic';

const DISTANCE_PRESETS = [0.4, 0.7, 1.0, 1.5, 5.2, 20.0];
const OCEAN_PRESETS = [0, 10, 45, 70, 95];
const GAS_OPTIONS: Array<{ id: AtmosphereGas; label: string; color: string }> = [
  { id: 'nitrogen', label: 'Nitrogen', color: '#64B5F6' },
  { id: 'oxygen', label: 'Oxygen', color: '#4ADE80' },
  { id: 'co2', label: 'CO2', color: '#FB923C' },
  { id: 'hydrogen', label: 'Hydrogen', color: '#F87171' },
  { id: 'helium', label: 'Helium', color: '#FDE047' },
  { id: 'methane', label: 'Methane', color: '#38BDF8' },
];

export default function Level4BuildPlanetScreen({ navigation }: any) {
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);

  const [distanceAU, setDistanceAU] = useState(1.0);
  const [gravityG, setGravityG] = useState(1.0);
  const [gases, setGases] = useState<AtmosphereGas[]>(['nitrogen', 'oxygen']);
  const [oceanPct, setOceanPct] = useState(70);
  const [discovered, setDiscovered] = useState<PlanetMission['id'][]>([]);

  const result = evaluateBuiltPlanet({ distanceAU, gravityG, gases, oceanPct });

  useEffect(() => {
    if (result.matchedMissionIds.length === 0) return;
    setDiscovered((prev) => {
      const next = Array.from(new Set([...prev, ...result.matchedMissionIds]));
      const stars = Math.min(3, Math.max(1, next.length >= 4 ? 3 : next.length >= 2 ? 2 : 1));
      recordLevelComplete('space-level-4', stars);
      return next;
    });
  }, [result.matchedMissionIds.join(',')]);

  const toggleGas = (gas: AtmosphereGas) => {
    setGases((prev) => (prev.includes(gas) ? prev.filter((g) => g !== gas) : [...prev, gas]));
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Live Planet Preview */}
        <View style={styles.previewCard}>
          <View style={[styles.orb, { backgroundColor: result.color, borderColor: result.habitable ? COLORS.success : COLORS.borderStrong }]}>
            <Text style={styles.orbEmoji}>{result.emoji}</Text>
          </View>
          <View style={styles.previewInfo}>
            <Text style={styles.classLabel}>{result.classification}</Text>
            <Text style={styles.nickLabel}>
              {result.nickname} • Similar to: {result.realWorldMatch}
            </Text>
            <Text style={styles.explainText}>{result.explanation}</Text>
            <View style={styles.meterWrap}>
              <Text style={styles.meterLabel}>Habitability: {result.habitabilityScore}%</Text>
              <View style={styles.meterTrack}>
                <View
                  style={[
                    styles.meterFill,
                    {
                      width: `${result.habitabilityScore}%`,
                      backgroundColor: result.habitabilityScore >= 75 ? COLORS.success : COLORS.gold,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controlsPanel}>
          <Text style={styles.controlTitle}>Distance from Sun (AU)</Text>
          <View style={styles.chipRow}>
            {DISTANCE_PRESETS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.chip, distanceAU === d && styles.chipActive]}
                onPress={() => setDistanceAU(d)}
              >
                <Text style={[styles.chipText, distanceAU === d && styles.chipTextActive]}>
                  {d} AU
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.controlTitle}>Surface Gravity: {gravityG.toFixed(1)}g</Text>
          <View style={styles.stepperRow}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setGravityG((g) => Math.max(0.3, Number((g - 0.3).toFixed(1))))}
            >
              <Text style={styles.stepBtnText}>- Lighter</Text>
            </TouchableOpacity>
            <Text style={styles.gravVal}>{gravityG.toFixed(1)}g</Text>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setGravityG((g) => Math.min(2.8, Number((g + 0.3).toFixed(1))))}
            >
              <Text style={styles.stepBtnText}>+ Heavier</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.controlTitle}>Atmosphere Gases</Text>
          <View style={styles.chipRow}>
            {GAS_OPTIONS.map((g) => {
              const active = gases.includes(g.id);
              return (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.chip, active && { backgroundColor: g.color, borderColor: g.color }]}
                  onPress={() => toggleGas(g.id)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{g.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.controlTitle}>Ocean Water Coverage</Text>
          <View style={styles.chipRow}>
            {OCEAN_PRESETS.map((pct) => (
              <TouchableOpacity
                key={pct}
                style={[styles.chip, oceanPct === pct && styles.chipActive]}
                onPress={() => setOceanPct(pct)}
              >
                <Text style={[styles.chipText, oceanPct === pct && styles.chipTextActive]}>
                  {pct}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 4 Discovery Missions */}
        <View style={styles.missionsPanel}>
          <Text style={styles.missionsHeader}>
            DISCOVERY MISSIONS ({discovered.length} / {PLANET_MISSIONS.length})
          </Text>
          <View style={styles.missionsGrid}>
            {PLANET_MISSIONS.map((m) => {
              const done = discovered.includes(m.id);
              return (
                <View key={m.id} style={[styles.missionCard, done && styles.missionDone]}>
                  <Text style={styles.missionTitle}>
                    {done ? '✓ ' : '🔒 '}
                    {m.title}
                  </Text>
                  <Text style={styles.missionGoal}>{m.goal}</Text>
                  <Text style={styles.missionHint}>Hint: {m.hint}</Text>
                </View>
              );
            })}
          </View>

          {discovered.length === PLANET_MISSIONS.length ? (
            <TouchableOpacity
              style={styles.allDoneBtn}
              onPress={() => navigation.navigate('SpaceHub')}
            >
              <Text style={styles.allDoneText}>★★★ All 4 Worlds Discovered! Back to Astronomy Hub</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  body: {
    padding: SPACING.xl,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.lg,
    paddingBottom: SPACING.xxl * 2,
  },
  previewCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    padding: SPACING.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.xl,
  },
  orb: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orbEmoji: { fontSize: 52 },
  previewInfo: { flex: 1, minWidth: 220, gap: 6 },
  classLabel: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900' },
  nickLabel: { color: COLORS.gold, fontSize: 13, fontWeight: '800' },
  explainText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 21 },
  meterWrap: { marginTop: 4, gap: 4 },
  meterLabel: { color: COLORS.textMuted, fontSize: 12, fontWeight: '800' },
  meterTrack: { height: 10, borderRadius: RADII.pill, backgroundColor: '#1E293B', overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: RADII.pill },
  controlsPanel: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  controlTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800', marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  chipActive: { backgroundColor: COLORS.astronomy, borderColor: COLORS.astronomy },
  chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  chipTextActive: { color: COLORS.textInverse },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  stepBtn: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  stepBtnText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  gravVal: { color: COLORS.gold, fontSize: 18, fontWeight: '900', minWidth: 50, textAlign: 'center' },
  missionsPanel: { gap: SPACING.md },
  missionsHeader: { color: COLORS.astronomy, fontSize: 13, fontWeight: '900', letterSpacing: 1.5 },
  missionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  missionCard: {
    flexGrow: 1,
    flexBasis: 200,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: 4,
  },
  missionDone: { borderColor: COLORS.success, backgroundColor: 'rgba(74, 222, 128, 0.12)' },
  missionTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  missionGoal: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 },
  missionHint: { color: COLORS.textMuted, fontSize: 11, fontStyle: 'italic', marginTop: 2 },
  allDoneBtn: {
    backgroundColor: COLORS.success,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  allDoneText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
});
