import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { getAnatomyWeek } from '../data/anatomyData';

export default function AnatomyGenericScreen({ navigation, routeParams }: any) {
  const week: number = typeof routeParams?.week === 'number' ? routeParams.week : 3;
  const data = getAnatomyWeek(week);
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);

  const [mode, setMode] = useState<'learn' | 'match'>('learn');
  const [expandedId, setExpandedId] = useState<string | null>(data?.items[0]?.id ?? null);
  const [placed, setPlaced] = useState<Record<string, string | null>>(() => {
    const init: Record<string, string | null> = {};
    if (data?.items) {
      data.items.forEach((item) => {
        init[item.id] = null;
      });
    }
    return init;
  });
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'hint' } | null>(null);

  const shuffledItems = useMemo(() => {
    return data?.items ? [...data.items].sort(() => Math.random() - 0.5) : [];
  }, [week]);

  if (!data) {
    return (
      <View style={styles.container}>
        <Text style={styles.notFoundText}>Content for Week {week} not found.</Text>
      </View>
    );
  }

  const availableItems = shuffledItems.filter((item) => !Object.values(placed).includes(item.id));
  const matchedCount = Object.values(placed).filter((v) => v !== null).length;
  const isComplete = matchedCount === data.items.length && data.items.length > 0;

  const handleSlotTap = (slotId: string) => {
    if (selectedItem) {
      if (slotId === selectedItem) {
        const nextPlaced = { ...placed, [slotId]: selectedItem };
        setPlaced(nextPlaced);
        const matchObj = data.items.find((i) => i.id === slotId);
        setFeedback({ text: `✓ Great match! ${matchObj?.label ?? ''}`, tone: 'good' });
        const nextCount = Object.values(nextPlaced).filter((v) => v !== null).length;
        if (nextCount === data.items.length) {
          recordAnatomyWeek(week, data.gameScreen ? 2 : 3);
        }
      } else {
        const picked = data.items.find((i) => i.id === selectedItem);
        setFeedback({
          text: `Try again! Hint for ${picked?.label ?? 'that item'}: ${picked?.hint ?? 'Check the icon.'}`,
          tone: 'hint',
        });
      }
      setSelectedItem(null);
    } else if (placed[slotId]) {
      setPlaced((prev) => ({ ...prev, [slotId]: null }));
    }
  };

  const resetMatch = () => {
    const fresh: Record<string, string | null> = {};
    data.items.forEach((item) => {
      fresh[item.id] = null;
    });
    setPlaced(fresh);
    setSelectedItem(null);
    setFeedback(null);
  };

  const openArcade = () => {
    if (data.gameScreen) {
      navigation.navigate(data.gameScreen, { week: data.week });
    }
  };

  const goNextWeek = () => {
    if (week < 12) {
      if (week + 1 === 2) navigation.replace('AnatomyWeek2');
      else navigation.replace('AnatomyWeek', { week: week + 1 });
    } else {
      navigation.navigate('AnatomyHub');
    }
  };

  return (
    <View style={styles.container}>
      {/* Unified Segmented Mode Bar: Learn | Quiz Match | 2D Arcade */}
      <View style={styles.modeBar}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'learn' && styles.modeBtnActive]}
          onPress={() => setMode('learn')}
        >
          <Text style={[styles.modeText, mode === 'learn' && styles.modeTextActive]}>📖 Learn</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'match' && styles.modeBtnActive]}
          onPress={() => setMode('match')}
        >
          <Text style={[styles.modeText, mode === 'match' && styles.modeTextActive]}>🎯 Quiz Match</Text>
        </TouchableOpacity>
        {data.gameScreen ? (
          <TouchableOpacity
            style={[styles.modeBtn, styles.arcadeBtn]}
            onPress={openArcade}
          >
            <Text style={styles.arcadeBtnText}>🕹️ 2D Arcade</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.header}>
        <Text style={[styles.weekTag, { color: data.accent }]}>WEEK {data.week} • {data.title.toUpperCase()}</Text>
        <Text style={styles.questionText}>{data.question}</Text>
      </View>

      {mode === 'learn' ? (
        <View style={styles.lessonArea}>
          <ScrollView contentContainerStyle={styles.accordionContainer} showsVerticalScrollIndicator={false}>
            {data.items.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.accordionCard, { borderLeftColor: item.color }]}
                  onPress={() => setExpandedId(isExpanded ? null : item.id)}
                  activeOpacity={0.85}
                >
                  <View style={styles.accordionTitleRow}>
                    <Text style={styles.accordionEmoji}>{item.icon}</Text>
                    <Text style={styles.accordionTitle}>{item.label}</Text>
                    <Text style={styles.accordionIcon}>{isExpanded ? '▼' : '▶'}</Text>
                  </View>
                  {isExpanded ? (
                    <View style={styles.accordionContent}>
                      <Text style={styles.accordionText}>{item.info}</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}

            <View style={styles.ctaRow}>
              <TouchableOpacity
                style={[styles.primaryCta, { backgroundColor: COLORS.astronomy }]}
                onPress={() => setMode('match')}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryCtaText}>🎯 Practice Quiz Match</Text>
              </TouchableOpacity>
              {data.gameScreen ? (
                <TouchableOpacity
                  style={[styles.primaryCta, { backgroundColor: COLORS.anatomy }]}
                  onPress={openArcade}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.primaryCtaText, { color: COLORS.textPrimary }]}>
                    🕹️ Play {data.gameName} (2D)
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </ScrollView>
        </View>
      ) : (
        <View style={styles.matchWrapper}>
          <View style={styles.matchHud}>
            <Text style={styles.matchCounter}>
              Matched: {matchedCount} / {data.items.length}
            </Text>
            <TouchableOpacity style={styles.resetPill} onPress={resetMatch}>
              <Text style={styles.resetPillText}>↺ Reset</Text>
            </TouchableOpacity>
          </View>

          {feedback ? (
            <View
              style={[
                styles.feedbackBanner,
                feedback.tone === 'good' ? styles.feedbackGood : styles.feedbackHint,
              ]}
            >
              <Text style={styles.feedbackText}>{feedback.text}</Text>
            </View>
          ) : null}

          <ScrollView contentContainerStyle={styles.slotsContainer} showsVerticalScrollIndicator={false}>
            {data.items.map((item) => {
              const isPlaced = placed[item.id] === item.id;
              return (
                <View key={`slot-${item.id}`} style={styles.slotRow}>
                  <View style={styles.iconContainer}>
                    <Text style={styles.slotIcon}>{item.icon}</Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.dropZone,
                      isPlaced && { borderColor: item.color, borderStyle: 'solid', backgroundColor: 'rgba(255,255,255,0.08)' },
                    ]}
                    onPress={() => handleSlotTap(item.id)}
                  >
                    {isPlaced ? (
                      <Text style={[styles.placedText, { color: item.color }]}>✓ {item.label}</Text>
                    ) : (
                      <Text style={styles.dropZoneHint}>
                        {selectedItem ? 'Tap here to place selected label' : 'Select a label below first'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>

          {!isComplete ? (
            <View style={styles.tray}>
              <Text style={styles.trayTitle}>Tap a label below, then tap its matching icon above:</Text>
              <View style={styles.labelBank}>
                {availableItems.map((item) => (
                  <TouchableOpacity
                    key={`label-${item.id}`}
                    style={[
                      styles.labelBadge,
                      selectedItem === item.id && styles.selectedLabelBadge,
                      { backgroundColor: item.color },
                    ]}
                    onPress={() => setSelectedItem(item.id === selectedItem ? null : item.id)}
                  >
                    <Text style={styles.labelText}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.successTray}>
              <Text style={styles.successTitle}>★★★ Outstanding!</Text>
              <Text style={styles.successText}>
                You matched every part of Week {data.week}: {data.title}!
              </Text>
              <View style={styles.buttonRow}>
                {data.gameScreen ? (
                  <TouchableOpacity
                    style={[styles.nextButton, { backgroundColor: COLORS.gold }]}
                    onPress={openArcade}
                  >
                    <Text style={[styles.nextButtonText, { color: COLORS.textInverse }]}>
                      🕹️ Play 2D Arcade →
                    </Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  style={[styles.nextButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
                  onPress={() => navigation.navigate('AnatomyHub')}
                >
                  <Text style={[styles.nextButtonText, { color: '#fff' }]}>Anatomy Hub</Text>
                </TouchableOpacity>
                {week < 12 ? (
                  <TouchableOpacity style={styles.nextButton} onPress={goNextWeek}>
                    <Text style={styles.nextButtonText}>Next Week →</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  notFoundText: { color: COLORS.textPrimary, marginTop: 80, textAlign: 'center', fontSize: 16 },
  modeBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  modeBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  modeBtnActive: {
    backgroundColor: COLORS.astronomy,
    borderColor: COLORS.astronomy,
  },
  modeText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '800',
  },
  modeTextActive: {
    color: COLORS.textInverse,
  },
  arcadeBtn: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    borderColor: COLORS.anatomy,
  },
  arcadeBtnText: {
    color: COLORS.anatomy,
    fontSize: 14,
    fontWeight: '800',
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
    alignItems: 'center',
  },
  weekTag: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  questionText: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  lessonArea: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  accordionContainer: {
    paddingVertical: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.sm,
  },
  accordionCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  accordionTitleRow: { flexDirection: 'row', alignItems: 'center' },
  accordionEmoji: { fontSize: 24, marginRight: SPACING.md },
  accordionTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800', flex: 1 },
  accordionIcon: { color: COLORS.textMuted, fontSize: 14 },
  accordionContent: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  accordionText: { color: COLORS.textSecondary, fontSize: 15, lineHeight: 23 },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  primaryCta: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: 14,
    borderRadius: RADII.pill,
  },
  primaryCtaText: {
    color: COLORS.textInverse,
    fontSize: 15,
    fontWeight: '900',
  },
  matchWrapper: {
    flex: 1,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  matchHud: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  matchCounter: {
    color: COLORS.astronomy,
    fontSize: 14,
    fontWeight: '800',
  },
  resetPill: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  resetPillText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  feedbackBanner: {
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  feedbackGood: {
    backgroundColor: 'rgba(74, 222, 128, 0.14)',
    borderColor: COLORS.success,
  },
  feedbackHint: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderColor: COLORS.gold,
  },
  feedbackText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  slotsContainer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  slotRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotIcon: { fontSize: 28 },
  dropZone: {
    flex: 1,
    height: 56,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    borderStyle: 'dashed',
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  dropZoneHint: { color: COLORS.textMuted, fontSize: 13 },
  placedText: { fontSize: 18, fontWeight: '800' },
  tray: {
    backgroundColor: COLORS.bgSurface,
    padding: SPACING.lg,
    borderTopLeftRadius: RADII.lg,
    borderTopRightRadius: RADII.lg,
    borderTopWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    gap: SPACING.md,
  },
  trayTitle: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  labelBank: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACING.sm },
  labelBadge: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: RADII.pill, opacity: 0.9 },
  selectedLabelBadge: { opacity: 1, transform: [{ scale: 1.08 }], borderWidth: 2.5, borderColor: '#fff' },
  labelText: { color: COLORS.textInverse, fontWeight: '800', fontSize: 15 },
  successTray: {
    backgroundColor: 'rgba(22, 163, 74, 0.92)',
    padding: SPACING.xl,
    borderTopLeftRadius: RADII.lg,
    borderTopRightRadius: RADII.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  successTitle: { color: '#fff', fontSize: 26, fontWeight: '900' },
  successText: { color: '#fff', fontSize: 15, textAlign: 'center', marginBottom: SPACING.sm },
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, justifyContent: 'center' },
  nextButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  nextButtonText: { color: '#15803D', fontSize: 15, fontWeight: '900' },
});
