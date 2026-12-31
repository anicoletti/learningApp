import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore, calculateQuizStars } from 'core-logic';
import {
  FAMILY_SORT_CHALLENGES,
  SORTABLE_FAMILIES,
  ELEMENT_FAMILIES,
  getElementBySymbol,
  ElementFamily,
} from '../data/elementsData';

export default function ChemistryLevel2Screen({ navigation }: any) {
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<ElementFamily | null>(null);
  const [finished, setFinished] = useState(false);

  const item = FAMILY_SORT_CHALLENGES[idx] ?? FAMILY_SORT_CHALLENGES[0];
  const el = getElementBySymbol(item.symbol);
  const trueFam = ELEMENT_FAMILIES[item.family];

  const handleSort = (fam: ElementFamily) => {
    if (picked) return;
    setPicked(fam);
    if (fam === item.family) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= FAMILY_SORT_CHALLENGES.length) {
      const stars = Math.max(1, calculateQuizStars(score, FAMILY_SORT_CHALLENGES.length));
      recordLevelComplete('chem-level-2', stars);
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setIdx(0);
    setScore(0);
    setPicked(null);
    setFinished(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {finished ? (
          <View style={styles.winCard}>
            <Text style={styles.winStars}>
              {'★'.repeat(Math.max(1, calculateQuizStars(score, FAMILY_SORT_CHALLENGES.length)))}
              {'☆'.repeat(3 - Math.max(1, calculateQuizStars(score, FAMILY_SORT_CHALLENGES.length)))}
            </Text>
            <Text style={styles.winTitle}>Element Family Sorter Complete!</Text>
            <Text style={styles.winDesc}>
              You sorted {score} of {FAMILY_SORT_CHALLENGES.length} elements into the right family!
            </Text>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.btnSecondary} onPress={restart}>
                <Text style={styles.btnSecondaryText}>Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => navigation.replace('ChemistryLevel3')}
              >
                <Text style={styles.btnPrimaryText}>Level 3: Atom Builder →</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.stage}>
            <View style={styles.hudRow}>
              <Text style={styles.progressText}>
                Element {idx + 1} / {FAMILY_SORT_CHALLENGES.length}
              </Text>
              <Text style={styles.scoreText}>Score: {score}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTag}>WHICH FAMILY DOES THIS ELEMENT BELONG TO?</Text>
              <View style={styles.mysteryTile}>
                <Text style={styles.tileNum}>{el?.atomicNumber}</Text>
                <Text style={styles.tileSym}>{el?.symbol}</Text>
                <Text style={styles.tileName}>{el?.name}</Text>
              </View>
              <Text style={styles.useText}>{el?.everydayUse}</Text>
            </View>

            <View style={styles.binsGrid}>
              {SORTABLE_FAMILIES.map((fk) => {
                const fam = ELEMENT_FAMILIES[fk];
                const isRight = fk === item.family;
                const isSel = picked === fk;
                return (
                  <TouchableOpacity
                    key={fk}
                    style={[
                      styles.binBtn,
                      { borderColor: fam.color },
                      picked && isRight && { backgroundColor: fam.color },
                      isSel && !isRight && styles.binWrong,
                    ]}
                    disabled={Boolean(picked)}
                    onPress={() => handleSort(fk)}
                  >
                    <Text style={styles.binIcon}>{fam.icon}</Text>
                    <Text style={[styles.binLabel, picked && isRight && styles.textDark]}>
                      {fam.label}
                    </Text>
                    <Text style={[styles.binSub, picked && isRight && styles.textDark]}>
                      {fam.summary}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {picked ? (
              <View style={styles.explainBox}>
                <Text style={styles.explainTitle}>
                  {picked === item.family
                    ? `✓ Exact match! ${el?.name} is a ${trueFam.label}.`
                    : `${el?.name} belongs to ${trueFam.label}.`}
                </Text>
                <Text style={styles.explainText}>{el?.funFact}</Text>
                <TouchableOpacity style={styles.btnPrimary} onPress={handleNext}>
                  <Text style={styles.btnPrimaryText}>
                    {idx + 1 >= FAMILY_SORT_CHALLENGES.length ? 'Finish Level 2 →' : 'Next Element →'}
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
  body: {
    padding: SPACING.xl,
    maxWidth: 780,
    width: '100%',
    alignSelf: 'center',
    paddingBottom: SPACING.xxl * 2,
  },
  stage: { gap: SPACING.lg },
  hudRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { color: COLORS.chemistry, fontSize: 15, fontWeight: '900' },
  scoreText: { color: COLORS.gold, fontSize: 15, fontWeight: '900' },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  cardTag: { color: COLORS.astronomy, fontSize: 11, fontWeight: '900', letterSpacing: 1.3 },
  mysteryTile: {
    width: 120,
    height: 124,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileNum: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800', alignSelf: 'flex-start' },
  tileSym: { color: COLORS.textPrimary, fontSize: 42, fontWeight: '900' },
  tileName: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '800' },
  useText: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center' },
  binsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  binBtn: {
    flexGrow: 1,
    flexBasis: 170,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 2,
    padding: SPACING.lg,
    gap: 4,
    alignItems: 'center',
  },
  binWrong: { borderColor: COLORS.danger, backgroundColor: 'rgba(248, 113, 113, 0.2)' },
  binIcon: { fontSize: 28 },
  binLabel: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '900', textAlign: 'center' },
  binSub: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },
  textDark: { color: COLORS.textInverse },
  explainBox: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.gold,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  explainTitle: { color: COLORS.goldLight, fontSize: 16, fontWeight: '900', textAlign: 'center' },
  explainText: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center' },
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
  winTitle: { color: COLORS.textPrimary, fontSize: 25, fontWeight: '900', textAlign: 'center' },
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
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  btnPrimaryText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
});
