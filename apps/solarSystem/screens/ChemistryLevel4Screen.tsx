import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import {
  LAB_ELEMENTS,
  CHEMISTRY_RECIPES,
  evaluateLabBeaker,
  getElementBySymbol,
  ELEMENT_FAMILIES,
} from '../data/elementsData';

export default function ChemistryLevel4Screen({ navigation }: any) {
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);
  const [beaker, setBeaker] = useState<Record<string, number>>({});
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [message, setMessage] = useState<{ text: string; tone: 'good' | 'info' }>({
    text: 'Tap element flasks to fill your beaker, then press Mix Reaction!',
    tone: 'info',
  });

  const addAtom = (sym: string) => {
    setBeaker((prev) => ({ ...prev, [sym]: (prev[sym] ?? 0) + 1 }));
  };

  const clearBeaker = () => setBeaker({});

  const mixReaction = () => {
    const match = evaluateLabBeaker(beaker);
    if (match) {
      const next = Array.from(new Set([...discovered, match.id]));
      setDiscovered(next);
      const stars = next.length >= 6 ? 3 : next.length >= 3 ? 2 : 1;
      recordLevelComplete('chem-level-4', stars);
      setMessage({
        text: `${match.icon} Created ${match.name} (${match.formula})! ${match.reactionFact}`,
        tone: 'good',
      });
      setBeaker({});
    } else {
      setMessage({
        text: 'No known compound matches that exact mix! Check the recipe book hints below and try again.',
        tone: 'info',
      });
    }
  };

  const beakerSummary = Object.entries(beaker)
    .filter(([, v]) => v > 0)
    .map(([sym, qty]) => `${qty} ${sym}`)
    .join(' + ');

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* Mixing Beaker */}
        <View style={styles.beakerCard}>
          <Text style={styles.beakerTag}>SAFE CHEMISTRY LAB</Text>
          <Text style={styles.beakerEmoji}>🧪</Text>
          <Text style={styles.beakerContent}>
            {beakerSummary || 'Beaker is empty'}
          </Text>

          <View style={[styles.msgBox, message.tone === 'good' && styles.msgGood]}>
            <Text style={styles.msgText}>{message.text}</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.clearBtn} onPress={clearBeaker}>
              <Text style={styles.clearBtnText}>Empty Beaker</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.mixBtn} onPress={mixReaction}>
              <Text style={styles.mixBtnText}>✨ Mix Reaction!</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Element Flasks */}
        <Text style={styles.sectionTitle}>TAP FLASKS TO ADD ATOMS</Text>
        <View style={styles.flasksGrid}>
          {LAB_ELEMENTS.map((sym) => {
            const el = getElementBySymbol(sym);
            const fam = el ? ELEMENT_FAMILIES[el.family] : undefined;
            const qty = beaker[sym] ?? 0;
            return (
              <TouchableOpacity
                key={sym}
                style={[styles.flaskBtn, { borderColor: fam?.color ?? COLORS.chemistry }]}
                onPress={() => addAtom(sym)}
                activeOpacity={0.85}
              >
                <Text style={[styles.flaskSym, { color: fam?.color ?? COLORS.chemistry }]}>
                  {sym}
                </Text>
                <Text style={styles.flaskName}>{el?.name}</Text>
                {qty > 0 ? (
                  <View style={[styles.qtyBadge, { backgroundColor: fam?.color ?? COLORS.chemistry }]}>
                    <Text style={styles.qtyText}>x{qty}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Discovery Notebook */}
        <Text style={styles.sectionTitle}>
          COMPOUND NOTEBOOK ({discovered.length} / {CHEMISTRY_RECIPES.length})
        </Text>
        <View style={styles.recipesGrid}>
          {CHEMISTRY_RECIPES.map((r) => {
            const found = discovered.includes(r.id);
            const recipeHint = Object.entries(r.ingredients)
              .map(([sym, qty]) => `${qty} ${sym}`)
              .join(' + ');
            return (
              <View key={r.id} style={[styles.recipeCard, found && { borderColor: r.color }]}>
                <Text style={styles.recipeTop}>
                  {found ? r.icon : '🔒'} {r.name} ({r.formula})
                </Text>
                <Text style={styles.recipeHint}>Mix: {recipeHint}</Text>
                <Text style={styles.recipeUse}>
                  {found ? r.use : 'Discover this compound to unlock its science card!'}
                </Text>
              </View>
            );
          })}
        </View>

        {discovered.length === CHEMISTRY_RECIPES.length ? (
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => navigation.navigate('ChemistryHub')}
          >
            <Text style={styles.doneBtnText}>★★★ All 6 Compounds Discovered! Back to Lab Hub</Text>
          </TouchableOpacity>
        ) : null}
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
  beakerCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.chemistry,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  beakerTag: { color: COLORS.chemistry, fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  beakerEmoji: { fontSize: 48 },
  beakerContent: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '900', textAlign: 'center' },
  msgBox: {
    width: '100%',
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
  },
  msgGood: { backgroundColor: 'rgba(74, 222, 128, 0.16)', borderColor: COLORS.success },
  msgText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: 4 },
  clearBtn: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  clearBtnText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  mixBtn: {
    backgroundColor: COLORS.chemistry,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  mixBtnText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
  sectionTitle: { color: COLORS.chemistry, fontSize: 13, fontWeight: '800', letterSpacing: 1.5 },
  flasksGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, justifyContent: 'center' },
  flaskBtn: {
    width: 112,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 2,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 2,
    position: 'relative',
  },
  flaskSym: { fontSize: 30, fontWeight: '900' },
  flaskName: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  qtyBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  qtyText: { color: COLORS.textInverse, fontSize: 11, fontWeight: '900' },
  recipesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  recipeCard: {
    flexGrow: 1,
    flexBasis: 220,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: 4,
  },
  recipeTop: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  recipeHint: { color: COLORS.gold, fontSize: 12, fontWeight: '800' },
  recipeUse: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 },
  doneBtn: {
    backgroundColor: COLORS.success,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  doneBtnText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
});
