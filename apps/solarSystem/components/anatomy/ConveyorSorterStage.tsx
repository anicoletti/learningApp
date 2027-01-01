import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import type {
  AnatomyArcadeGame,
  ArcadeOption,
  ArcadeScenario,
} from '../../data/anatomyArcadeData';
import {
  ANATOMY_V2_SPRITES,
  getAnatomySprite,
  type AnatomySpriteKey,
} from '../../data/anatomySprites';

export interface ConveyorSorterStageProps {
  game: AnatomyArcadeGame;
  options: ArcadeOption[];
  scenarios: ArcadeScenario[];
  scenarioIdx: number;
  lastMatchedOptionId: string | null;
  wrongOptionId: string | null;
  onPickOption: (optionId: string) => void;
}

const HORIZONTAL_GRID_LINES = [0.22, 0.50, 0.78];
const VERTICAL_GRID_LINES = [0.16, 0.33, 0.50, 0.67, 0.84];
const CHEVRON_ITEMS = Array.from({ length: 28 }, (_, i) => i);
const CHEVRON_STRIDE = 44;

function resolveScenarioSprite(
  scenario: ArcadeScenario | undefined,
  options: ArcadeOption[]
): AnatomySpriteKey {
  if (scenario?.orbSpriteKey && scenario.orbSpriteKey in ANATOMY_V2_SPRITES) {
    return scenario.orbSpriteKey as AnatomySpriteKey;
  }
  if (scenario) {
    const matched = options.find((opt) => opt.id === scenario.answerId);
    if (matched && matched.spriteKey in ANATOMY_V2_SPRITES) {
      return matched.spriteKey as AnatomySpriteKey;
    }
  }
  return 'orb_rainbow';
}

function safeOptionSprite(key: string): AnatomySpriteKey {
  if (key in ANATOMY_V2_SPRITES) {
    return key as AnatomySpriteKey;
  }
  return 'sense_sight';
}

export default function ConveyorSorterStage({
  game,
  options,
  scenarios,
  scenarioIdx,
  lastMatchedOptionId,
  wrongOptionId,
  onPickOption,
}: ConveyorSorterStageProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const showPreviewOrbs = width >= 600;
  const isNarrowMobile = width < 460;

  const safeIdx =
    scenarios.length > 0 ? Math.min(Math.max(0, scenarioIdx), scenarios.length - 1) : 0;
  const current = scenarios[safeIdx];
  const prevScenario = safeIdx > 0 ? scenarios[safeIdx - 1] : undefined;
  const nextScenario =
    safeIdx + 1 < scenarios.length ? scenarios[safeIdx + 1] : undefined;

  const isSenseWeek = game.week === 5;

  // Conveyor belt light chevron horizontal loop
  const chevronSlideAnim = useRef(new Animated.Value(0)).current;
  // Target reticle pulse animation (1.0 -> 1.07)
  const reticlePulseAnim = useRef(new Animated.Value(0)).current;
  // Receptor hologram gentle pulse
  const receptorPulseAnim = useRef(new Animated.Value(0)).current;
  // Match energy beam flash whenever lastMatchedOptionId changes
  const matchFlashAnim = useRef(new Animated.Value(0)).current;
  // Active orb roll-in entrance when scenario advances
  const orbEnterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    chevronSlideAnim.setValue(0);
    const loop = Animated.loop(
      Animated.timing(chevronSlideAnim, {
        toValue: CHEVRON_STRIDE,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [chevronSlideAnim]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(reticlePulseAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(reticlePulseAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [reticlePulseAnim]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(receptorPulseAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(receptorPulseAnim, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [receptorPulseAnim]);

  useEffect(() => {
    if (!lastMatchedOptionId) return;
    matchFlashAnim.setValue(0);
    Animated.sequence([
      Animated.timing(matchFlashAnim, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
      Animated.timing(matchFlashAnim, {
        toValue: 0,
        duration: 420,
        easing: Easing.in(Easing.ease),
        useNativeDriver: false,
      }),
    ]).start();
  }, [lastMatchedOptionId, scenarioIdx, matchFlashAnim]);

  useEffect(() => {
    orbEnterAnim.setValue(-26);
    Animated.timing(orbEnterAnim, {
      toValue: 0,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [safeIdx, orbEnterAnim]);

  const reticleScale = reticlePulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.07],
  });

  const receptorScale = receptorPulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.06],
  });

  const receptorOpacity = receptorPulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1],
  });

  const matchBeamScaleX = matchFlashAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1],
  });

  const dockCardStyle = isWide
    ? styles.dockCardWide
    : isNarrowMobile
      ? styles.dockCardNarrow
      : styles.dockCardMedium;

  return (
    <View style={styles.root}>
      {/* Upper Live Conveyor Stage */}
      <View style={[styles.stageBox, { borderColor: game.accent }]}>
        {/* Blueprint Grid */}
        {HORIZONTAL_GRID_LINES.map((ratio) => (
          <View
            key={`h-${ratio}`}
            pointerEvents="none"
            style={[styles.gridLineH, { top: `${ratio * 100}%` }]}
          />
        ))}
        {VERTICAL_GRID_LINES.map((ratio) => (
          <View
            key={`v-${ratio}`}
            pointerEvents="none"
            style={[styles.gridLineV, { left: `${ratio * 100}%` }]}
          />
        ))}

        {/* Top Stage Telemetry Header */}
        <View style={styles.stageHeaderRow}>
          <View style={[styles.stagePill, { borderColor: game.accent }]}>
            <View style={[styles.stageDot, { backgroundColor: game.accent }]} />
            <Text style={[styles.stagePillText, { color: game.accent }]}>
              {isSenseWeek ? 'SENSORY CONVEYOR FEED' : 'BIO-FILTER CONVEYOR FEED'}
            </Text>
          </View>
          <Text style={styles.signalCounter}>
            SIGNAL {Math.min(scenarioIdx + 1, scenarios.length)}/{scenarios.length}
          </Text>
        </View>

        {/* Middle Holographic Conveyor Belt + Orbs + Right Receptor */}
        <View style={styles.beltArena}>
          {/* Animated Horizontal Conveyor Track */}
          <View style={[styles.conveyorTrack, { borderColor: game.accent }]}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.chevronStrip,
                { transform: [{ translateX: chevronSlideAnim }] },
              ]}
            >
              {CHEVRON_ITEMS.map((item) => (
                <View key={item} style={styles.chevronCell}>
                  <View
                    style={[
                      styles.chevronBar,
                      { backgroundColor: game.accent, opacity: 0.38 },
                    ]}
                  />
                  <View
                    style={[
                      styles.chevronBarThin,
                      { backgroundColor: game.accent, opacity: 0.2 },
                    ]}
                  />
                </View>
              ))}
            </Animated.View>
          </View>

          {/* Foreground Row: Orbs on Belt + Right Receptor */}
          <View style={styles.beltContentRow}>
            {/* Left Muted Previous Preview Orb */}
            {showPreviewOrbs ? (
              <View style={styles.previewSlot}>
                {prevScenario ? (
                  <View style={styles.previewOrb}>
                    <Image
                      source={getAnatomySprite(resolveScenarioSprite(prevScenario, options))}
                      style={styles.previewSprite}
                      resizeMode="contain"
                    />
                    <Text style={styles.previewLabel} numberOfLines={1}>
                      {prevScenario.shortLabel}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.previewPlaceholder}>
                    <Text style={styles.previewPlaceholderText}>INTAKE</Text>
                  </View>
                )}
              </View>
            ) : null}

            {/* Center Active Stimulus Orb inside Pulsing Target Reticle */}
            <View style={styles.activeCenterWrap}>
              <Animated.View
                style={[
                  styles.reticleOuter,
                  {
                    borderColor: game.accent,
                    transform: [{ scale: reticleScale }],
                  },
                ]}
              >
                <Animated.View
                  style={[
                    styles.activeOrbInner,
                    { transform: [{ translateX: orbEnterAnim }] },
                  ]}
                >
                  {current ? (
                    <Image
                      source={getAnatomySprite(resolveScenarioSprite(current, options))}
                      style={styles.activeOrbSprite}
                      resizeMode="contain"
                    />
                  ) : null}
                </Animated.View>
              </Animated.View>

              {current ? (
                <View style={[styles.shortLabelBadge, { borderColor: game.accent }]}>
                  <Text style={styles.shortLabelText} numberOfLines={1}>
                    {current.shortLabel}
                  </Text>
                </View>
              ) : null}

              {/* Animated Match Energy Flash Beam below Reticle */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.matchBeam,
                  {
                    backgroundColor: COLORS.success,
                    opacity: matchFlashAnim,
                    transform: [{ scaleX: matchBeamScaleX }],
                  },
                ]}
              />
            </View>

            {/* Right Muted Upcoming Preview Orb */}
            {showPreviewOrbs ? (
              <View style={styles.previewSlot}>
                {nextScenario ? (
                  <View style={styles.previewOrb}>
                    <Image
                      source={getAnatomySprite(resolveScenarioSprite(nextScenario, options))}
                      style={styles.previewSprite}
                      resizeMode="contain"
                    />
                    <Text style={styles.previewLabel} numberOfLines={1}>
                      {nextScenario.shortLabel}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.previewPlaceholder}>
                    <Text style={styles.previewPlaceholderText}>FINAL</Text>
                  </View>
                )}
              </View>
            ) : null}

            {/* Right-Side Receptor Hologram */}
            <View style={styles.receptorColumn}>
              <Animated.View
                style={[
                  styles.receptorRing,
                  {
                    borderColor: isSenseWeek ? game.accent : '#38BDF8',
                    opacity: receptorOpacity,
                    transform: [{ scale: receptorScale }],
                  },
                ]}
              >
                <Image
                  source={
                    isSenseWeek
                      ? ANATOMY_V2_SPRITES.brain_receptor
                      : ANATOMY_V2_SPRITES.filter_urinary
                  }
                  style={styles.receptorSprite}
                  resizeMode="contain"
                />
              </Animated.View>
              <Text style={styles.receptorCaption} numberOfLines={2}>
                {isSenseWeek ? 'BRAIN RECEPTOR' : 'BODY FILTER HUB'}
              </Text>
            </View>
          </View>
        </View>

        {/* Full Readable Scenario Prompt Card directly beneath the belt */}
        {current ? (
          <View style={styles.promptBox}>
            <Text style={styles.promptText}>{current.prompt}</Text>
          </View>
        ) : null}
      </View>

      {/* Lower Organ Dock Row */}
      <View style={styles.dockSection}>
        <Text style={styles.dockHeader}>
          {isSenseWeek
            ? 'ROUTE TO THE MATCHING SENSE ORGAN'
            : 'ROUTE TO THE MATCHING FILTER ORGAN'}
        </Text>
        <View style={styles.dockRow}>
          {options.map((opt) => {
            const isMatched = lastMatchedOptionId === opt.id;
            const isWrong = wrongOptionId === opt.id;

            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => onPickOption(opt.id)}
                activeOpacity={0.82}
                accessibilityRole="button"
                accessibilityLabel={opt.label}
                style={[
                  styles.dockCard,
                  dockCardStyle,
                  { borderColor: opt.color },
                  isMatched && styles.dockCardMatched,
                  isWrong && styles.dockCardWrong,
                ]}
              >
                <View
                  style={[
                    styles.dockTopBeam,
                    {
                      backgroundColor: isMatched
                        ? COLORS.success
                        : isWrong
                          ? COLORS.danger
                          : opt.color,
                    },
                  ]}
                />
                <View style={styles.dockSpriteWrap}>
                  <Image
                    source={getAnatomySprite(safeOptionSprite(opt.spriteKey))}
                    style={styles.dockSprite}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.dockLabel} numberOfLines={2}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: SPACING.lg,
  },
  stageBox: {
    backgroundColor: '#081024',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.md,
    gap: SPACING.md,
    overflow: 'hidden',
    position: 'relative',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  stageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    zIndex: 2,
  },
  stagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(8, 16, 36, 0.85)',
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  stageDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  stagePillText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  signalCounter: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  beltArena: {
    position: 'relative',
    justifyContent: 'center',
    minHeight: 158,
    paddingVertical: SPACING.xs,
  },
  conveyorTrack: {
    position: 'absolute',
    left: -SPACING.md,
    right: -SPACING.md,
    top: '50%',
    marginTop: -24,
    height: 48,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  chevronStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -CHEVRON_STRIDE,
  },
  chevronCell: {
    width: CHEVRON_STRIDE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  chevronBar: {
    width: 10,
    height: 26,
    borderRadius: 3,
    transform: [{ skewX: '-22deg' }],
  },
  chevronBarThin: {
    width: 5,
    height: 20,
    borderRadius: 2,
    transform: [{ skewX: '-22deg' }],
  },
  beltContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    zIndex: 3,
  },
  previewSlot: {
    width: 84,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewOrb: {
    width: 68,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
    alignItems: 'center',
    gap: 3,
    opacity: 0.62,
  },
  previewSprite: {
    width: 34,
    height: 34,
  },
  previewLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  previewPlaceholder: {
    width: 60,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(148, 163, 184, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewPlaceholderText: {
    color: 'rgba(148, 163, 184, 0.55)',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  activeCenterWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reticleOuter: {
    width: 98,
    height: 98,
    borderRadius: 49,
    borderWidth: 2.5,
    backgroundColor: 'rgba(11, 18, 40, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeOrbInner: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(30, 41, 59, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeOrbSprite: {
    width: 64,
    height: 64,
  },
  shortLabelBadge: {
    backgroundColor: 'rgba(8, 16, 36, 0.95)',
    borderWidth: 1.5,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  shortLabelText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  matchBeam: {
    width: 120,
    height: 5,
    borderRadius: RADII.pill,
  },
  receptorColumn: {
    width: 86,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  receptorRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    backgroundColor: 'rgba(8, 20, 46, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receptorSprite: {
    width: 50,
    height: 50,
  },
  receptorCaption: {
    color: '#BAE6FD',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  promptBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    zIndex: 3,
  },
  promptText: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 24,
    textAlign: 'center',
  },
  dockSection: {
    gap: SPACING.sm,
  },
  dockHeader: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.3,
    textAlign: 'center',
  },
  dockRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  dockCard: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 2,
    paddingTop: 0,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  dockCardWide: {
    flex: 1,
    minWidth: 120,
  },
  dockCardMedium: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 130,
  },
  dockCardNarrow: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: 130,
  },
  dockCardMatched: {
    borderColor: COLORS.success,
    backgroundColor: 'rgba(74, 222, 128, 0.20)',
  },
  dockCardWrong: {
    borderColor: COLORS.danger,
    backgroundColor: 'rgba(248, 113, 113, 0.20)',
  },
  dockTopBeam: {
    width: '100%',
    height: 4,
    marginBottom: 4,
  },
  dockSpriteWrap: {
    width: 62,
    height: 62,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(8, 16, 36, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dockSprite: {
    width: 54,
    height: 54,
  },
  dockLabel: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 18,
  },
});
