import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADII, SPACING, SolMascot } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { getAnatomyArcadeGame } from '../data/anatomyArcadeData';
import CutawayPipelineStage from '../components/anatomy/CutawayPipelineStage';
import ConveyorSorterStage from '../components/anatomy/ConveyorSorterStage';
import VesselRouterStage from '../components/anatomy/VesselRouterStage';
import BloodstreamExpressStage from '../components/anatomy/BloodstreamExpressStage';

export default function AnatomyArcadeScreen({ navigation, routeParams }: any) {
  const week: number = typeof routeParams?.week === 'number' ? routeParams.week : 5;
  const game = getAnatomyArcadeGame(week);
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);

  const [pipelineBuilt, setPipelineBuilt] = useState<string[]>([]);
  const [lastPlacedId, setLastPlacedId] = useState<string | null>(null);
  const [wrongPulseId, setWrongPulseId] = useState<string | null>(null);

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [lastMatchedOptionId, setLastMatchedOptionId] = useState<string | null>(null);
  const [wrongOptionId, setWrongOptionId] = useState<string | null>(null);
  const [advancing, setAdvancing] = useState(false);

  const [streak, setStreak] = useState(0);
  const [shield, setShield] = useState(100);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'hint' } | null>(null);
  const [won, setWon] = useState(false);

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (pulseTimerRef.current) {
      clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const shuffledSteps = useMemo(() => {
    if (!game?.steps) return [];
    // Deterministic scrambled order distinct from the true anatomical sequence
    return [...game.steps].sort((a, b) => a.label.localeCompare(b.label));
  }, [week]);

  if (!game) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>No arcade game configured for Week {week}.</Text>
          <TouchableOpacity style={styles.btnPrimary} onPress={() => navigation.navigate('AnatomyHub')}>
            <Text style={styles.btnPrimaryText}>Back to Anatomy Hub</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const resetGame = () => {
    clearTimers();
    setPipelineBuilt([]);
    setLastPlacedId(null);
    setWrongPulseId(null);
    setScenarioIdx(0);
    setLastMatchedOptionId(null);
    setWrongOptionId(null);
    setAdvancing(false);
    setStreak(0);
    setShield(100);
    setFeedback(null);
    setWon(false);
  };

  const handlePipelinePick = (stepId: string) => {
    if (!game.steps || won) return;
    const expected = game.steps[pipelineBuilt.length];
    if (!expected) return;

    if (stepId === expected.id) {
      const next = [...pipelineBuilt, stepId];
      setPipelineBuilt(next);
      setLastPlacedId(stepId);
      setWrongPulseId(null);
      setStreak((s) => s + 1);
      setFeedback({ text: `✓ Station ${next.length}: ${expected.label} locked in!`, tone: 'good' });

      if (next.length === game.steps.length) {
        recordAnatomyWeek(week, 3);
        advanceTimerRef.current = setTimeout(() => {
          setWon(true);
        }, 650);
      }
    } else {
      setWrongPulseId(stepId);
      setStreak(0);
      setFeedback({ text: `Not quite yet! Hint: ${expected.hint}`, tone: 'hint' });
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = setTimeout(() => setWrongPulseId(null), 500);
    }
  };

  const handleScenarioPick = (optionId: string) => {
    if (!game.scenarios || won || advancing) return;
    const current = game.scenarios[scenarioIdx];
    if (!current) return;

    if (optionId === current.answerId) {
      setAdvancing(true);
      setLastMatchedOptionId(optionId);
      setWrongOptionId(null);
      setStreak((s) => s + 1);
      setShield((sh) => Math.min(100, sh + 5));
      setFeedback({ text: `✓ Direct hit! ${current.shortLabel} routed cleanly!`, tone: 'good' });

      advanceTimerRef.current = setTimeout(() => {
        setLastMatchedOptionId(null);
        setAdvancing(false);
        if (scenarioIdx + 1 >= game.scenarios!.length) {
          setWon(true);
          recordAnatomyWeek(week, 3);
        } else {
          setScenarioIdx((i) => i + 1);
        }
      }, 540);
    } else {
      setWrongOptionId(optionId);
      setStreak(0);
      if (game.mechanic === 'checkpoint') {
        setShield((sh) => Math.max(20, sh - 15));
      }
      setFeedback({ text: `Hint: ${current.hint}`, tone: 'hint' });
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = setTimeout(() => setWrongOptionId(null), 480);
    }
  };

  const goNextWeek = () => {
    if (week < 12) {
      navigation.replace('AnatomyWeek', { week: week + 1 });
    } else {
      navigation.navigate('AnatomyHub');
    }
  };

  const totalSteps =
    game.mechanic === 'pipeline' ? game.steps?.length ?? 0 : game.scenarios?.length ?? 0;
  const doneSteps =
    game.mechanic === 'pipeline' ? pipelineBuilt.length : won ? totalSteps : scenarioIdx;

  return (
    <View style={styles.container}>
      {/* Centered Live Arcade HUD matching Weeks 1-4 polish */}
      <View style={styles.hudOuter}>
        <View style={styles.hudBar}>
          <View style={styles.hudLeft}>
            <Text style={[styles.hudTitle, { color: game.accent }]}>{game.title}</Text>
            <View style={styles.hudChip}>
              <Text style={styles.hudMeta}>
                Progress: {doneSteps}/{totalSteps}
              </Text>
            </View>
            {game.mechanic === 'checkpoint' ? (
              <View style={styles.shieldChip}>
                <Text style={styles.shieldText}>🛡️ Shield: {shield}%</Text>
              </View>
            ) : null}
            {streak > 1 ? (
              <View style={styles.streakChip}>
                <Text style={styles.streakBadge}>🔥 {streak}x Streak</Text>
              </View>
            ) : null}
          </View>
          <TouchableOpacity style={styles.resetBtn} onPress={resetGame} activeOpacity={0.8}>
            <Text style={styles.resetText}>↺ Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {feedback && game.stageType !== 'cutaway' ? (
        <View style={styles.feedbackOuter}>
          <View
            style={[
              styles.feedbackBar,
              feedback.tone === 'good' ? styles.feedbackGood : styles.feedbackHint,
            ]}
          >
            <Text style={styles.feedbackText}>{feedback.text}</Text>
          </View>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        {won ? (
          <View style={styles.winCard}>
            <SolMascot size="lg" variant="anatomy" />
            <Text style={styles.winTitle}>{game.title} Mastered!</Text>
            <Text style={styles.winStars}>★ ★ ★</Text>
            <Text style={styles.winDesc}>
              You earned 3 stars for Week {week} and completed every stage cleanly!
            </Text>
            <View style={styles.winButtons}>
              <TouchableOpacity style={styles.btnSecondary} onPress={resetGame} activeOpacity={0.85}>
                <Text style={styles.btnSecondaryText}>Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={goNextWeek} activeOpacity={0.85}>
                <Text style={styles.btnPrimaryText}>
                  {week < 12 ? `Next: Week ${week + 1} →` : 'Back to Anatomy Hub'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : game.stageType === 'cutaway' && game.steps ? (
          <CutawayPipelineStage
            game={game}
            steps={game.steps}
            shuffledTray={shuffledSteps}
            placedIds={pipelineBuilt}
            lastPlacedId={lastPlacedId}
            wrongPulseId={wrongPulseId}
            feedbackText={feedback?.text ?? null}
            feedbackTone={feedback?.tone ?? 'hint'}
            onPickStep={handlePipelinePick}
          />
        ) : game.stageType === 'conveyor' && game.options && game.scenarios ? (
          <ConveyorSorterStage
            game={game}
            options={game.options}
            scenarios={game.scenarios}
            scenarioIdx={scenarioIdx}
            lastMatchedOptionId={lastMatchedOptionId}
            wrongOptionId={wrongOptionId}
            onPickOption={handleScenarioPick}
          />
        ) : game.stageType === 'vessel' && game.options && game.scenarios ? (
          <VesselRouterStage
            game={game}
            options={game.options}
            scenarios={game.scenarios}
            scenarioIdx={scenarioIdx}
            shield={shield}
            lastMatchedOptionId={lastMatchedOptionId}
            wrongOptionId={wrongOptionId}
            onPickOption={handleScenarioPick}
          />
        ) : game.options && game.scenarios ? (
          <BloodstreamExpressStage
            game={game}
            options={game.options}
            scenarios={game.scenarios}
            scenarioIdx={scenarioIdx}
            lastMatchedOptionId={lastMatchedOptionId}
            wrongOptionId={wrongOptionId}
            onPickOption={handleScenarioPick}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  hudOuter: {
    width: '100%',
    backgroundColor: COLORS.bgTopBar,
    borderBottomWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
  },
  hudBar: {
    width: '100%',
    maxWidth: 960,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  hudLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  hudTitle: { fontSize: 16, fontWeight: '900' },
  hudChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  hudMeta: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  shieldChip: {
    backgroundColor: 'rgba(74, 222, 128, 0.14)',
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.45)',
  },
  shieldText: { color: COLORS.success, fontSize: 12, fontWeight: '800' },
  streakChip: {
    backgroundColor: 'rgba(251, 191, 36, 0.16)',
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.45)',
  },
  streakBadge: { color: COLORS.goldLight, fontSize: 12, fontWeight: '800' },
  resetBtn: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  resetText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  feedbackOuter: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  feedbackBar: {
    width: '100%',
    maxWidth: 960,
    paddingVertical: 8,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  feedbackGood: {
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    borderColor: 'rgba(74, 222, 128, 0.45)',
  },
  feedbackHint: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderColor: 'rgba(251, 191, 36, 0.45)',
  },
  feedbackText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  scrollBody: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl * 2,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.lg,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.lg,
    padding: SPACING.xl,
  },
  emptyText: { color: COLORS.textSecondary, fontSize: 16 },
  winCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.success,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  winTitle: { color: COLORS.textPrimary, fontSize: 26, fontWeight: '900', textAlign: 'center' },
  winStars: { color: COLORS.gold, fontSize: 36, letterSpacing: 6 },
  winDesc: { color: COLORS.textSecondary, fontSize: 15, textAlign: 'center', maxWidth: 460 },
  winButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.sm,
    justifyContent: 'center',
  },
  btnPrimary: {
    backgroundColor: COLORS.anatomy,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  btnPrimaryText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  btnSecondary: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  btnSecondaryText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
});
