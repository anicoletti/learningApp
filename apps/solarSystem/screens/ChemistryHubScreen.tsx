import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { COLORS, RADII, SPACING, SolBanner } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import {
  ELEMENTS,
  ALL_ELEMENTS,
  ELEMENT_FAMILIES,
  MAIN_TABLE_OCCUPIED_SLOTS,
  getPeriodicTableGrid,
  ElementData,
  ElementFamily,
} from '../data/elementsData';

const LEVELS = [
  { key: 'chem-level-1', screen: 'ChemistryLevel1', title: 'Level 1: Word Spelling', desc: 'Spell words with blocks' },
  { key: 'chem-level-2', screen: 'ChemistryLevel2', title: 'Level 2: Element Families', desc: 'Sort color groups' },
  { key: 'chem-level-3', screen: 'ChemistryLevel3', title: 'Level 3: Atom Builder', desc: 'Add protons & electrons' },
  { key: 'chem-level-4', screen: 'ChemistryLevel4', title: 'Level 4: Chemistry Lab', desc: 'Mix safe compounds' },
];

const GROUPS = Array.from({ length: 18 }, (_, i) => i + 1);

export default function ChemistryHubScreen({ navigation }: any) {
  const { width, height } = useWindowDimensions();
  const canShowTable = width >= 600 || width > height;
  const isCompactLandscape = canShowTable && width < 1140;

  const progress = useProgressStore();
  const [coverage, setCoverage] = useState<'starter' | 'advanced'>('starter');
  const [layout, setLayout] = useState<'grid' | 'table'>(width >= 960 ? 'table' : 'grid');
  const [selectedFamily, setSelectedFamily] = useState<ElementFamily | 'all'>('all');
  const [selectedEl, setSelectedEl] = useState<ElementData>(ELEMENTS[0]);

  const effectiveLayout: 'grid' | 'table' = canShowTable ? layout : 'grid';
  const activeDataset = coverage === 'advanced' ? ALL_ELEMENTS : ELEMENTS;

  const availableFamilies = useMemo(() => {
    const present = new Set<ElementFamily>(activeDataset.map((el) => el.family));
    return (Object.keys(ELEMENT_FAMILIES) as ElementFamily[]).filter((fk) => present.has(fk));
  }, [activeDataset]);

  const filtered = useMemo(
    () =>
      selectedFamily === 'all'
        ? activeDataset
        : activeDataset.filter((e) => e.family === selectedFamily),
    [activeDataset, selectedFamily]
  );

  const tableGrid = useMemo(
    () => getPeriodicTableGrid(activeDataset, coverage),
    [activeDataset, coverage]
  );

  const handleSetCoverage = (next: 'starter' | 'advanced') => {
    setCoverage(next);
    if (next === 'starter') {
      if (!selectedEl.isStarter) {
        setSelectedEl(ELEMENTS[0]);
      }
      if (selectedFamily === 'lanthanide' || selectedFamily === 'actinide') {
        setSelectedFamily('all');
      }
    }
  };

  const selFamMeta = ELEMENT_FAMILIES[selectedEl.family];

  const tileW = isCompactLandscape ? 54 : 58;
  const tileH = coverage === 'advanced' ? 68 : 58;
  const tileGap = 4;
  const periodLabelW = 24;
  const rowIndentForSeries = periodLabelW + tileGap + (tileW + tileGap) * 3;

  const renderTableTile = (el: ElementData) => {
    const fam = ELEMENT_FAMILIES[el.family];
    const isSelected = el.atomicNumber === selectedEl.atomicNumber;
    const isDimmed = selectedFamily !== 'all' && el.family !== selectedFamily;

    return (
      <TouchableOpacity
        key={`t-${el.atomicNumber}`}
        style={[
          styles.tTile,
          {
            width: tileW,
            height: tileH,
            borderColor: fam.color,
            backgroundColor: isSelected ? fam.color : COLORS.bgSurface,
            opacity: isDimmed ? 0.2 : 1,
          },
        ]}
        onPress={() => setSelectedEl(el)}
        activeOpacity={0.85}
      >
        <Text style={[styles.tNum, isSelected && styles.elTextDark]}>{el.atomicNumber}</Text>
        <Text style={[styles.tSym, { color: isSelected ? COLORS.textInverse : fam.color }]}>
          {el.symbol}
        </Text>
        <Text
          style={[
            coverage === 'advanced' ? styles.tFunName : styles.tName,
            isSelected && styles.elTextDark,
          ]}
          numberOfLines={2}
        >
          {coverage === 'advanced' ? el.funName : el.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <SolBanner
          variant="anatomy"
          compact
          message="Welcome to the Periodic Table Lab! Switch between Starter (28) and Advanced (118) to unlock every element and its fun name!"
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
            <Text style={styles.inspName} numberOfLines={1}>
              {selectedEl.name}
            </Text>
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
              <View
                style={[
                  styles.funNamePill,
                  coverage === 'advanced' && styles.funNamePillHighlight,
                ]}
              >
                <Text
                  style={[
                    styles.funNamePillText,
                    coverage === 'advanced' && styles.funNamePillTextHighlight,
                  ]}
                >
                  ✨ Fun Name: "{selectedEl.funName}"
                </Text>
              </View>
            </View>
            <Text style={styles.inspMeta}>
              Group {selectedEl.group} • Period {selectedEl.period} • State: {selectedEl.state} • Protons: {selectedEl.protons} • Neutrons: {selectedEl.neutrons} • Electrons: {selectedEl.electrons}
            </Text>
            <Text style={styles.inspUse}>Everyday Use: {selectedEl.everydayUse}</Text>
            <Text style={styles.inspFact}>Fun Fact: {selectedEl.funFact}</Text>
          </View>
        </View>

        {/* Explorer Controls Bar */}
        <View style={styles.controlsBar}>
          <Text style={styles.sectionTitle}>INTERACTIVE ELEMENT EXPLORER</Text>

          <View style={styles.toggleGroupRow}>
            {/* Starter vs Advanced Coverage Toggle */}
            <View style={styles.segmented}>
              <TouchableOpacity
                style={[styles.segBtn, coverage === 'starter' && styles.segBtnActive]}
                onPress={() => handleSetCoverage('starter')}
                activeOpacity={0.85}
              >
                <Text style={[styles.segText, coverage === 'starter' && styles.segTextActive]}>
                  Starter (28)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segBtn, coverage === 'advanced' && styles.segBtnActive]}
                onPress={() => handleSetCoverage('advanced')}
                activeOpacity={0.85}
              >
                <Text style={[styles.segText, coverage === 'advanced' && styles.segTextActive]}>
                  Advanced (118)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Grid vs Table Layout Toggle */}
            {canShowTable ? (
              <View style={styles.segmented}>
                <TouchableOpacity
                  style={[styles.segBtn, effectiveLayout === 'grid' && styles.segBtnActiveAlt]}
                  onPress={() => setLayout('grid')}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.segText, effectiveLayout === 'grid' && styles.segTextActive]}>
                    Grid
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.segBtn, effectiveLayout === 'table' && styles.segBtnActiveAlt]}
                  onPress={() => setLayout('table')}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.segText, effectiveLayout === 'table' && styles.segTextActive]}>
                    Table
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.rotateHint}>
                <Text style={styles.rotateHintText}>📱 Rotate to landscape for Table view</Text>
              </View>
            )}
          </View>
        </View>

        {/* Family Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, selectedFamily === 'all' && styles.filterChipActive]}
            onPress={() => setSelectedFamily('all')}
          >
            <Text style={[styles.filterText, selectedFamily === 'all' && styles.filterTextActive]}>
              All ({activeDataset.length})
            </Text>
          </TouchableOpacity>
          {availableFamilies.map((fk) => {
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

        {/* Element Explorer View: Grid or True 18-Column Periodic Table */}
        {effectiveLayout === 'grid' ? (
          <View style={styles.elementGrid}>
            {filtered.map((el) => {
              const fam = ELEMENT_FAMILIES[el.family];
              const isSelected = el.atomicNumber === selectedEl.atomicNumber;
              return (
                <TouchableOpacity
                  key={el.symbol}
                  style={[
                    styles.elTile,
                    coverage === 'advanced' && styles.elTileAdvanced,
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
                  {coverage === 'advanced' ? (
                    <Text
                      style={[styles.elFunName, isSelected && styles.elTextDark]}
                      numberOfLines={1}
                    >
                      {el.funName}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={true} contentContainerStyle={styles.tableOuter}>
            <View style={{ gap: tileGap }}>
              {/* Group Headers 1..18 */}
              <View style={[styles.tableRow, { gap: tileGap }]}>
                <View style={{ width: periodLabelW }} />
                {GROUPS.map((g) => (
                  <View key={`g-${g}`} style={{ width: tileW, alignItems: 'center', paddingBottom: 2 }}>
                    <Text style={styles.groupHeader}>{g}</Text>
                  </View>
                ))}
              </View>

              {/* Main Period Rows */}
              {tableGrid.mainRows.map((row, rowIdx) => {
                const period = rowIdx + 1;
                return (
                  <View key={`p-${period}`} style={[styles.tableRow, { gap: tileGap }]}>
                    <View style={[styles.periodCell, { width: periodLabelW, height: tileH }]}>
                      <Text style={styles.periodLabel}>{period}</Text>
                    </View>
                    {row.map((cell, colIdx) => {
                      const group = colIdx + 1;
                      if (cell) {
                        return renderTableTile(cell);
                      }

                      // Advanced Lanthanide / Actinide bridge markers at (6, 3) and (7, 3)
                      if (coverage === 'advanced' && period === 6 && group === 3) {
                        return (
                          <TouchableOpacity
                            key="lanth-bridge"
                            style={[
                              styles.bridgeTile,
                              {
                                width: tileW,
                                height: tileH,
                                borderColor: ELEMENT_FAMILIES.lanthanide.color,
                              },
                            ]}
                            onPress={() =>
                              setSelectedFamily(selectedFamily === 'lanthanide' ? 'all' : 'lanthanide')
                            }
                          >
                            <Text style={[styles.bridgeRange, { color: ELEMENT_FAMILIES.lanthanide.color }]}>
                              57-71
                            </Text>
                            <Text style={styles.bridgeLabel}>Lanth.</Text>
                          </TouchableOpacity>
                        );
                      }
                      if (coverage === 'advanced' && period === 7 && group === 3) {
                        return (
                          <TouchableOpacity
                            key="act-bridge"
                            style={[
                              styles.bridgeTile,
                              {
                                width: tileW,
                                height: tileH,
                                borderColor: ELEMENT_FAMILIES.actinide.color,
                              },
                            ]}
                            onPress={() =>
                              setSelectedFamily(selectedFamily === 'actinide' ? 'all' : 'actinide')
                            }
                          >
                            <Text style={[styles.bridgeRange, { color: ELEMENT_FAMILIES.actinide.color }]}>
                              89-103
                            </Text>
                            <Text style={styles.bridgeLabel}>Actin.</Text>
                          </TouchableOpacity>
                        );
                      }

                      // Subtle silhouette placeholder for unfeatured Starter main-table positions
                      if (coverage === 'starter' && MAIN_TABLE_OCCUPIED_SLOTS.has(`${period}-${group}`)) {
                        return (
                          <View
                            key={`ghost-${period}-${group}`}
                            style={[styles.ghostSlot, { width: tileW, height: tileH }]}
                          />
                        );
                      }

                      // Real Periodic Table empty gap (e.g. Period 1 Groups 2-17, Periods 2-3 Groups 3-12)
                      return <View key={`gap-${period}-${group}`} style={{ width: tileW, height: tileH }} />;
                    })}
                  </View>
                );
              })}

              {/* Indented Lanthanides & Actinides Rows (Advanced mode) */}
              {coverage === 'advanced' ? (
                <View style={styles.seriesBlock}>
                  <View style={[styles.tableRow, { gap: tileGap, alignItems: 'center' }]}>
                    <View style={{ width: rowIndentForSeries - tileGap, paddingRight: 6, alignItems: 'flex-end' }}>
                      <Text style={[styles.seriesLabel, { color: ELEMENT_FAMILIES.lanthanide.color }]}>
                        Lanthanides (57-71)
                      </Text>
                    </View>
                    {tableGrid.lanthanides.map((el) => renderTableTile(el))}
                  </View>

                  <View style={[styles.tableRow, { gap: tileGap, alignItems: 'center' }]}>
                    <View style={{ width: rowIndentForSeries - tileGap, paddingRight: 6, alignItems: 'flex-end' }}>
                      <Text style={[styles.seriesLabel, { color: ELEMENT_FAMILIES.actinide.color }]}>
                        Actinides (89-103)
                      </Text>
                    </View>
                    {tableGrid.actinides.map((el) => renderTableTile(el))}
                  </View>
                </View>
              ) : null}
            </View>
          </ScrollView>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  body: {
    padding: SPACING.xl,
    maxWidth: 1220,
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
  funNamePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.35)',
  },
  funNamePillHighlight: {
    backgroundColor: 'rgba(251, 191, 36, 0.28)',
    borderColor: COLORS.gold,
  },
  funNamePillText: { color: COLORS.goldLight, fontSize: 11, fontWeight: '800' },
  funNamePillTextHighlight: { color: '#FEF08A', fontWeight: '900' },
  inspMeta: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  inspUse: { color: COLORS.textPrimary, fontSize: 14 },
  inspFact: { color: COLORS.goldLight, fontSize: 13, fontStyle: 'italic' },
  controlsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  toggleGroupRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.pill,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  segBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  segBtnActive: {
    backgroundColor: COLORS.chemistry,
  },
  segBtnActiveAlt: {
    backgroundColor: COLORS.astronomy,
  },
  segText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  segTextActive: {
    color: COLORS.textInverse,
    fontWeight: '900',
  },
  rotateHint: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  rotateHintText: {
    color: COLORS.astronomy,
    fontSize: 11,
    fontWeight: '700',
  },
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
    width: 88,
    height: 90,
    borderRadius: RADII.md,
    borderWidth: 2,
    padding: 6,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  elTileAdvanced: {
    width: 98,
    height: 102,
  },
  elNum: { color: COLORS.textMuted, fontSize: 10, fontWeight: '800', alignSelf: 'flex-start' },
  elSym: { fontSize: 26, fontWeight: '900' },
  elName: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  elFunName: { color: COLORS.goldLight, fontSize: 9, fontWeight: '700', fontStyle: 'italic' },
  elTextDark: { color: COLORS.textInverse },
  tableOuter: {
    paddingBottom: SPACING.md,
    paddingTop: 4,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupHeader: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '800',
  },
  periodCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  tTile: {
    borderRadius: RADII.sm,
    borderWidth: 1.5,
    paddingHorizontal: 3,
    paddingVertical: 3,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tNum: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '800',
    alignSelf: 'flex-start',
  },
  tSym: {
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 20,
  },
  tName: {
    color: COLORS.textSecondary,
    fontSize: 8.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  tFunName: {
    color: COLORS.goldLight,
    fontSize: 7.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 9,
  },
  ghostSlot: {
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(148, 163, 184, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  bridgeTile: {
    borderRadius: RADII.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(19, 27, 54, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  bridgeRange: {
    fontSize: 10,
    fontWeight: '900',
  },
  bridgeLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  seriesBlock: {
    marginTop: SPACING.md,
    gap: 4,
  },
  seriesLabel: {
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'right',
  },
});
