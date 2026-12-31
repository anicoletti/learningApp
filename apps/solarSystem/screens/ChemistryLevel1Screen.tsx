import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { ELEMENT_WORDS, getElementBySymbol, ELEMENT_FAMILIES } from '../data/elementsData';

const BANK_EXTRA = ['He', 'Na', 'Cl', 'Fe'];

export default function ChemistryLevel1Screen({ navigation }: any) {
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);
  const [wordIdx, setWordIdx] = useState(0);
  const [chosen, setChosen] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'hint' } | null>(null);
  const [finished, setFinished] = useState(false);

  const puzzle = ELEMENT_WORDS[wordIdx] ?? ELEMENT_WORDS[0];

  const bankSymbols = useMemo(() => {
    const merged = Array.from(new Set([...puzzle.symbols, ...BANK_EXTRA])).slice(0, 8);
    return merged.sort((a, b) => a.localeCompare(b));
  }, [puzzle.word]);

  const handleAdd = (sym: string) => {
    if (finished) return;
    if (chosen.length >= puzzle.symbols.length) return;
    const next = [...chosen, sym];
    setChosen(next);

    if (next.length === puzzle.symbols.length) {
      const spelled = next.join('').toUpperCase();
      if (spelled === puzzle.word) {
        setFeedback({ text: `✓ Awesome! ${next.join(' + ')} spells ${puzzle.word}!`, tone: 'good' });
      } else {
        setFeedback({ text: `Got "${spelled}" instead of "${puzzle.word}". Tap Clear and try again!`, tone: 'hint' });
      }
    } else {
      setFeedback(null);
    }
  };

  const isSolved = chosen.join('').toUpperCase() === puzzle.word;

  const handleNext = () => {
    if (wordIdx + 1 >= ELEMENT_WORDS.length) {
      recordLevelComplete('chem-level-1', 3);
      setFinished(true);
    } else {
      setWordIdx((i) => i + 1);
      setChosen([]);
      setFeedback(null);
    }
  };

  const restart = () => {
    setWordIdx(0);
    setChosen([]);
    setFeedback(null);
    setFinished(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {finished ? (
          <View style={styles.winCard}>
            <Text style={styles.winStars}>★★★</Text>
            <Text style={styles.winTitle}>Element Speller Master!</Text>
            <Text style={styles.winDesc}>
              You spelled all {ELEMENT_WORDS.length} words using real Periodic Table symbols!
            </Text>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.btnSecondary} onPress={restart}>
                <Text style={styles.btnSecondaryText}>Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => navigation.replace('ChemistryLevel2')}
              >
                <Text style={styles.btnPrimaryText}>Level 2: Families →</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.stage}>
            <View style={styles.hudRow}>
              <Text style={styles.progressText}>
                Word {wordIdx + 1} / {ELEMENT_WORDS.length}
              </Text>
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={() => {
                  setChosen([]);
                  setFeedback(null);
                }}
              >
                <Text style={styles.clearBtnText}>↺ Clear</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.targetCard}>
              <Text style={styles.targetTag}>SPELL THIS WORD WITH ELEMENT BLOCKS</Text>
              <Text style={styles.targetWord}>{puzzle.word}</Text>
              <Text style={styles.targetHint}>Hint: {puzzle.hint}</Text>

              <View style={styles.slotsRow}>
                {puzzle.symbols.map((_, i) => {
                  const sym = chosen[i];
                  const el = sym ? getElementBySymbol(sym) : undefined;
                  const fam = el ? ELEMENT_FAMILIES[el.family] : undefined;
                  return (
                    <View
                      key={i}
                      style={[
                        styles.slot,
                        el && fam ? { backgroundColor: fam.color, borderColor: fam.color, borderStyle: 'solid' } : null,
                      ]}
                    >
                      <Text style={[styles.slotSym, el ? { color: COLORS.textInverse } : null]}>
                        {sym ?? '?'}
                      </Text>
                      <Text style={[styles.slotName, el ? { color: COLORS.textInverse } : null]}>
                        {el?.name ?? 'block'}
                      </Text>
                    </View>
                  );
                })}
              </View>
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

            <Text style={styles.bankTitle}>ELEMENT BLOCK BANK</Text>
            <View style={styles.bankGrid}>
              {bankSymbols.map((sym) => {
                const el = getElementBySymbol(sym);
                const fam = el ? ELEMENT_FAMILIES[el.family] : undefined;
                return (
                  <TouchableOpacity
                    key={sym}
                    style={[styles.blockBtn, { borderColor: fam?.color ?? COLORS.chemistry }]}
                    onPress={() => handleAdd(sym)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.blockNum}>{el?.atomicNumber ?? ''}</Text>
                    <Text style={[styles.blockSym, { color: fam?.color ?? COLORS.chemistry }]}>
                      {sym}
                    </Text>
                    <Text style={styles.blockName}>{el?.name ?? sym}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isSolved ? (
              <TouchableOpacity style={styles.btnPrimary} onPress={handleNext}>
                <Text style={styles.btnPrimaryText}>
                  {wordIdx + 1 >= ELEMENT_WORDS.length ? 'Finish Level 1 →' : 'Next Word →'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  body: {
    padding: SPACING.xl,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: SPACING.xxl * 2,
  },
  stage: { gap: SPACING.lg },
  hudRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { color: COLORS.chemistry, fontSize: 15, fontWeight: '900' },
  clearBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  clearBtnText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  targetCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.chemistry,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  targetTag: { color: COLORS.chemistry, fontSize: 11, fontWeight: '900', letterSpacing: 1.4 },
  targetWord: { color: COLORS.textPrimary, fontSize: 42, fontWeight: '900', letterSpacing: 6 },
  targetHint: { color: COLORS.textSecondary, fontSize: 13, textAlign: 'center' },
  slotsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.md, justifyContent: 'center' },
  slot: {
    width: 78,
    height: 82,
    borderRadius: RADII.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  slotSym: { color: COLORS.textMuted, fontSize: 28, fontWeight: '900' },
  slotName: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700' },
  feedbackBar: { padding: SPACING.md, borderRadius: RADII.md, borderWidth: 1 },
  feedbackGood: { backgroundColor: 'rgba(74, 222, 128, 0.16)', borderColor: COLORS.success },
  feedbackHint: { backgroundColor: 'rgba(251, 191, 36, 0.16)', borderColor: COLORS.gold },
  feedbackText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800', textAlign: 'center' },
  bankTitle: { color: COLORS.textMuted, fontSize: 12, fontWeight: '900', letterSpacing: 1.4 },
  bankGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, justifyContent: 'center' },
  blockBtn: {
    width: 86,
    height: 90,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 2,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  blockNum: { color: COLORS.textMuted, fontSize: 10, fontWeight: '800', alignSelf: 'flex-start' },
  blockSym: { fontSize: 28, fontWeight: '900' },
  blockName: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  winCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.success,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  winStars: { color: COLORS.gold, fontSize: 40, letterSpacing: 6 },
  winTitle: { color: COLORS.textPrimary, fontSize: 26, fontWeight: '900', textAlign: 'center' },
  winDesc: { color: COLORS.textSecondary, fontSize: 15, textAlign: 'center' },
  btnRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  btnSecondary: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  btnSecondaryText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  btnPrimary: {
    backgroundColor: COLORS.chemistry,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 13,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  btnPrimaryText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
});
