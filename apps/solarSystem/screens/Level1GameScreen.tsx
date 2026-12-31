import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  PanResponder,
  Image,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { planets } from '../data/planets';

const gameOrbits = [
  { id: 'mercury', radius: 70, desktopAngle: Math.PI / 4, mobileAngle: Math.PI / 3.0, order: 1 },
  { id: 'venus', radius: 110, desktopAngle: Math.PI * 1.2, mobileAngle: Math.PI / 1.5, order: 2 },
  { id: 'earth', radius: 150, desktopAngle: Math.PI * 1.7, mobileAngle: Math.PI / 2.6, order: 3 },
  { id: 'mars', radius: 190, desktopAngle: Math.PI * 1.5, mobileAngle: Math.PI / 1.6, order: 4 },
  { id: 'jupiter', radius: 250, desktopAngle: Math.PI * 0.1, mobileAngle: Math.PI / 2.4, order: 5 },
  { id: 'saturn', radius: 320, desktopAngle: Math.PI * 1.4, mobileAngle: Math.PI / 1.7, order: 6 },
  { id: 'uranus', radius: 390, desktopAngle: Math.PI * 0.8, mobileAngle: Math.PI / 2.2, order: 7 },
  { id: 'neptune', radius: 460, desktopAngle: Math.PI * 1.9, mobileAngle: Math.PI / 1.8, order: 8 },
];

const DraggablePlanet = ({ planet, onDrop, isPlaced, onSelect, isSelected }: any) => {
  const pan = useRef(new Animated.ValueXY()).current;
  const [isDragging, setIsDragging] = useState(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_e, gestureState) =>
        Math.abs(gestureState.dx) > 4 || Math.abs(gestureState.dy) > 4,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        pan.setOffset({ x: (pan.x as any)._value, y: (pan.y as any)._value });
        pan.setValue({ x: 0, y: 0 });
        setIsDragging(true);
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_e, gesture) => {
        pan.flattenOffset();
        setIsDragging(false);

        if (Math.abs(gesture.dx) < 8 && Math.abs(gesture.dy) < 8) {
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
          onSelect(planet.id);
          return;
        }

        const dropSuccess = onDrop(planet.id, gesture.moveX, gesture.moveY);
        if (!dropSuccess) {
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        }
      },
    })
  ).current;

  if (isPlaced) return null;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      // @ts-ignore
      style={[
        pan.getLayout(),
        styles.draggableItem,
        isSelected && styles.selectedItem,
        isDragging && styles.draggingItem,
        { touchAction: 'none' },
      ]}
    >
      <Image
        source={planet.imageSource}
        style={styles.draggableImage}
        resizeMode={planet.id === 'saturn' ? 'contain' : 'cover'}
      />
      <Text style={styles.trayPlanetLabel}>{planet.name}</Text>
    </Animated.View>
  );
};

export default function Level1GameScreen({ navigation }: any) {
  const { width, height } = useWindowDimensions();
  const recordLevelComplete = useProgressStore((s) => s.recordLevelComplete);

  const [placedPlanets, setPlacedPlanets] = useState<string[]>([]);
  const [shuffledPlanets, setShuffledPlanets] = useState<any[]>([]);
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'hint' } | null>(null);
  const [hideSuccessOverlay, setHideSuccessOverlay] = useState(false);

  const isMobile = width < 768;
  const sunX = width / 2;
  const sunY = isMobile ? 100 : (height - 140) / 2;
  const scale = isMobile ? Math.min(0.75, width / 540) : Math.min(width / 1060, (height - 220) / 1000);

  useEffect(() => {
    const p = planets.filter((item) => item.id !== 'sun' && item.id !== 'pluto');
    setShuffledPlanets([...p].sort(() => 0.5 - Math.random()));

    if (Platform.OS === 'web') {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
      return () => {
        document.body.style.overflow = 'auto';
        document.body.style.touchAction = 'auto';
      };
    }
  }, []);

  const placeSuccess = (planetId: string) => {
    const planet = planets.find((p) => p.id === planetId);
    setPlacedPlanets((prev) => {
      if (prev.includes(planetId)) return prev;
      const next = [...prev, planetId];
      if (next.length === gameOrbits.length) {
        recordLevelComplete('space-level-1', 3);
      }
      return next;
    });
    setFeedback({ text: `✓ Nice! ${planet?.name ?? 'Planet'} locked into orbit!`, tone: 'good' });
    setSelectedPlanetId(null);
  };

  const handleOrbitTap = (orbitId: string) => {
    if (!selectedPlanetId) return;
    const selectedPlanet = planets.find((p) => p.id === selectedPlanetId);
    const correctOrbit = gameOrbits.find((o) => o.id === selectedPlanetId);

    if (orbitId === selectedPlanetId) {
      placeSuccess(selectedPlanetId);
    } else {
      setFeedback({
        text: `Not quite! Try placing ${selectedPlanet?.name ?? 'that planet'} on Orbit #${correctOrbit?.order ?? '?'}.`,
        tone: 'hint',
      });
    }
  };

  const handleDrop = (planetId: string, dropX: number, dropY: number) => {
    const targetOrbit = gameOrbits.find((o) => o.id === planetId);
    if (!targetOrbit) return false;

    const adjustedY = dropY - 60;
    const distance = Math.sqrt(Math.pow(dropX - sunX, 2) + Math.pow(adjustedY - sunY, 2));

    let nearestOrbit = gameOrbits[0];
    let minDiff = Math.abs(distance - gameOrbits[0].radius * scale);

    for (const orbit of gameOrbits) {
      const diff = Math.abs(distance - orbit.radius * scale);
      if (diff < minDiff) {
        minDiff = diff;
        nearestOrbit = orbit;
      }
    }

    if (nearestOrbit.id === planetId && minDiff < 70) {
      placeSuccess(planetId);
      return true;
    }

    const selectedPlanet = planets.find((p) => p.id === planetId);
    setFeedback({
      text: `Close! ${selectedPlanet?.name ?? 'Planet'} belongs on Orbit #${targetOrbit.order}. You can also tap the planet, then tap ring #${targetOrbit.order}!`,
      tone: 'hint',
    });
    return false;
  };

  const isComplete = placedPlanets.length === gameOrbits.length;

  return (
    <View style={styles.container}>
      <View style={styles.hudBar}>
        <Text style={styles.hudSubtitle}>
          Drag a planet onto its ring, or tap a planet then tap its orbit number!
        </Text>
        <View style={styles.counterPill}>
          <Text style={styles.counterText}>
            Placed: {placedPlanets.length} / {gameOrbits.length}
          </Text>
        </View>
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

      {/* Map Area */}
      <View style={styles.playfield}>
        <View style={[StyleSheet.absoluteFill, { transform: [{ scale }] }]}>
          {[...gameOrbits]
            .sort((a, b) => b.radius - a.radius)
            .map((orbit) => (
              <TouchableOpacity
                key={`ring-${orbit.id}`}
                activeOpacity={0.85}
                onPress={() => handleOrbitTap(orbit.id)}
                style={[
                  styles.orbitRing,
                  selectedPlanetId && styles.orbitRingSelectable,
                  placedPlanets.includes(orbit.id) && styles.orbitRingCompleted,
                  {
                    width: orbit.radius * 2,
                    height: orbit.radius * 2,
                    borderRadius: orbit.radius,
                    left: sunX - orbit.radius,
                    top: sunY - orbit.radius,
                    alignItems: 'center',
                    justifyContent: isMobile ? 'flex-end' : 'flex-start',
                    paddingBottom: isMobile ? 6 : 0,
                  },
                ]}
              >
                <Text style={styles.orbitNumber}>{orbit.order}</Text>
              </TouchableOpacity>
            ))}

          <Image
            source={planets.find((p) => p.id === 'sun')?.imageSource}
            style={[styles.sunImage, { left: sunX - 40, top: sunY - 40 }]}
          />

          {placedPlanets.map((id) => {
            const planet = planets.find((p) => p.id === id);
            const orbit = gameOrbits.find((o) => o.id === id);
            if (!planet || !orbit) return null;

            const pSize = id === 'saturn' ? 60 : 40;
            const angle = isMobile ? orbit.mobileAngle : orbit.desktopAngle;
            return (
              <View
                key={`placed-${id}`}
                style={[
                  styles.placedPlanet,
                  {
                    left: sunX + orbit.radius * Math.cos(angle) - pSize / 2,
                    top: sunY + orbit.radius * Math.sin(angle) - pSize / 2,
                    width: pSize,
                    height: pSize,
                  },
                ]}
              >
                <Image
                  source={planet.imageSource}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={id === 'saturn' ? 'contain' : 'cover'}
                />
                <Text
                  style={{
                    position: 'absolute',
                    top: pSize + 2,
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 'bold',
                    backgroundColor: 'rgba(11, 16, 38, 0.85)',
                    paddingHorizontal: 5,
                    borderRadius: 4,
                    width: 76,
                    textAlign: 'center',
                    left: pSize / 2 - 38,
                  }}
                >
                  {planet.name}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Bottom Tray */}
      <View style={styles.tray}>
        {shuffledPlanets.map((planet) => (
          <DraggablePlanet
            key={`tray-${planet.id}`}
            planet={planet}
            onDrop={handleDrop}
            isPlaced={placedPlanets.includes(planet.id)}
            isSelected={selectedPlanetId === planet.id}
            onSelect={(id: string) => setSelectedPlanetId(id === selectedPlanetId ? null : id)}
          />
        ))}
      </View>

      {/* Success Modal */}
      {isComplete && !hideSuccessOverlay && (
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>★★★ System Assembled!</Text>
            <Text style={styles.successText}>
              You put all 8 planets in order and earned 3 Stars!
            </Text>

            <TouchableOpacity
              style={styles.successButton}
              onPress={() => {
                setPlacedPlanets([]);
                setShuffledPlanets([...shuffledPlanets].sort(() => 0.5 - Math.random()));
                setFeedback(null);
                setHideSuccessOverlay(false);
              }}
            >
              <Text style={styles.successButtonText}>Play Again</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.successButton, { backgroundColor: 'transparent', borderWidth: 2, borderColor: COLORS.astronomy }]}
              onPress={() => setHideSuccessOverlay(true)}
            >
              <Text style={[styles.successButtonText, { color: COLORS.astronomy }]}>View Map</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.successButton, { backgroundColor: 'transparent', borderWidth: 2, borderColor: COLORS.success }]}
              onPress={() => navigation.navigate('SpaceHub')}
            >
              <Text style={[styles.successButtonText, { color: COLORS.success }]}>Back to Astronomy Hub</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    // @ts-ignore
    touchAction: 'none',
  },
  hudBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    gap: SPACING.sm,
    zIndex: 20,
  },
  hudSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
  counterPill: {
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.astronomy,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  counterText: {
    color: COLORS.astronomy,
    fontSize: 13,
    fontWeight: '800',
  },
  feedbackBanner: {
    alignSelf: 'center',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    zIndex: 30,
  },
  feedbackGood: {
    backgroundColor: 'rgba(74, 222, 128, 0.16)',
    borderColor: COLORS.success,
  },
  feedbackHint: {
    backgroundColor: 'rgba(251, 191, 36, 0.16)',
    borderColor: COLORS.gold,
  },
  feedbackText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  playfield: {
    flex: 1,
    overflow: 'hidden',
  },
  orbitRing: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderStyle: 'dashed',
  },
  orbitRingSelectable: {
    borderColor: 'rgba(56, 189, 248, 0.5)',
  },
  orbitRingCompleted: {
    borderStyle: 'solid',
    borderColor: 'rgba(74, 222, 128, 0.45)',
  },
  sunImage: {
    position: 'absolute',
    width: 80,
    height: 80,
  },
  placedPlanet: {
    position: 'absolute',
  },
  tray: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.bgSurface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: SPACING.sm,
    zIndex: 50,
  },
  draggableItem: {
    width: 74,
    paddingVertical: 6,
    paddingHorizontal: 4,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    // @ts-ignore
    touchAction: 'none',
  },
  selectedItem: {
    borderColor: COLORS.success,
    borderWidth: 2.5,
    backgroundColor: 'rgba(74, 222, 128, 0.14)',
  },
  draggingItem: {
    zIndex: 999,
    borderColor: COLORS.gold,
  },
  draggableImage: {
    width: 40,
    height: 40,
  },
  trayPlanetLabel: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  orbitNumber: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
    backgroundColor: 'rgba(11, 16, 38, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 9, 24, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 200,
    padding: SPACING.xl,
  },
  successCard: {
    backgroundColor: COLORS.bgSurface,
    padding: SPACING.xxl,
    borderRadius: RADII.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    maxWidth: 420,
    width: '100%',
  },
  successTitle: { color: COLORS.success, fontSize: 28, fontWeight: '900', marginBottom: 10, textAlign: 'center' },
  successText: { color: COLORS.textSecondary, fontSize: 16, marginBottom: 24, textAlign: 'center' },
  successButton: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    marginBottom: 10,
    width: '100%',
    alignItems: 'center',
  },
  successButtonText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '800' },
});
