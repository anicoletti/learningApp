import React, { useEffect, useRef, useState } from 'react';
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
import { COLORS, RADII, SPACING } from 'shared-ui';
import {
  AnatomyArcadeGame,
  ArcadeOption,
  ArcadeScenario,
} from '../../data/anatomyArcadeData';
import {
  ANATOMY_V2_SPRITES,
  AnatomySpriteKey,
  getAnatomySprite,
} from '../../data/anatomySprites';

export interface BloodstreamExpressStageProps {
  game: AnatomyArcadeGame;
  options: ArcadeOption[];
  scenarios: ArcadeScenario[];
  scenarioIdx: number;
  lastMatchedOptionId: string | null;
  wrongOptionId: string | null;
  onPickOption: (optionId: string) => void;
}

interface StreamCellConfig {
  id: string;
  laneTopPct: number;
  size: number;
  initialOffset: number;
  durationMs: number;
  opacity: number;
}

const RED_CELL_LANES: StreamCellConfig[] = [
  { id: 'rbc-1a', laneTopPct: 16, size: 42, initialOffset: 0.05, durationMs: 4200, opacity: 0.92 },
  { id: 'rbc-1b', laneTopPct: 18, size: 38, initialOffset: 0.55, durationMs: 4200, opacity: 0.85 },
  { id: 'rbc-2a', laneTopPct: 44, size: 48, initialOffset: 0.25, durationMs: 3600, opacity: 0.96 },
  { id: 'rbc-2b', laneTopPct: 46, size: 44, initialOffset: 0.74, durationMs: 3600, opacity: 0.9 },
  { id: 'rbc-3a', laneTopPct: 72, size: 40, initialOffset: 0.14, durationMs: 4600, opacity: 0.88 },
  { id: 'rbc-3b', laneTopPct: 70, size: 36, initialOffset: 0.64, durationMs: 4600, opacity: 0.82 },
];

const AMBIENT_HORMONES = [
  { id: 'amb-h1', laneTopPct: 28, initialOffset: 0.18, durationMs: 5600 },
  { id: 'amb-h2', laneTopPct: 62, initialOffset: 0.68, durationMs: 6200 },
];

const AMBIENT_GOLD_DOTS = [
  { id: 'dot-1', laneTopPct: 22, size: 8, initialOffset: 0.1, durationMs: 3900 },
  { id: 'dot-2', laneTopPct: 52, size: 10, initialOffset: 0.42, durationMs: 3400 },
  { id: 'dot-3', laneTopPct: 78, size: 7, initialOffset: 0.78, durationMs: 4300 },
  { id: 'dot-4', laneTopPct: 36, size: 6, initialOffset: 0.88, durationMs: 3700 },
];

const ENDOTHELIAL_BUMPS = Array.from({ length: 12 }, (_, idx) => idx);

function startStreamLoop(
  animValue: Animated.Value,
  initialOffset: number,
  durationMs: number
): () => void {
  let cancelled = false;
  let activeAnim: Animated.CompositeAnimation | null = null;

  animValue.setValue(initialOffset);
  const firstDuration = Math.max(120, Math.round((1 - initialOffset) * durationMs));

  const firstLeg = Animated.timing(animValue, {
    toValue: 1,
    duration: firstDuration,
    easing: Easing.linear,
    useNativeDriver: false,
  });

  activeAnim = firstLeg;
  firstLeg.start(({ finished }) => {
    if (!finished || cancelled) return;
    animValue.setValue(0);
    const loop = Animated.loop(
      Animated.timing(animValue, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );
    activeAnim = loop;
    loop.start();
  });

  return () => {
    cancelled = true;
    activeAnim?.stop();
  };
}

function getDispatchTargetVisual(answerId: string): {
  sprite: ReturnType<typeof getAnatomySprite>;
  color: string;
  tag: string;
} {
  switch (answerId) {
    case 'protection':
      return {
        sprite: ANATOMY_V2_SPRITES.sprite_virus,
        color: '#34D399',
        tag: 'ALERT',
      };
    case 'transportation':
      return {
        sprite: ANATOMY_V2_SPRITES.pod_transport,
        color: '#FBBF24',
        tag: 'CARGO',
      };
    case 'communication':
      return {
        sprite: ANATOMY_V2_SPRITES.pod_communication,
        color: '#C084FC',
        tag: 'SIGNAL',
      };
    case 'temperature':
      return {
        sprite: ANATOMY_V2_SPRITES.pod_temperature,
        color: '#38BDF8',
        tag: 'THERMO',
      };
    default:
      return {
        sprite: ANATOMY_V2_SPRITES.pod_transport,
        color: '#FBBF24',
        tag: 'DISPATCH',
      };
  }
}

export default function BloodstreamExpressStage({
  game,
  options,
  scenarios,
  scenarioIdx,
  lastMatchedOptionId,
  wrongOptionId,
  onPickOption,
}: BloodstreamExpressStageProps) {
  const { width: windowWidth } = useWindowDimensions();
  const isMobile = windowWidth < 560;
  const isEndocrine = game.week === 11;

  const vesselHeight = isMobile ? 175 : 205;
  const [vesselWidth, setVesselWidth] = useState<number>(
    Math.min(Math.max(windowWidth - 48, 280), 760)
  );

  const safeIdx = Math.min(scenarioIdx, Math.max(0, scenarios.length - 1));
  const current = scenarios[safeIdx];

  // Streaming background particles
  const rbcAnims = useRef(RED_CELL_LANES.map(() => new Animated.Value(0))).current;
  const hormoneAmbAnims = useRef(AMBIENT_HORMONES.map(() => new Animated.Value(0))).current;
  const goldDotAnims = useRef(AMBIENT_GOLD_DOTS.map(() => new Animated.Value(0))).current;

  // Target bobbing animation (Week 12) + anchor pulse (Week 11)
  const bobAnim = useRef(new Animated.Value(0)).current;

  // Match launch projectile animation (0 -> 1 across vessel)
  const launchProgress = useRef(new Animated.Value(0)).current;
  const [activeLaunchId, setActiveLaunchId] = useState<string | null>(null);

  // Wrong-tap shake feedback
  const wrongShake = useRef(new Animated.Value(0)).current;

  // Start ambient blood cell, hormone, and gold dot streams
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    rbcAnims.forEach((anim, idx) => {
      const cfg = RED_CELL_LANES[idx];
      cleanups.push(startStreamLoop(anim, cfg.initialOffset, cfg.durationMs));
    });
    hormoneAmbAnims.forEach((anim, idx) => {
      const cfg = AMBIENT_HORMONES[idx];
      cleanups.push(startStreamLoop(anim, cfg.initialOffset, cfg.durationMs));
    });
    goldDotAnims.forEach((anim, idx) => {
      const cfg = AMBIENT_GOLD_DOTS[idx];
      cleanups.push(startStreamLoop(anim, cfg.initialOffset, cfg.durationMs));
    });

    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ])
    );
    bobLoop.start();

    return () => {
      cleanups.forEach((fn) => fn());
      bobLoop.stop();
    };
  }, [rbcAnims, hormoneAmbAnims, goldDotAnims, bobAnim]);

  // Launch pod / hormone envelope zip across the bloodstream on match
  useEffect(() => {
    if (!lastMatchedOptionId) {
      setActiveLaunchId(null);
      return;
    }

    setActiveLaunchId(lastMatchedOptionId);
    launchProgress.setValue(0);

    const anim = Animated.timing(launchProgress, {
      toValue: 1,
      duration: 720,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    anim.start(({ finished }) => {
      if (finished) {
        setActiveLaunchId(null);
      }
    });

    return () => {
      anim.stop();
    };
  }, [lastMatchedOptionId, scenarioIdx, launchProgress]);

  // Wrong-tap shake feedback
  useEffect(() => {
    if (!wrongOptionId) return;
    wrongShake.setValue(0);
    const shakeAnim = Animated.sequence([
      Animated.timing(wrongShake, { toValue: -6, duration: 55, useNativeDriver: false }),
      Animated.timing(wrongShake, { toValue: 6, duration: 55, useNativeDriver: false }),
      Animated.timing(wrongShake, { toValue: -4, duration: 50, useNativeDriver: false }),
      Animated.timing(wrongShake, { toValue: 4, duration: 50, useNativeDriver: false }),
      Animated.timing(wrongShake, { toValue: 0, duration: 45, useNativeDriver: false }),
    ]);
    shakeAnim.start();
    return () => {
      shakeAnim.stop();
    };
  }, [wrongOptionId, wrongShake]);

  const handleVesselLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 120 && Math.abs(w - vesselWidth) > 2) {
      setVesselWidth(w);
    }
  };

  const bannerPrefix = isEndocrine ? 'ENDOCRINE RELAY:' : 'INCOMING DISPATCH:';
  const bannerAccent = isEndocrine ? '#C084FC' : '#FBBF24';
  const frameBorderColor = isEndocrine
    ? 'rgba(192, 132, 252, 0.52)'
    : 'rgba(239, 68, 68, 0.55)';

  const targetVisual = current
    ? getDispatchTargetVisual(current.answerId)
    : getDispatchTargetVisual('transportation');

  const bobTranslateY = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-6, 6],
  });

  // Determine which sprite launches across the bloodstream
  const getLaunchedSprite = () => {
    if (isEndocrine) {
      return ANATOMY_V2_SPRITES.pod_communication;
    }
    if (activeLaunchId === 'protection') {
      return ANATOMY_V2_SPRITES.sprite_defender_pod;
    }
    const matchedOpt = options.find((o) => o.id === activeLaunchId);
    if (matchedOpt) {
      return getAnatomySprite(matchedOpt.spriteKey as AnatomySpriteKey);
    }
    return ANATOMY_V2_SPRITES.pod_transport;
  };

  const launchStartX = isEndocrine ? (isMobile ? 54 : 84) : (isMobile ? 48 : 74);
  const launchEndX = Math.max(launchStartX + 120, vesselWidth - (isMobile ? 74 : 112));

  const launchTranslateX = launchProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [launchStartX, launchEndX],
  });
  const launchOpacity = launchProgress.interpolate({
    inputRange: [0, 0.08, 0.88, 1],
    outputRange: [0, 1, 1, 0],
  });
  const launchScale = launchProgress.interpolate({
    inputRange: [0, 0.2, 0.85, 1],
    outputRange: [0.75, 1.15, 1.05, 0.85],
  });
  const trailWidth = launchProgress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [18, 96, 56],
  });

  const arrivalGlowOpacity = launchProgress.interpolate({
    inputRange: [0, 0.65, 0.88, 1],
    outputRange: [0, 0, 0.95, 0],
  });

  const launchAccentColor = isEndocrine
    ? '#E879F9'
    : activeLaunchId === 'protection'
      ? '#38BDF8'
      : '#FBBF24';

  return (
    <View style={styles.wrapper}>
      {/* Outer Lab Frame */}
      <View
        style={[
          styles.labFrame,
          {
            borderColor: frameBorderColor,
            shadowColor: isEndocrine ? '#C084FC' : '#EF4444',
          },
        ]}
      >
        {/* Subtle Blueprint Grid */}
        <View style={styles.gridOverlay} pointerEvents="none">
          {[0.2, 0.4, 0.6, 0.8].map((r) => (
            <View
              key={`gh-${r}`}
              style={[styles.gridLineH, { top: `${Math.round(r * 100)}%` }]}
            />
          ))}
          {[0.16, 0.32, 0.48, 0.64, 0.8].map((r) => (
            <View
              key={`gv-${r}`}
              style={[styles.gridLineV, { left: `${Math.round(r * 100)}%` }]}
            />
          ))}
        </View>

        {/* Incoming Dispatch Radar Banner */}
        <View style={[styles.radarBanner, { borderColor: bannerAccent }]}>
          <View style={styles.radarHeaderRow}>
            <View style={styles.radarPulseRow}>
              <View style={[styles.radarDot, { backgroundColor: bannerAccent }]} />
              <Text style={[styles.radarPrefix, { color: bannerAccent }]}>
                {bannerPrefix}
              </Text>
            </View>
            {current ? (
              <View
                style={[
                  styles.shortLabelPill,
                  {
                    borderColor: bannerAccent,
                    backgroundColor: isEndocrine
                      ? 'rgba(192, 132, 252, 0.16)'
                      : 'rgba(251, 191, 36, 0.16)',
                  },
                ]}
              >
                <Text style={[styles.shortLabelText, { color: bannerAccent }]}>
                  {current.shortLabel.toUpperCase()}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.radarPrompt, isMobile && styles.radarPromptMobile]}>
            {current ? current.prompt : game.instructions}
          </Text>
        </View>

        {/* Wide Animated Crimson Blood Vessel Cross-Section */}
        <View
          style={[styles.vesselTube, { height: vesselHeight }]}
          onLayout={handleVesselLayout}
        >
          {/* Inner luminous plasma center highlight */}
          <View style={styles.vesselCenterBand} pointerEvents="none" />
          <View style={styles.vesselUpperSheen} pointerEvents="none" />

          {/* Subtle Endothelial Cell Bumps along top and bottom walls */}
          <View style={styles.endothelialRowTop} pointerEvents="none">
            {ENDOTHELIAL_BUMPS.map((idx) => (
              <View key={`endo-top-${idx}`} style={styles.endothelialBump} />
            ))}
          </View>
          <View style={styles.endothelialRowBottom} pointerEvents="none">
            {ENDOTHELIAL_BUMPS.map((idx) => (
              <View key={`endo-bot-${idx}`} style={styles.endothelialBump} />
            ))}
          </View>

          {/* Ambient Floating Gold Glow Dots */}
          {goldDotAnims.map((anim, idx) => {
            const cfg = AMBIENT_GOLD_DOTS[idx];
            const tx = anim.interpolate({
              inputRange: [0, 1],
              outputRange: [-24, vesselWidth + 24],
            });
            return (
              <Animated.View
                key={cfg.id}
                pointerEvents="none"
                style={[
                  styles.goldGlowDot,
                  {
                    top: `${cfg.laneTopPct}%`,
                    width: cfg.size,
                    height: cfg.size,
                    borderRadius: cfg.size / 2,
                    transform: [{ translateX: tx }],
                  },
                ]}
              />
            );
          })}

          {/* Ambient Floating Violet Hormone Envelopes */}
          {hormoneAmbAnims.map((anim, idx) => {
            const cfg = AMBIENT_HORMONES[idx];
            const tx = anim.interpolate({
              inputRange: [0, 1],
              outputRange: [-44, vesselWidth + 44],
            });
            return (
              <Animated.Image
                key={cfg.id}
                source={ANATOMY_V2_SPRITES.pod_communication}
                style={[
                  styles.ambientHormone,
                  {
                    top: `${cfg.laneTopPct}%`,
                    transform: [{ translateX: tx }],
                  },
                ]}
                resizeMode="contain"
              />
            );
          })}

          {/* Continuously Streaming Red Blood Cells in 3 Staggered Lanes */}
          {rbcAnims.map((anim, idx) => {
            const cfg = RED_CELL_LANES[idx];
            const tx = anim.interpolate({
              inputRange: [0, 1],
              outputRange: [-60, vesselWidth + 60],
            });
            return (
              <Animated.Image
                key={cfg.id}
                source={ANATOMY_V2_SPRITES.circ_blood_cells}
                style={[
                  styles.streamRbc,
                  {
                    top: `${cfg.laneTopPct}%`,
                    width: cfg.size,
                    height: cfg.size,
                    opacity: cfg.opacity,
                    transform: [{ translateX: tx }],
                  },
                ]}
                resizeMode="contain"
              />
            );
          })}

          {/* Mode-Specific Vessel Anchors */}
          {isEndocrine ? (
            /* WEEK 11: Glands (Left) -> Target Body (Right) */
            <>
              <View
                style={[
                  styles.anchorBadge,
                  styles.anchorLeft,
                  {
                    borderColor:
                      lastMatchedOptionId === 'glands' ? '#F5D0FE' : '#C084FC',
                  },
                ]}
              >
                <Image
                  source={ANATOMY_V2_SPRITES.endo_glands}
                  style={[
                    styles.anchorSprite,
                    isMobile && styles.anchorSpriteMobile,
                  ]}
                  resizeMode="contain"
                />
                <Text style={styles.anchorLabelViolet}>Glands</Text>
              </View>

              <View
                style={[
                  styles.anchorBadge,
                  styles.anchorRight,
                  {
                    borderColor:
                      lastMatchedOptionId === 'body' ? '#BAE6FD' : '#38BDF8',
                  },
                ]}
              >
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.arrivalHalo,
                    { opacity: arrivalGlowOpacity },
                  ]}
                />
                <Image
                  source={ANATOMY_V2_SPRITES.endo_body}
                  style={[
                    styles.anchorSprite,
                    isMobile && styles.anchorSpriteMobile,
                  ]}
                  resizeMode="contain"
                />
                <Text style={styles.anchorLabelBlue}>Target Body</Text>
              </View>
            </>
          ) : (
            /* WEEK 12: Subtly Bobbing Incoming Dispatch Target on Left */
            <Animated.View
              style={[
                styles.dispatchTargetCard,
                {
                  borderColor: targetVisual.color,
                  shadowColor: targetVisual.color,
                  transform: [{ translateY: bobTranslateY }],
                },
              ]}
            >
              <View
                style={[
                  styles.targetTagPill,
                  { backgroundColor: targetVisual.color },
                ]}
              >
                <Text style={styles.targetTagText}>{targetVisual.tag}</Text>
              </View>
              <Image
                source={targetVisual.sprite}
                style={[
                  styles.dispatchTargetSprite,
                  isMobile && styles.dispatchTargetSpriteMobile,
                ]}
                resizeMode="contain"
              />
            </Animated.View>
          )}

          {/* Animated Launching Pod / Hormone Envelope Projectile with Speed Trail */}
          {activeLaunchId ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.projectileRow,
                {
                  top: vesselHeight / 2 - 36,
                  opacity: launchOpacity,
                  transform: [
                    { translateX: launchTranslateX },
                    { scale: launchScale },
                  ],
                },
              ]}
            >
              {/* Glowing cyan/gold/violet speed trail behind the pod */}
              <Animated.View
                style={[
                  styles.speedTrailOuter,
                  {
                    width: trailWidth,
                    backgroundColor: launchAccentColor,
                    shadowColor: launchAccentColor,
                  },
                ]}
              />
              <View style={styles.speedTrailCore} />
              <View
                style={[
                  styles.projectileHalo,
                  {
                    borderColor: launchAccentColor,
                    shadowColor: launchAccentColor,
                  },
                ]}
              >
                <Image
                  source={getLaunchedSprite()}
                  style={styles.projectileSprite}
                  resizeMode="contain"
                />
              </View>
            </Animated.View>
          ) : null}
        </View>
      </View>

      {/* Bottom 4 Launch Pod Cards */}
      <View style={styles.launchDock}>
        {options.map((opt) => {
          const isMatched = lastMatchedOptionId === opt.id;
          const isWrong = wrongOptionId === opt.id;

          return (
            <Animated.View
              key={opt.id}
              style={[
                { width: isMobile ? '48%' : '23.5%' },
                isWrong ? { transform: [{ translateX: wrongShake }] } : null,
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => onPickOption(opt.id)}
                style={[
                  styles.launchCard,
                  {
                    borderColor: isWrong
                      ? '#EF4444'
                      : isMatched
                        ? '#FFFFFF'
                        : opt.color,
                    backgroundColor: isWrong
                      ? 'rgba(239, 68, 68, 0.22)'
                      : isMatched
                        ? 'rgba(52, 211, 153, 0.2)'
                        : '#101A34',
                    shadowColor: isWrong ? '#EF4444' : opt.color,
                    shadowOpacity: isMatched ? 0.72 : 0.4,
                    shadowRadius: isMatched ? 14 : 8,
                  },
                ]}
              >
                <View
                  style={[
                    styles.launchSpriteRing,
                    {
                      borderColor: isWrong
                        ? 'rgba(239, 68, 68, 0.5)'
                        : 'rgba(255, 255, 255, 0.1)',
                    },
                  ]}
                >
                  <Image
                    source={getAnatomySprite(opt.spriteKey as AnatomySpriteKey)}
                    style={styles.launchSprite}
                    resizeMode="contain"
                  />
                </View>
                <Text
                  style={[
                    styles.launchLabel,
                    isMatched && { color: '#A7F3D0' },
                    isWrong && { color: '#FCA5A5' },
                  ]}
                  numberOfLines={2}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: SPACING.md,
  },
  labFrame: {
    backgroundColor: '#081024',
    borderRadius: RADII.lg,
    borderWidth: 2,
    padding: SPACING.md,
    overflow: 'hidden',
    gap: SPACING.md,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.36,
    shadowRadius: 16,
    elevation: 6,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.07)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.07)',
  },
  radarBanner: {
    backgroundColor: 'rgba(13, 24, 51, 0.94)',
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: 5,
  },
  radarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  radarPulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  radarDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  radarPrefix: {
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 1,
  },
  shortLabelPill: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  shortLabelText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  radarPrompt: {
    color: COLORS.textPrimary,
    fontSize: 15.5,
    fontWeight: '700',
    lineHeight: 22,
  },
  radarPromptMobile: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  vesselTube: {
    width: '100%',
    borderRadius: RADII.md,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: '#B91C1C',
    backgroundColor: '#581523',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  vesselCenterBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '22%',
    bottom: '22%',
    backgroundColor: '#6F1D2B',
    opacity: 0.85,
  },
  vesselUpperSheen: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 4,
    height: 16,
    backgroundColor: 'rgba(251, 113, 133, 0.16)',
  },
  endothelialRowTop: {
    position: 'absolute',
    top: -6,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },
  endothelialRowBottom: {
    position: 'absolute',
    bottom: -6,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },
  endothelialBump: {
    width: 34,
    height: 11,
    borderRadius: 6,
    backgroundColor: 'rgba(220, 38, 38, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(252, 165, 165, 0.25)',
  },
  goldGlowDot: {
    position: 'absolute',
    left: 0,
    backgroundColor: '#FDE68A',
    opacity: 0.55,
    shadowColor: '#FBBF24',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    zIndex: 1,
  },
  ambientHormone: {
    position: 'absolute',
    left: 0,
    width: 26,
    height: 26,
    opacity: 0.42,
    zIndex: 2,
  },
  streamRbc: {
    position: 'absolute',
    left: 0,
    zIndex: 3,
  },
  anchorBadge: {
    position: 'absolute',
    top: '50%',
    marginTop: -46,
    width: 86,
    height: 92,
    borderRadius: RADII.md,
    borderWidth: 2,
    backgroundColor: 'rgba(9, 17, 38, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 3,
    zIndex: 6,
    shadowColor: '#C084FC',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  anchorLeft: {
    left: 10,
  },
  anchorRight: {
    right: 10,
    shadowColor: '#38BDF8',
  },
  anchorSprite: {
    width: 52,
    height: 52,
  },
  anchorSpriteMobile: {
    width: 44,
    height: 44,
  },
  anchorLabelViolet: {
    color: '#E9D5FF',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  anchorLabelBlue: {
    color: '#BAE6FD',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  arrivalHalo: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(56, 189, 248, 0.35)',
  },
  dispatchTargetCard: {
    position: 'absolute',
    left: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(9, 17, 38, 0.9)',
    borderRadius: RADII.md,
    borderWidth: 2,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 4,
    zIndex: 6,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 12,
    elevation: 5,
  },
  targetTagPill: {
    borderRadius: RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 1.5,
  },
  targetTagText: {
    color: '#081024',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  dispatchTargetSprite: {
    width: 54,
    height: 54,
  },
  dispatchTargetSpriteMobile: {
    width: 44,
    height: 44,
  },
  projectileRow: {
    position: 'absolute',
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 9,
  },
  speedTrailOuter: {
    height: 16,
    borderRadius: 8,
    opacity: 0.62,
    marginRight: -16,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
  },
  speedTrailCore: {
    width: 26,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    opacity: 0.85,
    marginRight: -10,
  },
  projectileHalo: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2.5,
    backgroundColor: 'rgba(8, 16, 36, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 14,
    elevation: 6,
  },
  projectileSprite: {
    width: 54,
    height: 54,
  },
  launchDock: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: SPACING.sm,
    width: '100%',
  },
  launchCard: {
    borderRadius: RADII.md,
    borderWidth: 2.5,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 112,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
  launchSpriteRing: {
    width: 64,
    height: 64,
    borderRadius: RADII.md,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  launchSprite: {
    width: 54,
    height: 54,
  },
  launchLabel: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
});
