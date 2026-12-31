import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING, SolBanner } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import {
  ELEMENTS,
  ELEMENT_FAMILIES,
  ElementData,
  ElementFamily,
} from '../data/elementsData';

const LEVELS = [
  { key: 'chem-level-1', screen: 'ChemistryLevel1', title: 'Level 1: Word Spelling', desc: 'Spell words with blocks' },
  { key: 'chem-level-2', screen: 'ChemistryLevel2', title: 'Level 2: Element Families', desc: 'Sort color groups' },
  { key: 'chem-level-3', screen: 'ChemistryLevel3', title: 'Level 3: Atom Builder', desc: 'Add protons & electrons' },
  { key: 'chem-level-4', screen: 'ChemistryLevel4', title: 'Level 4: Chemistry Lab', desc: 'Mix safe compounds' },
];

export default function ChemistryHubScreen({ navigation }: any) {
  const progress = useProgressStore();
  const [selectedFamily, setSelectedFamily] = useState<ElementFamily | 'all'>('all');
  const [selectedEl, setSelectedEl] = useState<ElementData>(ELEMENTS[0]);

  const filtered =
    selectedFamily === 'all'
      ? ELEMENTS
      : ELEMENTS.filter((e) => e.family === selectedFamily);

  const familyKeys = Object.keys(ELEMENT_FAMILIES) as ElementFamily[];
  const selFamMeta = ELEMENT_FAMILIES[selectedEl.family];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <SolBanner
          variant="anatomy"
          compact
          message="Welcome to the Periodic Table Lab! Tap any element tile to inspect it, or complete all 4 Chemistry Levels!"
        />

        <Text style={styles.sectionTitle}>4 CHEMISTRY MISSIONS</Text>
        <View style={styles.levelsGrid}>
          {LEVELS.map((lvl) => {
            const stars = progress.levelStars[lvl.key] ?? 0;
            return (
              <TouchableOpacity
                key={lvl.key}
                style={[styles.levelCard, stars > 0 && styles.levelCardDone]}
                onPress={() => navigation.navigate(lvl.screen)}
                activeOpacity={0.85}
              >
                <Text style={styles.levelTitle}>{lvl.title}</Text>
                <Text style={styles.levelDesc}>{lvl.desc}</Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3].map((n) => (
                    <Text
                      key={n}
                      style={[styles.starGlyph, n <= stars ? styles.starEarned : styles.starEmpty]}
                    >
                      ★
                    </Text>
                  ))}
                  <Text style={styles.starCount}>{stars}/3</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Inline Element Inspector */}
        <View style={[styles.inspectorCard, { borderColor: selFamMeta.color }]}>
          <View style={[styles.inspectorTile, { backgroundColor: selFamMeta.color }]}>
            <Text style={styles.inspNum}>{selectedEl.atomicNumber}</Text>
            <Text style={styles.inspSym}>{selectedEl.symbol}</Text>
            <Text style={styles.inspName}>{selectedEl.name}</Text>
          </View>
          <View style={styles.inspInfo}>
            <View style={styles.inspTop}>
              <Text style={styles.inspTitle}>
                {selectedEl.name} ({selectedEl.symbol})
              </Text>
              <View style={[styles.famPill, { backgroundColor: selFamMeta.color }]}>
                <Text style={styles.famPillText}>
                  {selFamMeta.icon} {selFamMeta.label}
                </Text>
              </View>
            </View>
            <Text style={styles.inspMeta}>
              State: {selectedEl.state} • Protons: {selectedEl.protons} • Neutrons: {selectedEl.neutrons} • Electrons: {selectedEl.electrons}
            </Text>
            <Text style={styles.inspUse}>Everyday Use: {selectedEl.everydayUse}</Text>
            <Text style={styles.inspFact}>Fun Fact: {selectedEl.funFact}</Text>
          </View>
        </View>

        {/* Family Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, selectedFamily === 'all' && styles.filterChipActive]}
            onPress={() => setSelectedFamily('all')}
          >
            <Text style={[styles.filterText, selectedFamily === 'all' && styles.filterTextActive]}>
              All ({ELEMENTS.length})
            </Text>
          </TouchableOpacity>
          {familyKeys.map((fk) => {
            const meta = ELEMENT_FAMILIES[fk];
            const active = selectedFamily === fk;
            return (
              <TouchableOpacity
                key={fk}
                style={[styles.filterChip, active && { backgroundColor: meta.color, borderColor: meta.color }]}
                onPress={() => setSelectedFamily(fk)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {meta.icon} {meta.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Color-Coded Periodic Table Grid */}
        <Text style={styles.sectionTitle}>INTERACTIVE ELEMENT EXPLORER</Text>
        <View style={styles.elementGrid}>
          {filtered.map((el) => {
            const fam = ELEMENT_FAMILIES[el.family];
            const isSelected = el.symbol === selectedEl.symbol;
            return (
              <TouchableOpacity
                key={el.symbol}
                style={[
                  styles.elTile,
                  { borderColor: fam.color, backgroundColor: isSelected ? fam.color : COLORS.bgSurface },
                ]}
                onPress={() => setSelectedEl(el)}
                activeOpacity={0.85}
              >
                <Text style={[styles.elNum, isSelected && styles.elTextDark]}>{el.atomicNumber}</Text>
                <Text style={[styles.elSym, { color: isSelected ? COLORS.textInverse : fam.color }]}>
                  {el.symbol}
                </Text>
                <Text style={[styles.elName, isSelected && styles.elTextDark]} numberOfLines={1}>
                  {el.name}
                </Text>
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
    maxWidth: 1180,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.lg,
    paddingBottom: SPACING.xxl * 2,
  },
  sectionTitle: {
    color: COLORS.chemistry,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  levelsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  levelCard: {
    flexGrow: 1,
    flexBasis: 210,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    padding: SPACING.lg,
    gap: 6,
  },
  levelCardDone: { borderColor: COLORS.success, backgroundColor: 'rgba(74, 222, 128, 0.08)' },
  levelTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
  levelDesc: { color: COLORS.textMuted, fontSize: 13 },
  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  starGlyph: { fontSize: 16 },
  starEarned: { color: COLORS.gold },
  starEmpty: { color: 'rgba(255,255,255,0.2)' },
  starCount: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700', marginLeft: 4 },
  inspectorCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    padding: SPACING.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
    alignItems: 'center',
  },
  inspectorTile: {
    width: 100,
    height: 104,
    borderRadius: RADII.md,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inspNum: { color: COLORS.textInverse, fontSize: 12, fontWeight: '900', alignSelf: 'flex-start' },
  inspSym: { color: COLORS.textInverse, fontSize: 36, fontWeight: '900' },
  inspName: { color: COLORS.textInverse, fontSize: 11, fontWeight: '800' },
  inspInfo: { flex: 1, minWidth: 220, gap: 6 },
  inspTop: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: SPACING.sm },
  inspTitle: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '900' },
  famPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADII.pill },
  famPillText: { color: COLORS.textInverse, fontSize: 11, fontWeight: '900' },
  inspMeta: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  inspUse: { color: COLORS.textPrimary, fontSize: 14 },
  inspFact: { color: COLORS.goldLight, fontSize: 13, fontStyle: 'italic' },
  filterRow: { flexDirection: 'row', gap: SPACING.sm },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  filterChipActive: { backgroundColor: COLORS.chemistry, borderColor: COLORS.chemistry },
  filterText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '800' },
  filterTextActive: { color: COLORS.textInverse },
  elementGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  elTile: {
    width: 82,
    height: 86,
    borderRadius: RADII.md,
    borderWidth: 2,
    padding: 6,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  elNum: { color: COLORS.textMuted, fontSize: 10, fontWeight: '800', alignSelf: 'flex-start' },
  elSym: { fontSize: 26, fontWeight: '900' },
  elName: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  elTextDark: { color: COLORS.textInverse },
});
