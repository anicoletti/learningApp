import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { getAnatomyArcadeGame } from '../data/anatomyArcadeData';

export default function AnatomyArcadeScreen({ navigation, routeParams }: any) {
  const week: number = typeof routeParams?.week === 'number' ? routeParams.week : 5;
  const game = getAnatomyArcadeGame(week);
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);

  const [pipelineBuilt, setPipelineBuilt] = useState<string[]>([]);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [shield, setShield] = useState(100);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'hint' } | null>(null);
  const [won, setWon] = useState(false);

  const shuffledSteps = useMemo(() => {
    if (!game?.steps) return [];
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
    setPipelineBuilt([]);
    setScenarioIdx(0);
    setStreak(0);
    setShield(100);
    setFeedback(null);
    setWon(false);
  };

  const handlePipelinePick = (stepId: string) => {
    if (!game.steps || won) return;
    const expected = game.steps[pipelineBuilt.length];
    if (stepId === expected.id) {
      const next = [...pipelineBuilt, stepId];
      setPipelineBuilt(next);
      setFeedback({ text: `✓ Station ${next.length}: ${expected.label}!`, tone: 'good' });
      if (next.length === game.steps.length) {
        setWon(true);
        recordAnatomyWeek(week, 3);
      }
    } else {
      setFeedback({ text: `Not quite yet! Hint: ${expected.hint}`, tone: 'hint' });
      setStreak(0);
    }
  };

  const handleScenarioPick = (optionId: string) => {
    if (!game.scenarios || won) return;
    const current = game.scenarios[scenarioIdx];
    if (optionId === current.answerId) {
      setStreak((s) => s + 1);
      setShield((sh) => Math.min(100, sh + 5));
      setFeedback({ text: '✓ Direct match! Great job!', tone: 'good' });
      if (scenarioIdx + 1 >= game.scenarios.length) {
        setWon(true);
        recordAnatomyWeek(week, 3);
      } else {
        setScenarioIdx((i) => i + 1);
      }
    } else {
      setStreak(0);
      if (game.mechanic === 'checkpoint') {
        setShield((sh) => Math.max(20, sh - 15));
      }
      setFeedback({ text: `Hint: ${current.hint}`, tone: 'hint' });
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
  const doneSteps = game.mechanic === 'pipeline' ? pipelineBuilt.length : won ? totalSteps : scenarioIdx;

  return (
    <View style={styles.container}>
      {/* Live Arcade HUD */}
      <View style={styles.hudBar}>
        <View style={styles.hudLeft}>
          <Text style={[styles.hudTitle, { color: game.accent }]}>{game.title}</Text>
          <Text style={styles.hudMeta}>
            Progress: {doneSteps}/{totalSteps}
          </Text>
          {game.mechanic === 'checkpoint' ? (
            <Text style={styles.shieldText}>🛡️ Shield: {shield}%</Text>
          ) : null}
          {streak > 1 ? <Text style={styles.streakBadge}>🔥 {streak} Streak</Text> : null}
        </View>
        <TouchableOpacity style={styles.resetBtn} onPress={resetGame}>
          <Text style={styles.resetText}>↺ Reset</Text>
        </TouchableOpacity>
      </View>

      {feedback ? (
        <View
          style={[
            styles.feedbackBar,
            feedback.tone === 'good' ? styles.feedbackGood : styles.feedbackHint,
          ]}
        >
          <Text style={styles.feedbackText}>{feedback.text}</Text>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={styles.instructions}>{game.instructions}</Text>

        {/* Visual progress track */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${totalSteps > 0 ? (doneSteps / totalSteps) * 100 : 0}%`,
                backgroundColor: game.accent,
              },
            ]}
          />
        </View>

        {game.mechanic === 'pipeline' && game.steps ? (
          <View style={styles.pipelineWrap}>
            <Text style={styles.subHeader}>BUILT PATH</Text>
            <View style={styles.trackRow}>
              {game.steps.map((step, i) => {
                const filled = pipelineBuilt.includes(step.id);
                const isNext = i === pipelineBuilt.length;
                return (
                  <View
                    key={step.id}
                    style={[
                      styles.pipeSlot,
                      filled && { borderColor: step.color, backgroundColor: 'rgba(74, 222, 128, 0.14)' },
                      isNext && { borderColor: game.accent, borderStyle: 'solid' },
                    ]}
                  >
                    <Text style={styles.pipeNum}>#{i + 1}</Text>
                    <Text style={styles.pipeIcon}>{filled ? step.icon : '⬜'}</Text>
                    <Text style={styles.pipeLabel}>{filled ? step.label : 'Next?'}</Text>
                  </View>
                );
              })}
            </View>

            <Text style={styles.subHeader}>TAP THE NEXT STATION</Text>
            <View style={styles.optionsGrid}>
              {shuffledSteps
                .filter((s) => !pipelineBuilt.includes(s.id))
                .map((step) => (
                  <TouchableOpacity
                    key={step.id}
                    style={[styles.choiceCard, { borderColor: step.color }]}
                    onPress={() => handlePipelinePick(step.id)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.choiceIcon}>{step.icon}</Text>
                    <Text style={styles.choiceLabel}>{step.label}</Text>
                  </TouchableOpacity>
                ))}
            </View>
          </View>
        ) : game.scenarios && game.options ? (
          <View style={styles.dispatchWrap}>
            <View style={[styles.promptCard, { borderColor: game.accent }]}>
              <Text style={[styles.promptTag, { color: game.accent }]}>
                {game.mechanic === 'checkpoint' ? 'ALERT MISSION' : 'INCOMING CARD'} #{scenarioIdx + 1}
              </Text>
              <Text style={styles.promptText}>
                {game.scenarios[scenarioIdx]?.prompt}
              </Text>
            </View>

            <Text style={styles.subHeader}>
              {game.mechanic === 'checkpoint' ? 'ACTIVATE DEFENDER' : 'ROUTE TO MATCHING PART'}
            </Text>
            <View style={styles.optionsGrid}>
              {game.options.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.choiceCard, { borderColor: opt.color }]}
                  onPress={() => handleScenarioPick(opt.id)}
                  activeOpacity={0.85}
                  disabled={won}
                >
                  <Text style={styles.choiceIcon}>{opt.icon}</Text>
                  <Text style={styles.choiceLabel}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        {won ? (
          <View style={styles.winCard}>
            <Text style={styles.winStars}>★★★</Text>
            <Text style={styles.winTitle}>{game.title} Complete!</Text>
            <Text style={styles.winDesc}>
              You mastered Week {week} and earned 3 shiny stars!
            </Text>
            <View style={styles.winBtns}>
              <TouchableOpacity style={styles.btnSecondary} onPress={resetGame}>
                <Text style={styles.btnSecondaryText}>Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => navigation.goBack()}
              >
                <Text style={styles.btnSecondaryText}>Back to Lesson</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={goNextWeek}>
                <Text style={styles.btnPrimaryText}>
                  {week < 12 ? `Week ${week + 1} →` : 'Anatomy Hub'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  emptyBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: SPACING.md, padding: SPACING.xl },
  emptyText: { color: COLORS.textPrimary, fontSize: 16, textAlign: 'center' },
  hudBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  hudLeft: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.md },
  hudTitle: { fontSize: 16, fontWeight: '900' },
  hudMeta: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  shieldText: { color: COLORS.astronomy, fontSize: 13, fontWeight: '800' },
  streakBadge: { color: COLORS.gold, fontSize: 13, fontWeight: '900' },
  resetBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  resetText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  feedbackBar: { paddingHorizontal: SPACING.lg, paddingVertical: 8, borderBottomWidth: 1 },
  feedbackGood: { backgroundColor: 'rgba(74, 222, 128, 0.14)', borderBottomColor: COLORS.success },
  feedbackHint: { backgroundColor: 'rgba(251, 191, 36, 0.14)', borderBottomColor: COLORS.gold },
  feedbackText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  body: {
    padding: SPACING.xl,
    maxWidth: 880,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.lg,
    paddingBottom: SPACING.xxl * 2,
  },
  instructions: { color: COLORS.textSecondary, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  progressTrack: { height: 10, borderRadius: RADII.pill, backgroundColor: '#1E293B', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: RADII.pill },
  subHeader: { color: COLORS.textMuted, fontSize: 12, fontWeight: '900', letterSpacing: 1.4, marginTop: 4 },
  pipelineWrap: { gap: SPACING.md },
  trackRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  pipeSlot: {
    flexGrow: 1,
    flexBasis: 110,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.borderSubtle,
    borderRadius: RADII.md,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 4,
  },
  pipeNum: { color: COLORS.textMuted, fontSize: 11, fontWeight: '800' },
  pipeIcon: { fontSize: 26 },
  pipeLabel: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800', textAlign: 'center' },
  dispatchWrap: { gap: SPACING.md },
  promptCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  promptTag: { fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  promptText: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '800', textAlign: 'center', lineHeight: 30 },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  choiceCard: {
    flexGrow: 1,
    flexBasis: 145,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 2,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 6,
  },
  choiceIcon: { fontSize: 30 },
  choiceLabel: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800', textAlign: 'center' },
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
  winTitle: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  winDesc: { color: COLORS.textSecondary, fontSize: 15, textAlign: 'center' },
  winBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, justifyContent: 'center' },
  btnSecondary: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  btnSecondaryText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  btnPrimary: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  btnPrimaryText: { color: COLORS.textInverse, fontSize: 14, fontWeight: '900' },
});
