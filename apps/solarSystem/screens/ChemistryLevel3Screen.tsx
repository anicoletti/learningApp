import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { ATOM_TARGETS, evaluateAtom, matchesAtomTarget } from '../data/elementsData';

function electronCoords(count: number, radius: number, center: number) {
  const pts: Array<{ left: number; top: number }> = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
    pts.push({
      left: center + Math.cos(angle) * radius - 7,
      top: center + Math.sin(angle) * radius - 7,
    });
  }
  return pts;
}

export default function ChemistryLevel3Screen({ navigation }: any) {
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);
  const [targetIdx, setTargetIdx] = useState(0);
  const [protons, setProtons] = useState(1);
  const [neutrons, setNeutrons] = useState(0);
  const [electrons, setElectrons] = useState(1);
  const [completed, setCompleted] = useState<string[]>([]);

  const target = ATOM_TARGETS[targetIdx] ?? ATOM_TARGETS[0];
  const info = evaluateAtom(protons, neutrons, electrons);
  const matched = matchesAtomTarget(target, protons, neutrons, electrons);

  const innerElectrons = Math.min(2, electrons);
  const outerElectrons = Math.max(0, electrons - 2);
  const innerPts = electronCoords(innerElectrons, 54, 110);
  const outerPts = electronCoords(outerElectrons, 92, 110);

  const handleLockIn = () => {
    if (!matched) return;
    const nextCompleted = Array.from(new Set([...completed, target.symbol]));
    setCompleted(nextCompleted);
    const stars = nextCompleted.length >= 6 ? 3 : nextCompleted.length >= 3 ? 2 : 1;
    recordLevelComplete('chem-level-3', stars);
    if (targetIdx + 1 < ATOM_TARGETS.length) {
      setTargetIdx((i) => i + 1);
      setProtons(1);
      setNeutrons(0);
      setElectrons(1);
    }
  };

  const allDone = completed.length === ATOM_TARGETS.length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.targetBanner}>
          <Text style={styles.targetLabel}>
            ATOM TARGET ({completed.length}/{ATOM_TARGETS.length})
          </Text>
          <Text style={styles.targetTitle}>
            Build {target.name} ({target.symbol})
          </Text>
          <Text style={styles.targetHint}>{target.hint}</Text>
        </View>

        {/* Cross-platform Bohr Model Diagram */}
        <View style={styles.diagramRow}>
          <View style={styles.bohrBox}>
            <View style={styles.outerShell} />
            <View style={styles.innerShell} />
            <View style={styles.nucleus}>
              <Text style={styles.nucleusText}>
                {protons}p+{'\n'}
                {neutrons}n0
              </Text>
            </View>
            {innerPts.map((pt, i) => (
              <View key={`in-${i}`} style={[styles.electronDot, { left: pt.left, top: pt.top }]} />
            ))}
            {outerPts.map((pt, i) => (
              <View key={`out-${i}`} style={[styles.electronDot, { left: pt.left, top: pt.top }]} />
            ))}
          </View>

          <View style={styles.readoutCard}>
            <Text style={styles.readoutElement}>
              {info.element ? `${info.element.name} (${info.element.symbol})` : 'Unknown Atom'}
            </Text>
            <Text style={styles.readoutLine}>
              Net Charge: {info.charge > 0 ? `+${info.charge}` : info.charge}{' '}
              {info.isNeutral ? '(Neutral)' : '(Ion)'}
            </Text>
            <Text style={[styles.readoutLine, { color: info.isStable ? COLORS.success : COLORS.gold }]}>
              Nucleus: {info.isStable ? 'Balanced / Stable' : 'Needs more or fewer neutrons'}
            </Text>
            <Text style={styles.readoutLine}>
              Atomic Number: {protons} • Mass: {protons + neutrons}
            </Text>
          </View>
        </View>

        {/* Particle Controls */}
        <View style={styles.controlsGrid}>
          {[
            { label: 'Protons (+)', color: '#F87171', val: protons, set: setProtons, min: 1, max: 10 },
            { label: 'Neutrons (0)', color: '#94A3B8', val: neutrons, set: setNeutrons, min: 0, max: 12 },
            { label: 'Electrons (-)', color: '#38BDF8', val: electrons, set: setElectrons, min: 0, max: 10 },
          ].map((ctrl) => (
            <View key={ctrl.label} style={[styles.ctrlCard, { borderColor: ctrl.color }]}>
              <Text style={[styles.ctrlLabel, { color: ctrl.color }]}>{ctrl.label}</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => ctrl.set((v) => Math.max(ctrl.min, v - 1))}
                >
                  <Text style={styles.stepText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.stepVal}>{ctrl.val}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => ctrl.set((v) => Math.min(ctrl.max, v + 1))}
                >
                  <Text style={styles.stepText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {allDone ? (
          <View style={styles.winCard}>
            <Text style={styles.winStars}>★★★</Text>
            <Text style={styles.winTitle}>All 6 Atoms Built!</Text>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => navigation.replace('ChemistryLevel4')}
            >
              <Text style={styles.btnPrimaryText}>Level 4: Chemistry Lab →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.lockBtn, matched ? styles.lockReady : styles.lockDisabled]}
            disabled={!matched}
            onPress={handleLockIn}
          >
            <Text style={[styles.lockText, matched && { color: COLORS.textInverse }]}>
              {matched
                ? `✓ Lock In ${target.name} Atom!`
                : `Match ${target.protons}p, ${target.neutrons}n, ${target.electrons}e to continue`}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  body: {
    padding: SPACING.xl,
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.lg,
    paddingBottom: SPACING.xxl * 2,
  },
  targetBanner: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.chemistry,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 4,
  },
  targetLabel: { color: COLORS.chemistry, fontSize: 12, fontWeight: '900', letterSpacing: 1.4 },
  targetTitle: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900' },
  targetHint: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' },
  diagramRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xl,
  },
  bohrBox: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#060918',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerShell: {
    position: 'absolute',
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(56, 189, 248, 0.45)',
  },
  innerShell: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.65)',
  },
  nucleus: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(248, 113, 113, 0.88)',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nucleusText: { color: '#FFFFFF', fontSize: 11, fontWeight: '900', textAlign: 'center' },
  electronDot: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#38BDF8',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  readoutCard: {
    flex: 1,
    minWidth: 220,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xl,
    gap: 8,
  },
  readoutElement: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '900' },
  readoutLine: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '700' },
  controlsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  ctrlCard: {
    flexGrow: 1,
    flexBasis: 170,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 2,
    padding: SPACING.md,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  ctrlLabel: { fontSize: 14, fontWeight: '900' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '900' },
  stepVal: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '900', minWidth: 32, textAlign: 'center' },
  lockBtn: { paddingVertical: 15, borderRadius: RADII.pill, alignItems: 'center' },
  lockReady: { backgroundColor: COLORS.success },
  lockDisabled: { backgroundColor: COLORS.bgSurfaceElevated, borderWidth: 1, borderColor: COLORS.borderSubtle },
  lockText: { color: COLORS.textMuted, fontSize: 15, fontWeight: '900' },
  winCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.success,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  winStars: { color: COLORS.gold, fontSize: 38, letterSpacing: 6 },
  winTitle: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900' },
  btnPrimary: {
    backgroundColor: COLORS.chemistry,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  btnPrimaryText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
});
