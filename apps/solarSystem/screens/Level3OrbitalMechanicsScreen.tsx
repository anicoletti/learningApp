import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore, calculateQuizStars } from 'core-logic';
import {
  ORBITAL_DATA,
  ORBITAL_CHALLENGES,
  computePlanetAge,
  computeLightTravelLabel,
} from '../data/astronomyLogic';

export default function Level3OrbitalMechanicsScreen({ navigation }: any) {
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);
  const [mode, setMode] = useState<'sim' | 'quiz'>('sim');
  const [playing, setPlaying] = useState(true);
  const [speedMult, setSpeedMult] = useState<1 | 3 | 6>(3);
  const [simDays, setSimDays] = useState(0);
  const [earthAge, setEarthAge] = useState(9);

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (mode !== 'sim' || !playing) return;
    const id = setInterval(() => {
      setSimDays((d) => d + 1.5 * speedMult);
    }, 50);
    return () => clearInterval(id);
  }, [mode, playing, speedMult]);

  const currentQ = ORBITAL_CHALLENGES[qIndex] ?? ORBITAL_CHALLENGES[0];

  const handleAnswer = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === currentQ.correctAnswer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 >= ORBITAL_CHALLENGES.length) {
      const stars = Math.max(1, calculateQuizStars(score, ORBITAL_CHALLENGES.length));
      recordLevelComplete('space-level-3', stars);
      setFinished(true);
    } else {
      setQIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const resetQuiz = () => {
    setQIndex(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.modeBar}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'sim' && styles.modeBtnActive]}
          onPress={() => setMode('sim')}
        >
          <Text style={[styles.modeText, mode === 'sim' && styles.modeTextActive]}>
            🛰️ Orbit Simulator
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'quiz' && styles.modeBtnActive]}
          onPress={() => setMode('quiz')}
        >
          <Text style={[styles.modeText, mode === 'quiz' && styles.modeTextActive]}>
            🎯 Orbital Quiz ({ORBITAL_CHALLENGES.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {mode === 'sim' ? (
          <View style={styles.simWrap}>
            <View style={styles.panel}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Live Orbital Race</Text>
                <Text style={styles.dayCounter}>Earth Days: {Math.floor(simDays)}</Text>
              </View>
              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={[styles.ctrlPill, playing && styles.ctrlPillActive]}
                  onPress={() => setPlaying((p) => !p)}
                >
                  <Text style={[styles.ctrlText, playing && styles.ctrlTextActive]}>
                    {playing ? '⏸ Pause' : '▶ Play'}
                  </Text>
                </TouchableOpacity>
                {([1, 3, 6] as const).map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[styles.ctrlPill, speedMult === m && styles.ctrlPillActive]}
                    onPress={() => setSpeedMult(m)}
                  >
                    <Text style={[styles.ctrlText, speedMult === m && styles.ctrlTextActive]}>
                      {m}x
                    </Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={styles.ctrlPill} onPress={() => setSimDays(0)}>
                  <Text style={styles.ctrlText}>↺</Text>
                </TouchableOpacity>
              </View>

              {ORBITAL_DATA.slice(0, 6).map((p) => {
                const progressPct = ((simDays % p.orbitDays) / p.orbitDays) * 100;
                const laps = Math.floor(simDays / p.orbitDays);
                return (
                  <View key={p.id} style={styles.trackRow}>
                    <View style={styles.trackLabelRow}>
                      <Text style={[styles.planetLabel, { color: p.color }]}>{p.name}</Text>
                      <Text style={styles.trackMeta}>
                        {p.orbitalSpeedKmS} km/s • {laps} orbit{laps === 1 ? '' : 's'}
                      </Text>
                    </View>
                    <View style={styles.trackBar}>
                      <View
                        style={[
                          styles.planetDot,
                          { left: `${Math.min(96, progressPct)}%`, backgroundColor: p.color },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Your Age on Each Planet */}
            <View style={styles.panel}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Your Age on Each Planet</Text>
                <View style={styles.ageStepper}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setEarthAge((a) => Math.max(1, a - 1))}
                  >
                    <Text style={styles.stepText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.ageVal}>{earthAge} yrs</Text>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setEarthAge((a) => Math.min(99, a + 1))}
                  >
                    <Text style={styles.stepText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.ageGrid}>
                {ORBITAL_DATA.map((p) => (
                  <View key={p.id} style={styles.ageTile}>
                    <Text style={[styles.agePlanet, { color: p.color }]}>{p.name}</Text>
                    <Text style={styles.ageNumber}>{computePlanetAge(earthAge, p.orbitDays)}</Text>
                    <Text style={styles.ageUnit}>local yrs</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Light Travel Time & Moons */}
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Light Travel Time from the Sun & Moons</Text>
              {ORBITAL_DATA.map((p) => (
                <View key={p.id} style={styles.lightRow}>
                  <Text style={styles.lightName}>{p.name}</Text>
                  <View style={styles.lightTrack}>
                    <View
                      style={[
                        styles.lightFill,
                        {
                          width: `${Math.max(4, Math.min(100, (p.lightMinutes / 330) * 100))}%`,
                          backgroundColor: p.color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.lightMeta}>
                    {computeLightTravelLabel(p.lightMinutes)} • 🌙 {p.moons}
                  </Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.ctaBtn} onPress={() => setMode('quiz')}>
              <Text style={styles.ctaBtnText}>Take Orbital Quiz to Earn Stars →</Text>
            </TouchableOpacity>
          </View>
        ) : finished ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultStars}>
              {'★'.repeat(Math.max(1, calculateQuizStars(score, ORBITAL_CHALLENGES.length)))}
              {'☆'.repeat(3 - Math.max(1, calculateQuizStars(score, ORBITAL_CHALLENGES.length)))}
            </Text>
            <Text style={styles.resultTitle}>Level 3 Complete!</Text>
            <Text style={styles.resultText}>
              You answered {score} of {ORBITAL_CHALLENGES.length} orbital challenges correctly!
            </Text>
            <View style={styles.controlsRow}>
              <TouchableOpacity style={styles.ctrlPill} onPress={resetQuiz}>
                <Text style={styles.ctrlText}>Retry Quiz</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ctaBtn}
                onPress={() => navigation.replace('Level4BuildPlanet')}
              >
                <Text style={styles.ctaBtnText}>Level 4: Build a Planet →</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.panel}>
            <View style={styles.panelHeader}>
              <Text style={styles.dayCounter}>
                Question {qIndex + 1} / {ORBITAL_CHALLENGES.length}
              </Text>
              <Text style={styles.scoreText}>Score: {score}</Text>
            </View>
            <Text style={styles.quizQ}>{currentQ.question}</Text>
            <View style={styles.quizOpts}>
              {currentQ.options.map((opt) => {
                const isRight = opt === currentQ.correctAnswer;
                const isSelected = picked === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    style={[
                      styles.quizOpt,
                      picked && isRight && styles.optGood,
                      isSelected && !isRight && styles.optBad,
                    ]}
                    disabled={Boolean(picked)}
                    onPress={() => handleAnswer(opt)}
                  >
                    <Text style={styles.quizOptText}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {picked ? (
              <View style={styles.explainBox}>
                <Text style={styles.explainText}>{currentQ.explanation}</Text>
                <TouchableOpacity style={styles.ctaBtn} onPress={handleNext}>
                  <Text style={styles.ctaBtnText}>
                    {qIndex + 1 >= ORBITAL_CHALLENGES.length ? 'Finish →' : 'Next →'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  modeBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  modeBtn: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  modeBtnActive: { backgroundColor: COLORS.astronomy, borderColor: COLORS.astronomy },
  modeText: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '800' },
  modeTextActive: { color: COLORS.textInverse },
  body: {
    padding: SPACING.xl,
    maxWidth: 880,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: SPACING.xxl * 2,
  },
  simWrap: { gap: SPACING.lg },
  panel: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: SPACING.sm },
  panelTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },
  dayCounter: { color: COLORS.astronomy, fontSize: 13, fontWeight: '800' },
  scoreText: { color: COLORS.gold, fontSize: 14, fontWeight: '900' },
  controlsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, alignItems: 'center' },
  ctrlPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  ctrlPillActive: { backgroundColor: COLORS.astronomy, borderColor: COLORS.astronomy },
  ctrlText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  ctrlTextActive: { color: COLORS.textInverse },
  trackRow: { gap: 4 },
  trackLabelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  planetLabel: { fontSize: 13, fontWeight: '800' },
  trackMeta: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600' },
  trackBar: { height: 14, borderRadius: RADII.pill, backgroundColor: '#1E293B', position: 'relative', justifyContent: 'center' },
  planetDot: { position: 'absolute', width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#FFFFFF' },
  ageStepper: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.astronomy, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: COLORS.textInverse, fontSize: 18, fontWeight: '900' },
  ageVal: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '900', minWidth: 56, textAlign: 'center' },
  ageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  ageTile: {
    flexGrow: 1,
    flexBasis: 105,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  agePlanet: { fontSize: 12, fontWeight: '800' },
  ageNumber: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '900', marginVertical: 2 },
  ageUnit: { color: COLORS.textMuted, fontSize: 11 },
  lightRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  lightName: { color: COLORS.textPrimary, width: 70, fontSize: 13, fontWeight: '700' },
  lightTrack: { flex: 1, height: 10, borderRadius: RADII.pill, backgroundColor: '#1E293B', overflow: 'hidden' },
  lightFill: { height: '100%', borderRadius: RADII.pill },
  lightMeta: { color: COLORS.textSecondary, width: 118, fontSize: 11, fontWeight: '700', textAlign: 'right' },
  ctaBtn: {
    backgroundColor: COLORS.gold,
    paddingVertical: 13,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  ctaBtnText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
  quizQ: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '800', lineHeight: 28 },
  quizOpts: { gap: SPACING.sm },
  quizOpt: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.lg,
  },
  optGood: { borderColor: COLORS.success, backgroundColor: 'rgba(74, 222, 128, 0.2)' },
  optBad: { borderColor: COLORS.danger, backgroundColor: 'rgba(248, 113, 113, 0.2)' },
  quizOptText: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' },
  explainBox: { gap: SPACING.md, paddingTop: SPACING.sm, alignItems: 'center' },
  explainText: { color: COLORS.goldLight, fontSize: 14, textAlign: 'center', lineHeight: 21 },
  resultCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.gold,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  resultStars: { color: COLORS.gold, fontSize: 40, letterSpacing: 6 },
  resultTitle: { color: COLORS.textPrimary, fontSize: 26, fontWeight: '900' },
  resultText: { color: COLORS.textSecondary, fontSize: 16, textAlign: 'center' },
});
