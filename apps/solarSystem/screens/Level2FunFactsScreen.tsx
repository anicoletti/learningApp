import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore, calculateQuizStars } from 'core-logic';
import { PLANET_FACT_CARDS } from '../data/astronomyLogic';

const ROUND_COUNT = 8;

export default function Level2FunFactsScreen({ navigation }: any) {
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);
  const [mode, setMode] = useState<'flashcards' | 'match'>('flashcards');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const challengeCards = useMemo(() => PLANET_FACT_CARDS.slice(0, ROUND_COUNT), []);
  const currentChallenge = challengeCards[roundIdx] ?? challengeCards[0];

  const options = useMemo(() => {
    const wrong = PLANET_FACT_CARDS.filter((c) => c.planetId !== currentChallenge.planetId)
      .slice((roundIdx * 2) % 6, ((roundIdx * 2) % 6) + 3);
    const list = [currentChallenge, ...wrong];
    return list.sort((a, b) => a.planetName.localeCompare(b.planetName));
  }, [roundIdx, currentChallenge]);

  const card = PLANET_FACT_CARDS[cardIndex];

  const handlePick = (planetId: string) => {
    if (pickedId) return;
    setPickedId(planetId);
    if (planetId === currentChallenge.planetId) {
      setScore((s) => s + 1);
    }
  };

  const handleNextRound = () => {
    if (roundIdx + 1 >= ROUND_COUNT) {
      const stars = calculateQuizStars(score, ROUND_COUNT);
      recordLevelComplete('space-level-2', Math.max(1, stars));
      setFinished(true);
    } else {
      setRoundIdx((i) => i + 1);
      setPickedId(null);
    }
  };

  const restartMatch = () => {
    setRoundIdx(0);
    setScore(0);
    setPickedId(null);
    setFinished(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.modeBar}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'flashcards' && styles.modeBtnActive]}
          onPress={() => setMode('flashcards')}
        >
          <Text style={[styles.modeText, mode === 'flashcards' && styles.modeTextActive]}>
            🃏 Flashcards
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'match' && styles.modeBtnActive]}
          onPress={() => setMode('match')}
        >
          <Text style={[styles.modeText, mode === 'match' && styles.modeTextActive]}>
            🎯 Fact Match ({ROUND_COUNT})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {mode === 'flashcards' ? (
          <View style={styles.cardStage}>
            <Text style={styles.progressLabel}>
              Card {cardIndex + 1} of {PLANET_FACT_CARDS.length}
            </Text>

            <TouchableOpacity
              style={[styles.flashcard, flipped && styles.flashcardFlipped]}
              onPress={() => setFlipped((f) => !f)}
              activeOpacity={0.9}
            >
              <Text style={styles.flashBadge}>{flipped ? 'PLANET REVEAL' : 'WHO AM I?'}</Text>
              {flipped ? (
                <>
                  <Text style={styles.flashIcon}>{card.icon}</Text>
                  <Text style={styles.flashPlanet}>{card.planetName}</Text>
                  <Text style={styles.flashDetail}>{card.detail}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.flashIcon}>❓</Text>
                  <Text style={styles.flashClue}>{card.clue}</Text>
                  <Text style={styles.tapHint}>Tap card to flip!</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.navRow}>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i - 1 + PLANET_FACT_CARDS.length) % PLANET_FACT_CARDS.length);
                }}
              >
                <Text style={styles.navBtnText}>‹ Previous</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.navBtn, styles.navBtnPrimary]}
                onPress={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i + 1) % PLANET_FACT_CARDS.length);
                }}
              >
                <Text style={styles.navBtnPrimaryText}>Next Card ›</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : finished ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultStars}>
              {'★'.repeat(Math.max(1, calculateQuizStars(score, ROUND_COUNT)))}
              {'☆'.repeat(3 - Math.max(1, calculateQuizStars(score, ROUND_COUNT)))}
            </Text>
            <Text style={styles.resultTitle}>Level 2 Complete!</Text>
            <Text style={styles.resultText}>
              You matched {score} of {ROUND_COUNT} planet facts!
            </Text>
            <View style={styles.navRow}>
              <TouchableOpacity style={styles.navBtn} onPress={restartMatch}>
                <Text style={styles.navBtnText}>Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.navBtn, styles.navBtnPrimary]}
                onPress={() => navigation.replace('Level3OrbitalMechanics')}
              >
                <Text style={styles.navBtnPrimaryText}>Level 3 →</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.matchStage}>
            <View style={styles.hudRow}>
              <Text style={styles.progressLabel}>
                Clue {roundIdx + 1} / {ROUND_COUNT}
              </Text>
              <Text style={styles.scoreLabel}>Score: {score}</Text>
            </View>

            <View style={styles.clueCard}>
              <Text style={styles.clueTag}>WHICH WORLD IS THIS?</Text>
              <Text style={styles.clueText}>{currentChallenge.clue}</Text>
            </View>

            <View style={styles.optionsGrid}>
              {options.map((opt) => {
                const isPicked = pickedId === opt.planetId;
                const isCorrect = opt.planetId === currentChallenge.planetId;
                const showCorrect = Boolean(pickedId) && isCorrect;
                const showWrong = isPicked && !isCorrect;
                return (
                  <TouchableOpacity
                    key={opt.planetId}
                    style={[
                      styles.optionBtn,
                      showCorrect && styles.optionCorrect,
                      showWrong && styles.optionWrong,
                    ]}
                    onPress={() => handlePick(opt.planetId)}
                    activeOpacity={0.85}
                    disabled={Boolean(pickedId)}
                  >
                    <Text style={styles.optionIcon}>{opt.icon}</Text>
                    <Text style={styles.optionLabel}>{opt.planetName}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {pickedId ? (
              <View style={styles.explainCard}>
                <Text style={styles.explainTitle}>
                  {pickedId === currentChallenge.planetId ? '✓ Correct!' : `Not quite - it is ${currentChallenge.planetName}!`}
                </Text>
                <Text style={styles.explainText}>{currentChallenge.detail}</Text>
                <TouchableOpacity style={styles.nextRoundBtn} onPress={handleNextRound}>
                  <Text style={styles.nextRoundText}>
                    {roundIdx + 1 >= ROUND_COUNT ? 'See Results →' : 'Next Clue →'}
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
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: SPACING.xxl * 2,
  },
  cardStage: { gap: SPACING.lg, alignItems: 'center' },
  progressLabel: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '800' },
  scoreLabel: { color: COLORS.gold, fontSize: 15, fontWeight: '900' },
  flashcard: {
    width: '100%',
    minHeight: 280,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.astronomy,
    padding: SPACING.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  flashcardFlipped: { borderColor: COLORS.gold, backgroundColor: 'rgba(251, 191, 36, 0.1)' },
  flashBadge: { color: COLORS.gold, fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  flashIcon: { fontSize: 58 },
  flashClue: { color: COLORS.textPrimary, fontSize: 21, fontWeight: '800', textAlign: 'center', lineHeight: 30 },
  flashPlanet: { color: COLORS.textPrimary, fontSize: 30, fontWeight: '900' },
  flashDetail: { color: COLORS.textSecondary, fontSize: 16, textAlign: 'center', lineHeight: 24 },
  tapHint: { color: COLORS.textMuted, fontSize: 13, fontWeight: '700' },
  navRow: { flexDirection: 'row', gap: SPACING.md, flexWrap: 'wrap', justifyContent: 'center' },
  navBtn: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  navBtnText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  navBtnPrimary: { backgroundColor: COLORS.astronomy, borderColor: COLORS.astronomy },
  navBtnPrimaryText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
  matchStage: { gap: SPACING.lg },
  hudRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clueCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  clueTag: { color: COLORS.astronomy, fontSize: 12, fontWeight: '900', letterSpacing: 1.4 },
  clueText: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '800', lineHeight: 28 },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  optionBtn: {
    flexGrow: 1,
    flexBasis: 145,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 6,
  },
  optionCorrect: { borderColor: COLORS.success, backgroundColor: 'rgba(74, 222, 128, 0.2)' },
  optionWrong: { borderColor: COLORS.danger, backgroundColor: 'rgba(248, 113, 113, 0.2)' },
  optionIcon: { fontSize: 30 },
  optionLabel: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  explainCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.gold,
    padding: SPACING.lg,
    gap: SPACING.sm,
    alignItems: 'center',
  },
  explainTitle: { color: COLORS.goldLight, fontSize: 17, fontWeight: '900' },
  explainText: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 21 },
  nextRoundBtn: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    marginTop: 4,
  },
  nextRoundText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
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
