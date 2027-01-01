import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { COLORS, RADII, SPACING, SolMascot } from 'shared-ui';
import type { AnatomyArcadeGame, PipelineStep } from '../../data/anatomyArcadeData';
import {
  ANATOMY_V2_SPRITES,
  getAnatomySprite,
  type AnatomySpriteKey,
} from '../../data/anatomySprites';

export interface CutawayPipelineStageProps {
  game: AnatomyArcadeGame;
  steps: PipelineStep[];
  shuffledTray: PipelineStep[];
  placedIds: string[];
  lastPlacedId: string | null;
  wrongPulseId: string | null;
  feedbackText: string | null;
  feedbackTone: 'good' | 'hint';
  onPickStep: (stepId: string) => void;
}

const HORIZONTAL_GRID_LINES = [0.16, 0.32, 0.48, 0.64, 0.80];
const VERTICAL_GRID_LINES = [0.20, 0.40, 0.60, 0.80];

function safeSpriteKey(key: string): AnatomySpriteKey {
  if (key in ANATOMY_V2_SPRITES) {
    return key as AnatomySpriteKey;
  }
  return 'xray_torso';
}

export default function CutawayPipelineStage({
  game,
  steps,
  shuffledTray,
  placedIds,
  lastPlacedId,
  wrongPulseId,
  feedbackText,
  feedbackTone,
  onPickStep,
}: CutawayPipelineStageProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const nodeSize = isWide ? 48 : 42;
  const defaultChamberHeight = isWide ? 440 : 380;

  const [chamberHeight, setChamberHeight] = useState<number>(defaultChamberHeight);

  const isDigestion = game.week === 6;
  const flowColor = isDigestion ? '#FBBF24' : '#38BDF8';
  const flowHaloColor = isDigestion
    ? 'rgba(251, 191, 36, 0.32)'
    : 'rgba(56, 189, 248, 0.32)';
  const trayHeaderColor = isDigestion
    ? '#FB923C'
    : game.week === 10
      ? '#60A5FA'
      : game.accent;

  // Pulse animation for the NEXT target slot
  const nextPulseAnim = useRef(new Animated.Value(0)).current;
  // Staggered flow progress animations for 3 nutrient/oxygen orbs
  const flowAnimA = useRef(new Animated.Value(0)).current;
  const flowAnimB = useRef(new Animated.Value(0)).current;
  const flowAnimC = useRef(new Animated.Value(0)).current;
  // Pop celebration animation when a new station is placed
  const placedPopAnim = useRef(new Animated.Value(1)).current;
  // Shake/flash animation for wrong tray choice
  const wrongShakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(nextPulseAnim, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(nextPulseAnim, {
          toValue: 0,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [nextPulseAnim]);

  useEffect(() => {
    const makeFlowLoop = (anim: Animated.Value, delayMs: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delayMs),
          Animated.timing(anim, {
            toValue: 1,
            duration: 2400,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: false,
          }),
        ])
      );

    flowAnimA.setValue(0);
    flowAnimB.setValue(0);
    flowAnimC.setValue(0);

    const loopA = makeFlowLoop(flowAnimA, 0);
    const loopB = makeFlowLoop(flowAnimB, 800);
    const loopC = makeFlowLoop(flowAnimC, 1600);

    loopA.start();
    loopB.start();
    loopC.start();

    return () => {
      loopA.stop();
      loopB.stop();
      loopC.stop();
    };
  }, [flowAnimA, flowAnimB, flowAnimC, placedIds.length]);

  useEffect(() => {
    if (!lastPlacedId) return;
    placedPopAnim.setValue(0.68);
    Animated.sequence([
      Animated.timing(placedPopAnim, {
        toValue: 1.16,
        duration: 180,
        easing: Easing.out(Easing.back(1.8)),
        useNativeDriver: false,
      }),
      Animated.timing(placedPopAnim, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
    ]).start();
  }, [lastPlacedId, placedPopAnim]);

  useEffect(() => {
    if (!wrongPulseId) return;
    wrongShakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(wrongShakeAnim, {
        toValue: -6,
        duration: 55,
        useNativeDriver: false,
      }),
      Animated.timing(wrongShakeAnim, {
        toValue: 6,
        duration: 55,
        useNativeDriver: false,
      }),
      Animated.timing(wrongShakeAnim, {
        toValue: -4,
        duration: 55,
        useNativeDriver: false,
      }),
      Animated.timing(wrongShakeAnim, {
        toValue: 0,
        duration: 55,
        useNativeDriver: false,
      }),
    ]).start();
  }, [wrongPulseId, wrongShakeAnim]);

  const placedSet = useMemo(() => new Set(placedIds), [placedIds]);
  const remainingSteps = useMemo(
    () => shuffledTray.filter((step) => !placedSet.has(step.id)),
    [shuffledTray, placedSet]
  );

  const allPlaced = steps.length > 0 && placedIds.length >= steps.length;
  const nextStep = !allPlaced ? steps[placedIds.length] : undefined;

  // Compute vertical flow bounds in pixels based on placed stations
  const topSlotY = steps.length > 0 ? steps[0].slotY : 0.12;
  const deepestPlacedY = useMemo(() => {
    let maxY = topSlotY;
    for (const step of steps) {
      if (placedSet.has(step.id) && step.slotY > maxY) {
        maxY = step.slotY;
      }
    }
    return maxY;
  }, [steps, placedSet, topSlotY]);
  const flowStartPx = Math.max(12, topSlotY * chamberHeight);
  const flowEndPx = Math.max(flowStartPx + 18, deepestPlacedY * chamberHeight);

  const nextRingScale = nextPulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 1.1],
  });
  const nextRingOpacity = nextPulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.68, 1],
  });

  const handleChamberLayout = (event: LayoutChangeEvent) => {
    const measuredH = event.nativeEvent.layout.height;
    if (measuredH > 0 && Math.abs(measuredH - chamberHeight) > 2) {
      setChamberHeight(measuredH);
    }
  };

  const renderFlowOrb = (anim: Animated.Value, key: string) => {
    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [flowStartPx - 8, flowEndPx - 8],
    });
    const opacity = anim.interpolate({
      inputRange: [0, 0.12, 0.85, 1],
      outputRange: [0, 0.95, 0.95, 0],
    });
    return (
      <Animated.View
        key={key}
        pointerEvents="none"
        style={[
          styles.flowOrbHalo,
          {
            backgroundColor: flowHaloColor,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={[styles.flowOrbCore, { backgroundColor: flowColor }]} />
      </Animated.View>
    );
  };

  const solHintMessage = feedbackText
    ? feedbackText
    : nextStep
      ? `Next up: ${nextStep.hint}`
      : `Tract Complete! Every organ in the ${game.title} is connected and flowing!`;

  const hintBarBorderColor = feedbackText
    ? feedbackTone === 'good'
      ? COLORS.success
      : COLORS.gold
    : allPlaced
      ? COLORS.success
      : 'rgba(56, 189, 248, 0.45)';

  return (
    <View style={styles.root}>
      {/* Main Responsive Split Layout */}
      <View style={[styles.splitRow, isWide ? styles.splitWide : styles.splitCompact]}>
        {/* Left / Top: Holographic X-Ray Chamber */}
        <View
          onLayout={handleChamberLayout}
          style={[
            styles.chamber,
            { minHeight: defaultChamberHeight },
            isWide ? styles.chamberWide : styles.chamberCompact,
          ]}
        >
          {/* Blueprint Grid Lines */}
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

          {/* Top Lab Header Strip inside Chamber */}
          <View style={styles.chamberHudRow} pointerEvents="none">
            <View style={styles.chamberTag}>
              <View style={[styles.chamberDot, { backgroundColor: flowColor }]} />
              <Text style={styles.chamberTagText}>
                {isDigestion ? 'DIGESTIVE X-RAY SCAN' : 'AIRWAY X-RAY SCAN'}
              </Text>
            </View>
            <Text style={styles.chamberProgressText}>
              {placedIds.length}/{steps.length} LOCKED
            </Text>
          </View>

          {/* Centered Holographic Torso Silhouette */}
          <View style={styles.torsoWrap} pointerEvents="none">
            <Image
              source={ANATOMY_V2_SPRITES.xray_torso}
              style={styles.torsoImage}
              resizeMode="contain"
            />
          </View>

          {/* Vertical Glowing Tract Spine behind placed stations */}
          {placedIds.length > 0 ? (
            <View
              pointerEvents="none"
              style={[
                styles.tractSpine,
                {
                  top: flowStartPx,
                  height: Math.max(12, flowEndPx - flowStartPx),
                  backgroundColor: flowHaloColor,
                  borderColor: flowColor,
                },
              ]}
            />
          ) : null}

          {/* Animated Nutrient / Oxygen Flow Orbs */}
          {placedIds.length > 0 ? (
            <>
              {renderFlowOrb(flowAnimA, 'orb-a')}
              {renderFlowOrb(flowAnimB, 'orb-b')}
              {renderFlowOrb(flowAnimC, 'orb-c')}
            </>
          ) : null}

          {/* Positioned Organ Stations */}
          {steps.map((step, idx) => {
            const isPlaced = placedSet.has(step.id);
            const isNext = !allPlaced && idx === placedIds.length;
            const isLastPlaced = isPlaced && lastPlacedId === step.id;

            // Place callout labels cleanly to avoid overlap on parallel slots
            const labelSide: 'left' | 'right' =
              step.slotX < 0.45
                ? 'left'
                : step.slotX > 0.55
                  ? 'right'
                  : idx % 2 === 0
                    ? 'right'
                    : 'left';

            const nodeContainerStyle = {
              left: `${step.slotX * 100}%` as `${number}%`,
              top: `${step.slotY * 100}%` as `${number}%`,
              marginLeft: -nodeSize / 2,
              marginTop: -nodeSize / 2,
              width: nodeSize,
              height: nodeSize,
            };

            if (isPlaced) {
              return (
                <View key={step.id} style={[styles.stationAnchor, nodeContainerStyle]}>
                  <Animated.View
                    style={[
                      styles.placedNode,
                      {
                        width: nodeSize,
                        height: nodeSize,
                        borderRadius: nodeSize / 2,
                        borderColor: step.color,
                        transform: isLastPlaced ? [{ scale: placedPopAnim }] : undefined,
                      },
                    ]}
                  >
                    <Image
                      source={getAnatomySprite(safeSpriteKey(step.spriteKey))}
                      style={{ width: nodeSize - 10, height: nodeSize - 10 }}
                      resizeMode="contain"
                    />
                  </Animated.View>

                  <View
                    pointerEvents="none"
                    style={[
                      styles.calloutPill,
                      { borderColor: step.color },
                      labelSide === 'right'
                        ? { left: nodeSize + 6 }
                        : { right: nodeSize + 6 },
                    ]}
                  >
                    <Text style={styles.calloutText} numberOfLines={1}>
                      {idx + 1}. {step.label}
                    </Text>
                  </View>
                </View>
              );
            }

            if (isNext) {
              return (
                <View key={step.id} style={[styles.stationAnchor, nodeContainerStyle]}>
                  <Animated.View
                    style={[
                      styles.nextSlotRing,
                      {
                        width: nodeSize,
                        height: nodeSize,
                        borderRadius: nodeSize / 2,
                        borderColor: flowColor,
                        opacity: nextRingOpacity,
                        transform: [{ scale: nextRingScale }],
                      },
                    ]}
                  >
                    <Text style={[styles.nextSlotNum, { color: flowColor }]}>
                      #{idx + 1}
                    </Text>
                    <Text style={styles.nextSlotTag}>NEXT</Text>
                  </Animated.View>
                </View>
              );
            }

            return (
              <View key={step.id} style={[styles.stationAnchor, nodeContainerStyle]}>
                <View
                  style={[
                    styles.futureSlotRing,
                    {
                      width: nodeSize - 6,
                      height: nodeSize - 6,
                      borderRadius: (nodeSize - 6) / 2,
                    },
                  ]}
                >
                  <Text style={styles.futureSlotNum}>#{idx + 1}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Right / Bottom: Organ Tray Panel */}
        <View
          style={[
            styles.trayPanel,
            isWide ? styles.trayPanelWide : styles.trayPanelCompact,
          ]}
        >
          <View style={styles.trayHeader}>
            <Text style={[styles.trayTitle, { color: trayHeaderColor }]}>
              PLACE ORGANS IN ORDER
            </Text>
            <View style={styles.trayCounterPill}>
              <Text style={styles.trayCounterText}>
                Placed {placedIds.length}/{steps.length}
              </Text>
            </View>
          </View>

          {allPlaced ? (
            <View style={styles.completeCard}>
              <Text style={styles.completeStars}>★ ★ ★</Text>
              <Text style={styles.completeTitle}>Tract Complete!</Text>
              <Text style={styles.completeDesc}>
                All {steps.length} organs are locked in sequence inside the holo-chamber.
              </Text>
            </View>
          ) : (
            <View style={[styles.trayList, !isWide && styles.trayGridCompact]}>
              {remainingSteps.map((step) => {
                const isWrong = wrongPulseId === step.id;
                return (
                  <Animated.View
                    key={step.id}
                    style={[
                      isWide ? styles.trayCardWrapWide : styles.trayCardWrapCompact,
                      isWrong ? { transform: [{ translateX: wrongShakeAnim }] } : undefined,
                    ]}
                  >
                    <TouchableOpacity
                      style={[
                        styles.trayCard,
                        isWrong && styles.trayCardWrong,
                      ]}
                      onPress={() => onPickStep(step.id)}
                      activeOpacity={0.82}
                      accessibilityRole="button"
                      accessibilityLabel={`Place ${step.label}`}
                    >
                      <View
                        style={[
                          styles.trayAccentBar,
                          { backgroundColor: isWrong ? COLORS.danger : step.color },
                        ]}
                      />
                      <View style={styles.traySpriteBox}>
                        <Image
                          source={getAnatomySprite(safeSpriteKey(step.spriteKey))}
                          style={styles.traySprite}
                          resizeMode="contain"
                        />
                      </View>
                      <View style={styles.trayTextCol}>
                        <Text style={styles.trayOrganLabel} numberOfLines={2}>
                          {step.label}
                        </Text>
                        <Text style={styles.trayTapHint}>Tap to place</Text>
                      </View>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* Bottom Sol Lab Hint Bar */}
      <View style={[styles.solHintBar, { borderColor: hintBarBorderColor }]}>
        <SolMascot size="sm" variant="anatomy" />
        <View style={styles.solHintTextWrap}>
          <Text style={styles.solHintTag}>
            {feedbackText
              ? feedbackTone === 'good'
                ? 'SOL LAB TELEMETRY'
                : 'SOL LAB HINT'
              : allPlaced
                ? 'SOL LAB COMPLETE'
                : 'SOL LAB GUIDE'}
          </Text>
          <Text style={styles.solHintText}>{solHintMessage}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: SPACING.md,
  },
  splitRow: {
    width: '100%',
    gap: SPACING.md,
    alignItems: 'stretch',
  },
  splitWide: {
    flexDirection: 'row',
  },
  splitCompact: {
    flexDirection: 'column',
  },
  chamber: {
    backgroundColor: '#081024',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    overflow: 'hidden',
    position: 'relative',
  },
  chamberWide: {
    flex: 1.6,
  },
  chamberCompact: {
    width: '100%',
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
  chamberHudRow: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 5,
  },
  chamberTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(8, 16, 36, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.28)',
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  chamberDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  chamberTagText: {
    color: '#BAE6FD',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  chamberProgressText: {
    color: '#7DD3FC',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  torsoWrap: {
    position: 'absolute',
    top: '5%',
    bottom: '3%',
    left: '8%',
    right: '8%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  torsoImage: {
    width: '100%',
    height: '100%',
    opacity: 0.42,
  },
  tractSpine: {
    position: 'absolute',
    left: '50%',
    marginLeft: -3,
    width: 6,
    borderRadius: 3,
    borderWidth: 1,
    zIndex: 2,
  },
  flowOrbHalo: {
    position: 'absolute',
    left: '50%',
    top: 0,
    marginLeft: -9,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  flowOrbCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stationAnchor: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  placedNode: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calloutPill: {
    position: 'absolute',
    backgroundColor: 'rgba(8, 16, 36, 0.92)',
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
    maxWidth: 148,
  },
  calloutText: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: '800',
  },
  nextSlotRing: {
    borderWidth: 2,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextSlotNum: {
    fontSize: 11,
    fontWeight: '900',
    lineHeight: 13,
  },
  nextSlotTag: {
    color: COLORS.textPrimary,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  futureSlotRing: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(148, 163, 184, 0.4)',
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  futureSlotNum: {
    color: 'rgba(148, 163, 184, 0.78)',
    fontSize: 11,
    fontWeight: '800',
  },
  trayPanel: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  trayPanelWide: {
    flex: 1,
  },
  trayPanelCompact: {
    width: '100%',
  },
  trayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  trayTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  trayCounterPill: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  trayCounterText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '800',
  },
  trayList: {
    gap: SPACING.sm,
  },
  trayGridCompact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  trayCardWrapWide: {
    width: '100%',
  },
  trayCardWrapCompact: {
    width: '48.5%',
  },
  trayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    paddingVertical: 8,
    paddingRight: 10,
    paddingLeft: 0,
    overflow: 'hidden',
    gap: SPACING.sm,
  },
  trayCardWrong: {
    borderColor: COLORS.danger,
    backgroundColor: 'rgba(248, 113, 113, 0.16)',
  },
  trayAccentBar: {
    width: 5,
    alignSelf: 'stretch',
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  traySpriteBox: {
    width: 48,
    height: 48,
    borderRadius: RADII.sm,
    backgroundColor: 'rgba(8, 16, 36, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  traySprite: {
    width: 44,
    height: 44,
  },
  trayTextCol: {
    flex: 1,
    gap: 2,
  },
  trayOrganLabel: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 18,
  },
  trayTapHint: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  completeCard: {
    flex: 1,
    minHeight: 180,
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.success,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  completeStars: {
    color: COLORS.gold,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 4,
  },
  completeTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
  },
  completeDesc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  solHintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.md,
  },
  solHintTextWrap: {
    flex: 1,
    gap: 2,
  },
  solHintTag: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  solHintText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },
});
