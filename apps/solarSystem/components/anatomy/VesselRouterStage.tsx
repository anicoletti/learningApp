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

export interface VesselRouterStageProps {
  game: AnatomyArcadeGame;
  options: ArcadeOption[];
  scenarios: ArcadeScenario[];
  scenarioIdx: number;
  shield: number;
  lastMatchedOptionId: string | null;
  wrongOptionId: string | null;
  onPickOption: (optionId: string) => void;
}

const LOOP_ORB_OFFSETS = [0, 0.33, 0.66];
const VIRUS_OFFSETS = [0, 0.5];

function startStaggeredLinearLoop(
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
    const infiniteLoop = Animated.loop(
      Animated.timing(animValue, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );
    activeAnim = infiniteLoop;
    infiniteLoop.start();
  });

  return () => {
    cancelled = true;
    activeAnim?.stop();
  };
}

export default function VesselRouterStage({
  game,
  options,
  scenarios,
  scenarioIdx,
  shield,
  lastMatchedOptionId,
  wrongOptionId,
  onPickOption,
}: VesselRouterStageProps) {
  const { width: windowWidth } = useWindowDimensions();
  const isMobile = windowWidth < 600;
  const isCompact = windowWidth < 480;
  const isLymph = game.week === 9;

  const playfieldHeight = isMobile ? 250 : 285;
  const [playfieldWidth, setPlayfieldWidth] = useState<number>(
    Math.min(Math.max(windowWidth - 48, 290), 680)
  );

  const safeIdx = Math.min(scenarioIdx, Math.max(0, scenarios.length - 1));
  const current = scenarios[safeIdx];

  // Heartbeat double-pulse animation (Week 8)
  const heartScale = useRef(new Animated.Value(1)).current;
  const heartGlowOpacity = useRef(new Animated.Value(0.35)).current;

  // Circulatory orbs: 3 red arterial orbs + 3 blue venous orbs (Week 8)
  const redOrbAnims = useRef(LOOP_ORB_OFFSETS.map(() => new Animated.Value(0))).current;
  const blueOrbAnims = useRef(LOOP_ORB_OFFSETS.map(() => new Animated.Value(0))).current;

  // Lymphatic invading viruses drifting along circuit (Week 9)
  const virusAnims = useRef(VIRUS_OFFSETS.map(() => new Animated.Value(0))).current;

  // Match celebration halo & defense wave
  const matchPulse = useRef(new Animated.Value(0)).current;
  const shieldWave = useRef(new Animated.Value(0)).current;

  // Wrong-tap shake feedback
  const wrongShake = useRef(new Animated.Value(0)).current;

  // Ambient heartbeat loop for Week 8
  useEffect(() => {
    if (isLymph) {
      heartScale.setValue(1);
      heartGlowOpacity.setValue(0.35);
      return;
    }

    const beatLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(heartScale, {
            toValue: 1.1,
            duration: 140,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(heartGlowOpacity, {
            toValue: 0.85,
            duration: 140,
            useNativeDriver: false,
          }),
        ]),
        Animated.parallel([
          Animated.timing(heartScale, {
            toValue: 1.0,
            duration: 130,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(heartGlowOpacity, {
            toValue: 0.4,
            duration: 130,
            useNativeDriver: false,
          }),
        ]),
        Animated.parallel([
          Animated.timing(heartScale, {
            toValue: 1.06,
            duration: 120,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(heartGlowOpacity, {
            toValue: 0.72,
            duration: 120,
            useNativeDriver: false,
          }),
        ]),
        Animated.parallel([
          Animated.timing(heartScale, {
            toValue: 1.0,
            duration: 180,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(heartGlowOpacity, {
            toValue: 0.35,
            duration: 180,
            useNativeDriver: false,
          }),
        ]),
        Animated.delay(420),
      ])
    );

    beatLoop.start();
    return () => {
      beatLoop.stop();
    };
  }, [isLymph, heartScale, heartGlowOpacity]);

  // Ambient flow particles for Week 8 or virus drift for Week 9
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    if (!isLymph) {
      redOrbAnims.forEach((val, idx) => {
        cleanups.push(startStaggeredLinearLoop(val, LOOP_ORB_OFFSETS[idx], 3200));
      });
      blueOrbAnims.forEach((val, idx) => {
        cleanups.push(startStaggeredLinearLoop(val, LOOP_ORB_OFFSETS[idx], 3200));
      });
    } else {
      virusAnims.forEach((val, idx) => {
        cleanups.push(startStaggeredLinearLoop(val, VIRUS_OFFSETS[idx], 6200));
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [isLymph, redOrbAnims, blueOrbAnims, virusAnims]);

  // Trigger match highlight halo / emerald defense shield wave
  useEffect(() => {
    if (!lastMatchedOptionId) return;

    matchPulse.setValue(1);
    const haloAnim = Animated.sequence([
      Animated.timing(matchPulse, {
        toValue: 1,
        duration: 240,
        useNativeDriver: false,
      }),
      Animated.timing(matchPulse, {
        toValue: 0,
        duration: 620,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }),
    ]);
    haloAnim.start();

    let waveAnim: Animated.CompositeAnimation | null = null;
    if (isLymph) {
      shieldWave.setValue(0);
      waveAnim = Animated.timing(shieldWave, {
        toValue: 1,
        duration: 760,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      });
      waveAnim.start();
    }

    return () => {
      haloAnim.stop();
      waveAnim?.stop();
    };
  }, [lastMatchedOptionId, scenarioIdx, isLymph, matchPulse, shieldWave]);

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

  const handlePlayfieldLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 120 && Math.abs(w - playfieldWidth) > 2) {
      setPlayfieldWidth(w);
    }
  };

  // Loop geometry inside the playfield
  const padX = isMobile ? 36 : 74;
  const padTop = isLymph ? (isMobile ? 36 : 42) : (isMobile ? 42 : 48);
  const padBottom = isLymph ? (isMobile ? 36 : 42) : (isMobile ? 36 : 40);

  const trackLeft = padX;
  const trackRight = Math.max(padX + 140, playfieldWidth - padX);
  const trackTop = padTop;
  const trackBottom = playfieldHeight - padBottom;
  const trackWidth = trackRight - trackLeft;
  const trackHeight = trackBottom - trackTop;
  const trackCenterX = trackLeft + trackWidth / 2;
  const trackCenterY = trackTop + trackHeight / 2;

  // Border centerline coordinates (borderWidth is 12 -> center offset is 6)
  const borderHalf = 6;
  const x0 = trackLeft + borderHalf;
  const x1 = trackRight - borderHalf;
  const y0 = trackTop + borderHalf;
  const y1 = trackBottom - borderHalf;
  const cornerCut = Math.min(26, trackHeight * 0.2);

  const accentBorder = isLymph ? 'rgba(52, 211, 153, 0.52)' : 'rgba(244, 63, 94, 0.52)';
  const bannerBorder = isLymph ? '#34D399' : '#F43F5E';
  const shieldColor = shield >= 70 ? '#34D399' : shield >= 40 ? '#FBBF24' : '#F87171';

  const isZoneMatched = (zoneId: string) => lastMatchedOptionId === zoneId;

  const waveScale = shieldWave.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 2.05],
  });
  const waveOpacity = shieldWave.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0, 0.85, 0],
  });

  // Pod layout sizing: 6 options -> 6-in-row on desktop, 3x2 on mobile; 4 options -> 4-in-row on desktop, 2x2 on mobile
  const getPodWidthPercent = (): `${number}%` => {
    if (options.length >= 6) {
      if (windowWidth >= 740) return '15.5%';
      return '31.5%';
    }
    if (windowWidth >= 560) return '23.5%';
    return '48%';
  };
  const podWidth = getPodWidthPercent();

  const heartSize = isCompact ? 76 : 86;
  const lymphStationSpriteSize = isCompact ? 42 : 50;

  return (
    <View style={styles.wrapper}>
      {/* Stage Chamber */}
      <View
        style={[
          styles.chamber,
          {
            borderColor: accentBorder,
            shadowColor: isLymph ? '#34D399' : '#F43F5E',
          },
        ]}
      >
        {/* Subtle blueprint grid lines */}
        <View style={styles.gridOverlay} pointerEvents="none">
          {[0.18, 0.36, 0.54, 0.72, 0.9].map((ratio) => (
            <View
              key={`h-${ratio}`}
              style={[styles.gridLineH, { top: `${Math.round(ratio * 100)}%` }]}
            />
          ))}
          {[0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((ratio) => (
            <View
              key={`v-${ratio}`}
              style={[styles.gridLineV, { left: `${Math.round(ratio * 100)}%` }]}
            />
          ))}
        </View>

        {/* Top Mission Alert Pill */}
        <View style={[styles.missionBanner, { borderColor: bannerBorder }]}>
          <View style={styles.missionTopRow}>
            <View
              style={[
                styles.missionTagPill,
                {
                  backgroundColor: isLymph
                    ? 'rgba(52, 211, 153, 0.18)'
                    : 'rgba(244, 63, 94, 0.2)',
                  borderColor: bannerBorder,
                },
              ]}
            >
              <Text style={[styles.missionTagText, { color: isLymph ? '#6EE7B7' : '#FDA4AF' }]}>
                {current ? current.shortLabel.toUpperCase() : 'ACTIVE'}
              </Text>
            </View>

            <View style={styles.shieldPill}>
              <Text style={[styles.shieldLabel, { color: shieldColor }]}>
                SHIELD {shield}%
              </Text>
              <View style={styles.shieldTrack}>
                <View
                  style={[
                    styles.shieldFill,
                    {
                      width: `${Math.max(0, Math.min(100, shield))}%`,
                      backgroundColor: shieldColor,
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          <Text style={[styles.missionPrompt, isMobile && styles.missionPromptMobile]}>
            <Text style={{ color: isLymph ? '#34D399' : '#FB7185', fontWeight: '900' }}>
              MISSION:{' '}
            </Text>
            {current ? current.prompt : game.instructions}
          </Text>
        </View>

        {/* Interactive 2D Circulatory / Lymphatic Loop Playfield */}
        <View
          style={[styles.playfield, { height: playfieldHeight }]}
          onLayout={handlePlayfieldLayout}
        >
          {!isLymph ? (
            /* ================= WEEK 8: BLOOD FLOW ROUTER ================= */
            <>
              {/* Dual-tone luminous vessel loop */}
              <View
                style={[
                  styles.loopFrame,
                  {
                    left: trackLeft,
                    top: trackTop,
                    width: trackWidth,
                    height: trackHeight,
                  },
                ]}
              >
                {/* Left Half: Veins (Sky Blue) */}
                <View style={styles.halfClipLeft}>
                  <View
                    style={[
                      styles.loopTrackLeft,
                      isZoneMatched('veins') && styles.loopTrackLeftActive,
                    ]}
                  />
                  <View style={styles.loopInnerGlowLeft} />
                </View>

                {/* Right Half: Arteries (Crimson Red) */}
                <View style={styles.halfClipRight}>
                  <View
                    style={[
                      styles.loopTrackRight,
                      isZoneMatched('arteries') && styles.loopTrackRightActive,
                    ]}
                  />
                  <View style={styles.loopInnerGlowRight} />
                </View>

                {/* Cells or Platelets surge glow overlay inside vessel */}
                {(isZoneMatched('cells') || isZoneMatched('platelets')) && (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.vesselSurgeHalo,
                      {
                        opacity: matchPulse,
                        borderColor: isZoneMatched('platelets') ? '#FBBF24' : '#EF4444',
                      },
                    ]}
                  />
                )}
              </View>

              {/* Left Side Veins Lane Indicator */}
              <Animated.View
                style={[
                  styles.laneBadge,
                  styles.veinsBadge,
                  {
                    left: Math.max(4, trackLeft - (isMobile ? 28 : 54)),
                    top: trackCenterY - 26,
                    borderColor: isZoneMatched('veins') ? '#7DD3FC' : 'rgba(56, 189, 248, 0.55)',
                    transform: [
                      {
                        scale: isZoneMatched('veins')
                          ? matchPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.12],
                            })
                          : 1,
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.veinsArrow}>↑</Text>
                <Text style={styles.veinsLabel}>VEINS</Text>
                <Text style={styles.laneSubtext}>Return</Text>
              </Animated.View>

              {/* Right Side Arteries Lane Indicator */}
              <Animated.View
                style={[
                  styles.laneBadge,
                  styles.arteriesBadge,
                  {
                    left: Math.min(
                      playfieldWidth - (isMobile ? 64 : 84),
                      trackRight - (isMobile ? 30 : 22)
                    ),
                    top: trackCenterY - 26,
                    borderColor: isZoneMatched('arteries')
                      ? '#FDA4AF'
                      : 'rgba(244, 63, 94, 0.55)',
                    transform: [
                      {
                        scale: isZoneMatched('arteries')
                          ? matchPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.12],
                            })
                          : 1,
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.arteriesArrow}>↓</Text>
                <Text style={styles.arteriesLabel}>ARTERIES</Text>
                <Text style={styles.laneSubtext}>O2 Away</Text>
              </Animated.View>

              {/* Animated Red Arterial Orbs (Clockwise: Heart -> Right -> Down -> Capillaries) */}
              {redOrbAnims.map((anim, i) => {
                const orbSize = 13;
                const tx = anim.interpolate({
                  inputRange: [0, 0.22, 0.3, 0.7, 0.78, 1],
                  outputRange: [
                    trackCenterX + 10,
                    x1 - cornerCut,
                    x1,
                    x1,
                    x1 - cornerCut,
                    trackCenterX + 10,
                  ],
                });
                const ty = anim.interpolate({
                  inputRange: [0, 0.22, 0.3, 0.7, 0.78, 1],
                  outputRange: [
                    y0,
                    y0,
                    y0 + cornerCut,
                    y1 - cornerCut,
                    y1,
                    y1,
                  ],
                });
                const op = anim.interpolate({
                  inputRange: [0, 0.08, 0.92, 1],
                  outputRange: [0, 1, 1, 0],
                });
                return (
                  <Animated.View
                    key={`red-orb-${i}`}
                    pointerEvents="none"
                    style={[
                      styles.flowOrb,
                      styles.redOrb,
                      {
                        width: orbSize,
                        height: orbSize,
                        borderRadius: orbSize / 2,
                        opacity: op,
                        transform: [
                          { translateX: Animated.subtract(tx, orbSize / 2) },
                          { translateY: Animated.subtract(ty, orbSize / 2) },
                        ],
                      },
                    ]}
                  >
                    <View style={styles.orbInnerCoreRed} />
                  </Animated.View>
                );
              })}

              {/* Animated Blue Venous Orbs (Clockwise: Capillaries -> Left -> Up -> Heart) */}
              {blueOrbAnims.map((anim, i) => {
                const orbSize = 13;
                const tx = anim.interpolate({
                  inputRange: [0, 0.22, 0.3, 0.7, 0.78, 1],
                  outputRange: [
                    trackCenterX - 10,
                    x0 + cornerCut,
                    x0,
                    x0,
                    x0 + cornerCut,
                    trackCenterX - 10,
                  ],
                });
                const ty = anim.interpolate({
                  inputRange: [0, 0.22, 0.3, 0.7, 0.78, 1],
                  outputRange: [
                    y1,
                    y1,
                    y1 - cornerCut,
                    y0 + cornerCut,
                    y0,
                    y0,
                  ],
                });
                const op = anim.interpolate({
                  inputRange: [0, 0.08, 0.92, 1],
                  outputRange: [0, 1, 1, 0],
                });
                return (
                  <Animated.View
                    key={`blue-orb-${i}`}
                    pointerEvents="none"
                    style={[
                      styles.flowOrb,
                      styles.blueOrb,
                      {
                        width: orbSize,
                        height: orbSize,
                        borderRadius: orbSize / 2,
                        opacity: op,
                        transform: [
                          { translateX: Animated.subtract(tx, orbSize / 2) },
                          { translateY: Animated.subtract(ty, orbSize / 2) },
                        ],
                      },
                    ]}
                  >
                    <View style={styles.orbInnerCoreBlue} />
                  </Animated.View>
                );
              })}

              {/* Center Surge Emblem for Blood Cells or Platelets Match */}
              {(isZoneMatched('cells') || isZoneMatched('platelets')) && (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.centerSurgeBadge,
                    {
                      left: trackCenterX - 58,
                      top: trackCenterY - 26,
                      borderColor: isZoneMatched('platelets') ? '#FBBF24' : '#EF4444',
                      opacity: matchPulse,
                      transform: [
                        {
                          scale: matchPulse.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.85, 1.08],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <Image
                    source={
                      isZoneMatched('platelets')
                        ? ANATOMY_V2_SPRITES.circ_platelets
                        : ANATOMY_V2_SPRITES.circ_blood_cells
                    }
                    style={styles.centerSurgeSprite}
                    resizeMode="contain"
                  />
                  <Text
                    style={[
                      styles.centerSurgeText,
                      { color: isZoneMatched('platelets') ? '#FDE68A' : '#FCA5A5' },
                    ]}
                  >
                    {isZoneMatched('platelets') ? 'SEALED!' : 'O2 SURGE!'}
                  </Text>
                </Animated.View>
              )}

              {/* Top-Center Pulsing Heart */}
              <View
                style={[
                  styles.heartAnchor,
                  {
                    left: trackCenterX - heartSize / 2,
                    top: Math.max(2, y0 - heartSize / 2 + 4),
                    width: heartSize,
                    height: heartSize,
                  },
                ]}
              >
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.heartGlowRing,
                    {
                      opacity: isZoneMatched('heart')
                        ? Animated.add(heartGlowOpacity, matchPulse)
                        : heartGlowOpacity,
                      borderColor: isZoneMatched('heart') ? '#FDE68A' : '#F43F5E',
                      transform: [{ scale: heartScale }],
                    },
                  ]}
                />
                <Animated.Image
                  source={ANATOMY_V2_SPRITES.circ_heart}
                  style={{
                    width: heartSize,
                    height: heartSize,
                    transform: [{ scale: heartScale }],
                  }}
                  resizeMode="contain"
                />
                <View style={styles.stationMicroTag}>
                  <Text style={styles.stationMicroTagText}>HEART</Text>
                </View>
              </View>

              {/* Bottom Purple-Violet Capillaries Bridge */}
              <Animated.View
                style={[
                  styles.capillaryBridge,
                  {
                    left: trackCenterX - (isMobile ? 64 : 76),
                    top: y1 - 28,
                    width: isMobile ? 128 : 152,
                    borderColor: isZoneMatched('capillaries') ? '#DDD6FE' : '#A78BFA',
                    transform: [
                      {
                        scale: isZoneMatched('capillaries')
                          ? matchPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.1],
                            })
                          : 1,
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={ANATOMY_V2_SPRITES.circ_capillaries}
                  style={styles.capillarySprite}
                  resizeMode="contain"
                />
                <View style={styles.capillaryTextCol}>
                  <Text style={styles.capillaryTitle}>CAPILLARIES</Text>
                  <Text style={styles.capillarySub}>O2 Exchange</Text>
                </View>
              </Animated.View>
            </>
          ) : (
            /* ================= WEEK 9: GERM CHECKPOINT ================= */
            <>
              {/* Luminous Emerald Lymphatic Vessel Loop */}
              <View
                style={[
                  styles.lymphLoopTrack,
                  {
                    left: trackLeft,
                    top: trackTop,
                    width: trackWidth,
                    height: trackHeight,
                    borderColor: isZoneMatched('vessels') ? '#6EE7B7' : '#10B981',
                  },
                ]}
              >
                <View style={styles.lymphInnerGlow} />
              </View>

              {/* Emerald Defense Shield Wave on Match */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.defenseShieldWave,
                  {
                    left: trackCenterX - 56,
                    top: trackCenterY - 56,
                    opacity: waveOpacity,
                    transform: [{ scale: waveScale }],
                  },
                ]}
              />

              {/* Subtle center telemetry badge */}
              <View
                pointerEvents="none"
                style={[
                  styles.lymphCenterHud,
                  {
                    left: trackCenterX - 66,
                    top: trackCenterY - 18,
                  },
                ]}
              >
                <Text style={styles.lymphCenterTitle}>LYMPH CIRCUIT</Text>
                <Text style={styles.lymphCenterSub}>Checkpoint Grid</Text>
              </View>

              {/* Invading Green Virus Sprites Drifting Along Emerald Highway */}
              {virusAnims.map((anim, idx) => {
                const virusSize = 36;
                const tx = anim.interpolate({
                  inputRange: [0, 0.21, 0.25, 0.46, 0.5, 0.71, 0.75, 0.96, 1],
                  outputRange: [
                    x0 + cornerCut,
                    x1 - cornerCut,
                    x1,
                    x1,
                    x1 - cornerCut,
                    x0 + cornerCut,
                    x0,
                    x0,
                    x0 + cornerCut,
                  ],
                });
                const ty = anim.interpolate({
                  inputRange: [0, 0.21, 0.25, 0.46, 0.5, 0.71, 0.75, 0.96, 1],
                  outputRange: [
                    y0,
                    y0,
                    y0 + cornerCut,
                    y1 - cornerCut,
                    y1,
                    y1,
                    y1 - cornerCut,
                    y0 + cornerCut,
                    y0,
                  ],
                });
                return (
                  <Animated.View
                    key={`virus-${idx}`}
                    pointerEvents="none"
                    style={[
                      styles.virusWrapper,
                      {
                        width: virusSize,
                        height: virusSize,
                        transform: [
                          { translateX: Animated.subtract(tx, virusSize / 2) },
                          { translateY: Animated.subtract(ty, virusSize / 2) },
                        ],
                      },
                    ]}
                  >
                    <Image
                      source={ANATOMY_V2_SPRITES.sprite_virus}
                      style={{ width: virusSize, height: virusSize }}
                      resizeMode="contain"
                    />
                  </Animated.View>
                );
              })}

              {/* 4 Illustrated Lymph Stations Anchored Around Circuit */}
              {/* Top-Center: Lymph Nodes */}
              <Animated.View
                style={[
                  styles.lymphStationCard,
                  {
                    left: trackCenterX - 52,
                    top: Math.max(2, y0 - 34),
                    borderColor: isZoneMatched('nodes') ? '#6EE7B7' : '#10B981',
                    transform: [
                      {
                        scale: isZoneMatched('nodes')
                          ? matchPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.14],
                            })
                          : 1,
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={ANATOMY_V2_SPRITES.lymph_nodes}
                  style={{ width: lymphStationSpriteSize, height: lymphStationSpriteSize }}
                  resizeMode="contain"
                />
                <Text style={styles.lymphStationLabel}>Lymph Nodes</Text>
              </Animated.View>

              {/* Left: Thymus */}
              <Animated.View
                style={[
                  styles.lymphStationCard,
                  {
                    left: Math.max(4, x0 - (isMobile ? 34 : 50)),
                    top: trackCenterY - 38,
                    borderColor: isZoneMatched('thymus') ? '#7DD3FC' : '#38BDF8',
                    transform: [
                      {
                        scale: isZoneMatched('thymus')
                          ? matchPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.14],
                            })
                          : 1,
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={ANATOMY_V2_SPRITES.lymph_thymus}
                  style={{ width: lymphStationSpriteSize, height: lymphStationSpriteSize }}
                  resizeMode="contain"
                />
                <Text style={styles.lymphStationLabel}>Thymus</Text>
              </Animated.View>

              {/* Right: Spleen */}
              <Animated.View
                style={[
                  styles.lymphStationCard,
                  {
                    left: Math.min(
                      playfieldWidth - (isMobile ? 84 : 104),
                      x1 - (isMobile ? 48 : 50)
                    ),
                    top: trackCenterY - 38,
                    borderColor: isZoneMatched('spleen') ? '#DDD6FE' : '#A78BFA',
                    transform: [
                      {
                        scale: isZoneMatched('spleen')
                          ? matchPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.14],
                            })
                          : 1,
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={ANATOMY_V2_SPRITES.lymph_spleen}
                  style={{ width: lymphStationSpriteSize, height: lymphStationSpriteSize }}
                  resizeMode="contain"
                />
                <Text style={styles.lymphStationLabel}>Spleen</Text>
              </Animated.View>

              {/* Bottom: Lymph Vessels */}
              <Animated.View
                style={[
                  styles.lymphStationCard,
                  {
                    left: trackCenterX - 54,
                    top: Math.min(playfieldHeight - 72, y1 - 32),
                    borderColor: isZoneMatched('vessels') ? '#A7F3D0' : '#34D399',
                    transform: [
                      {
                        scale: isZoneMatched('vessels')
                          ? matchPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 1.14],
                            })
                          : 1,
                      },
                    ],
                  },
                ]}
              >
                <Image
                  source={ANATOMY_V2_SPRITES.lymph_vessels}
                  style={{ width: lymphStationSpriteSize, height: lymphStationSpriteSize }}
                  resizeMode="contain"
                />
                <Text style={styles.lymphStationLabel}>Lymph Vessels</Text>
              </Animated.View>
            </>
          )}
        </View>
      </View>

      {/* Bottom Action Pods Dock */}
      <View style={styles.podsDock}>
        {options.map((opt) => {
          const isMatched = lastMatchedOptionId === opt.id;
          const isWrong = wrongOptionId === opt.id;

          return (
            <Animated.View
              key={opt.id}
              style={[
                { width: podWidth },
                isWrong ? { transform: [{ translateX: wrongShake }] } : null,
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => onPickOption(opt.id)}
                style={[
                  styles.podButton,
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
                    shadowOpacity: isMatched ? 0.65 : 0.35,
                    shadowRadius: isMatched ? 12 : 6,
                  },
                ]}
              >
                <View
                  style={[
                    styles.podSpriteBackdrop,
                    {
                      backgroundColor: isWrong
                        ? 'rgba(239, 68, 68, 0.2)'
                        : 'rgba(255, 255, 255, 0.05)',
                    },
                  ]}
                >
                  <Image
                    source={getAnatomySprite(opt.spriteKey as AnatomySpriteKey)}
                    style={styles.podSprite}
                    resizeMode="contain"
                  />
                </View>
                <Text
                  style={[
                    styles.podLabel,
                    isCompact && styles.podLabelCompact,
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
  chamber: {
    backgroundColor: '#081024',
    borderRadius: RADII.lg,
    borderWidth: 2,
    padding: SPACING.md,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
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
  missionBanner: {
    backgroundColor: 'rgba(12, 22, 48, 0.94)',
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    marginBottom: SPACING.sm,
    gap: 6,
  },
  missionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  missionTagPill: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  missionTagText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  shieldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  shieldTrack: {
    width: 58,
    height: 6,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  shieldFill: {
    height: '100%',
    borderRadius: RADII.pill,
  },
  missionPrompt: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  missionPromptMobile: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  playfield: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    position: 'relative',
  },
  loopFrame: {
    position: 'absolute',
  },
  halfClipLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '50%',
    overflow: 'hidden',
  },
  halfClipRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '50%',
    overflow: 'hidden',
  },
  loopTrackLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '200%',
    borderRadius: 46,
    borderWidth: 12,
    borderColor: '#0284C7',
    backgroundColor: 'rgba(14, 165, 233, 0.05)',
  },
  loopTrackLeftActive: {
    borderColor: '#38BDF8',
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
  },
  loopInnerGlowLeft: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    width: '196%',
    borderRadius: 42,
    borderWidth: 2,
    borderColor: 'rgba(125, 211, 252, 0.65)',
  },
  loopTrackRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '200%',
    borderRadius: 46,
    borderWidth: 12,
    borderColor: '#E11D48',
    backgroundColor: 'rgba(244, 63, 94, 0.06)',
  },
  loopTrackRightActive: {
    borderColor: '#FB7185',
    backgroundColor: 'rgba(251, 113, 133, 0.16)',
  },
  loopInnerGlowRight: {
    position: 'absolute',
    right: 4,
    top: 4,
    bottom: 4,
    width: '196%',
    borderRadius: 42,
    borderWidth: 2,
    borderColor: 'rgba(253, 164, 175, 0.7)',
  },
  vesselSurgeHalo: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 46,
    borderWidth: 4,
  },
  laneBadge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADII.sm + 2,
    borderWidth: 1.5,
    backgroundColor: 'rgba(8, 16, 36, 0.92)',
    minWidth: 64,
    zIndex: 5,
  },
  veinsBadge: {
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
  },
  arteriesBadge: {
    shadowColor: '#F43F5E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
  },
  veinsArrow: {
    color: '#7DD3FC',
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 16,
  },
  arteriesArrow: {
    color: '#FDA4AF',
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 16,
  },
  veinsLabel: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  arteriesLabel: {
    color: '#FB7185',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  laneSubtext: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  flowOrb: {
    position: 'absolute',
    left: 0,
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  redOrb: {
    backgroundColor: '#F43F5E',
    shadowColor: '#FB7185',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 7,
    elevation: 4,
  },
  blueOrb: {
    backgroundColor: '#38BDF8',
    shadowColor: '#7DD3FC',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 7,
    elevation: 4,
  },
  orbInnerCoreRed: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FFE4E6',
  },
  orbInnerCoreBlue: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E0F2FE',
  },
  centerSurgeBadge: {
    position: 'absolute',
    width: 116,
    height: 52,
    borderRadius: RADII.pill,
    borderWidth: 2,
    backgroundColor: 'rgba(11, 20, 44, 0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    zIndex: 8,
  },
  centerSurgeSprite: {
    width: 30,
    height: 30,
  },
  centerSurgeText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  heartAnchor: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  heartGlowRing: {
    position: 'absolute',
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    backgroundColor: 'rgba(244, 63, 94, 0.16)',
  },
  stationMicroTag: {
    position: 'absolute',
    bottom: -10,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(251, 113, 133, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  stationMicroTagText: {
    color: '#FFE4E6',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.9,
  },
  capillaryBridge: {
    position: 'absolute',
    height: 56,
    borderRadius: RADII.pill,
    borderWidth: 2,
    backgroundColor: 'rgba(46, 16, 101, 0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 6,
    shadowColor: '#A78BFA',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 12,
    elevation: 5,
    zIndex: 6,
  },
  capillarySprite: {
    width: 40,
    height: 40,
  },
  capillaryTextCol: {
    alignItems: 'flex-start',
  },
  capillaryTitle: {
    color: '#DDD6FE',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  capillarySub: {
    color: '#C4B5FD',
    fontSize: 9,
    fontWeight: '700',
  },
  lymphLoopTrack: {
    position: 'absolute',
    borderRadius: 46,
    borderWidth: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
    shadowColor: '#34D399',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
  },
  lymphInnerGlow: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: 'rgba(110, 231, 183, 0.65)',
  },
  defenseShieldWave: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    borderColor: '#6EE7B7',
    backgroundColor: 'rgba(52, 211, 153, 0.22)',
    zIndex: 7,
  },
  lymphCenterHud: {
    position: 'absolute',
    width: 132,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  lymphCenterTitle: {
    color: 'rgba(110, 231, 183, 0.72)',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  lymphCenterSub: {
    color: 'rgba(148, 163, 184, 0.65)',
    fontSize: 9,
    fontWeight: '700',
  },
  virusWrapper: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 5,
  },
  lymphStationCard: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(9, 20, 42, 0.94)',
    borderRadius: RADII.md,
    borderWidth: 2,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 96,
    shadowColor: '#34D399',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 6,
  },
  lymphStationLabel: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
    marginTop: 1,
  },
  podsDock: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    width: '100%',
  },
  podButton: {
    borderRadius: RADII.md,
    borderWidth: 2,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 96,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  podSpriteBackdrop: {
    width: 54,
    height: 54,
    borderRadius: RADII.sm + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  podSprite: {
    width: 46,
    height: 46,
  },
  podLabel: {
    color: COLORS.textPrimary,
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  podLabelCompact: {
    fontSize: 11.5,
  },
});
