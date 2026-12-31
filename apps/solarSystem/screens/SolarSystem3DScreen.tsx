import React, { useRef, useState, useMemo, Suspense, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Image, Platform, ScrollView } from 'react-native';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, useTexture, Html } from '@react-three/drei';
import { AdditiveBlending, DoubleSide, RingGeometry, Vector3 } from 'three';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { planets } from '../data/planets';
import { EQUIRECTANGULAR_TEXTURES, SATURN_RING_TEXTURE } from '../data/planetTextures';

interface OrbitPlanetSpec {
  id: string;
  name: string;
  distance: number;
  speed: number;
  size: number;
  accent: string;
  meta: string;
  initialAngle: number;
  tiltZ?: number;
}

const SOLAR_BODIES: OrbitPlanetSpec[] = [
  { id: 'sun', name: 'Sun', distance: 0, speed: 0, size: 4.0, accent: '#FBBF24', meta: 'Yellow Dwarf Star • 99.8% of mass', initialAngle: 0 },
  { id: 'mercury', name: 'Mercury', distance: 7.5, speed: 0.55, size: 0.6, accent: '#FF8A65', meta: 'The Swift Planet • 0 Moons', initialAngle: 0.4 },
  { id: 'venus', name: 'Venus', distance: 10.5, speed: 0.4, size: 0.9, accent: '#FFD54F', meta: 'The Morning Star • Hottest World', initialAngle: 5.5 },
  { id: 'earth', name: 'Earth', distance: 14.0, speed: 0.32, size: 1.0, accent: '#4FC3F7', meta: 'Our Home World • 1 Moon', initialAngle: 2.5 },
  { id: 'mars', name: 'Mars', distance: 17.5, speed: 0.26, size: 0.78, accent: '#E57373', meta: 'The Red Planet • 2 Moons', initialAngle: 3.4 },
  { id: 'jupiter', name: 'Jupiter', distance: 23.0, speed: 0.16, size: 2.1, accent: '#D4A373', meta: 'The Giant Planet • 95+ Moons', initialAngle: 2.2 },
  { id: 'saturn', name: 'Saturn', distance: 30.0, speed: 0.12, size: 1.75, accent: '#E9C46A', meta: 'The Ringed Planet • 146 Moons', initialAngle: 5.8, tiltZ: 0.42 },
  { id: 'uranus', name: 'Uranus', distance: 36.5, speed: 0.09, size: 1.3, accent: '#4EA8DE', meta: 'The Ice Giant • 28 Moons', initialAngle: 0.25, tiltZ: 1.48 },
  { id: 'neptune', name: 'Neptune', distance: 42.0, speed: 0.07, size: 1.25, accent: '#5390D9', meta: 'The Windy Giant • 16 Moons', initialAngle: 0.75 },
  { id: 'pluto', name: 'Pluto', distance: 46.5, speed: 0.05, size: 0.55, accent: '#CBD5E1', meta: 'The Dwarf World • 5 Moons', initialAngle: 1.0 },
];

type CameraPreset = 'overview' | 'inner' | 'outer';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [0, 32, 68], target: [0, 0, 0] },
  inner: { pos: [0, 14, 29], target: [0, 0, 0] },
  outer: { pos: [0, 42, 88], target: [0, 0, 0] },
};

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function buildRadialRingGeometry(inner: number, outer: number): RingGeometry {
  const geo = new RingGeometry(inner, outer, 96);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const radius = v3.length();
    const u = Math.max(0, Math.min(1, (radius - inner) / Math.max(0.0001, outer - inner)));
    uv.setXY(i, u, 0.5);
  }
  return geo;
}

const SaturnRingMesh = ({ inner, outer }: { inner: number; outer: number }) => {
  const texture = useTexture(SATURN_RING_TEXTURE);
  const geo = useMemo(() => buildRadialRingGeometry(inner, outer), [inner, outer]);
  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} rotation={[Math.PI / 2, 0, 0]}>
      <meshBasicMaterial map={texture} transparent opacity={0.92} side={DoubleSide} />
    </mesh>
  );
};

const CameraRig = ({ preset, controlsRef }: { preset: CameraPreset; controlsRef: React.RefObject<any> }) => {
  const { camera } = useThree();
  const desiredPos = useRef(new Vector3(...CAMERA_PRESETS.overview.pos));
  const desiredTarget = useRef(new Vector3(...CAMERA_PRESETS.overview.target));
  const movingRef = useRef(false);

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    movingRef.current = true;
  }, [preset]);

  useFrame((_state, delta) => {
    if (!movingRef.current) return;
    const alpha = Math.min(1, delta * 3.5);
    camera.position.lerp(desiredPos.current, alpha);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, alpha);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.25) {
      movingRef.current = false;
    }
  });

  return null;
};

interface PlanetNodeProps {
  spec: OrbitPlanetSpec;
  paused: boolean;
  showLabels: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
}

const PlanetNode = ({ spec, paused, showLabels, selected, onSelect }: PlanetNodeProps) => {
  const groupRef = useRef<any>(null);
  const spinRef = useRef<any>(null);
  const angleRef = useRef(spec.initialAngle);
  const texture = useTexture(EQUIRECTANGULAR_TEXTURES[spec.id] || EQUIRECTANGULAR_TEXTURES.mars);
  const isSun = spec.id === 'sun';

  useFrame((_state, delta) => {
    if (!paused && spec.distance > 0) {
      angleRef.current += delta * spec.speed * 0.45;
    }
    if (groupRef.current) {
      groupRef.current.position.x = Math.cos(angleRef.current) * spec.distance;
      groupRef.current.position.z = Math.sin(angleRef.current) * spec.distance;
    }
    if (spinRef.current && !paused) {
      spinRef.current.rotation.y += delta * (isSun ? 0.12 : 0.35);
    }
  });

  return (
    <group
      ref={groupRef}
      position={[Math.cos(spec.initialAngle) * spec.distance, 0, Math.sin(spec.initialAngle) * spec.distance]}
    >
      <group
        ref={spinRef}
        rotation={[0, 0, spec.tiltZ ?? 0.08]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(spec.id);
        }}
      >
        <mesh>
          <sphereGeometry args={[spec.size, 48, 48]} />
          {isSun ? (
            <meshBasicMaterial map={texture} />
          ) : (
            <meshStandardMaterial
              map={texture}
              roughness={0.72}
              metalness={0.04}
              emissive={spec.accent}
              emissiveIntensity={0.06}
            />
          )}
        </mesh>

        {isSun ? (
          <>
            <mesh>
              <sphereGeometry args={[spec.size * 1.18, 32, 32]} />
              <meshBasicMaterial
                color="#FBBF24"
                transparent
                opacity={0.22}
                blending={AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[spec.size * 1.38, 32, 32]} />
              <meshBasicMaterial
                color="#F97316"
                transparent
                opacity={0.11}
                blending={AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </>
        ) : null}

        {spec.id === 'saturn' ? (
          <SaturnRingMesh inner={spec.size * 1.25} outer={spec.size * 2.28} />
        ) : null}

        {spec.id === 'uranus' ? (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[spec.size * 1.28, spec.size * 1.48, 64]} />
            <meshBasicMaterial color="#7DD3FC" transparent opacity={0.42} side={DoubleSide} />
          </mesh>
        ) : null}
      </group>

      {selected ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[spec.size * 1.42, spec.size * 1.56, 48]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.9} side={DoubleSide} />
        </mesh>
      ) : null}

      {showLabels && !isSun ? (
        <Html position={[0, -(spec.size + 1.1), 0]} center distanceFactor={55} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: selected ? 'rgba(56, 189, 248, 0.92)' : 'rgba(11, 16, 38, 0.78)',
              color: selected ? '#0B1026' : '#FFFFFF',
              border: selected ? '1px solid #FFFFFF' : '1px solid rgba(255,255,255,0.28)',
              borderRadius: 999,
              padding: '2px 9px',
              fontSize: 11,
              fontWeight: 800,
              whiteSpace: 'nowrap',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
          >
            {spec.name}
          </div>
        </Html>
      ) : null}
    </group>
  );
};

export default function SolarSystem3DScreen({ navigation }: { navigation?: any }) {
  const controlsRef = useRef<any>(null);
  const [preset, setPreset] = useState<CameraPreset>('overview');
  const [paused, setPaused] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedId, setSelectedId] = useState<string>('saturn');

  const selectedSpec = SOLAR_BODIES.find((b) => b.id === selectedId) ?? SOLAR_BODIES[6];
  const selectedAsset = planets.find((p) => p.id === selectedSpec.id) ?? planets[6];

  const fallback = (
    <View style={styles.fallbackBox}>
      <Image source={selectedAsset.imageSource} style={styles.fallbackImage} resizeMode="contain" />
      <Text style={styles.fallbackText}>
        Interactive 3D Solar System runs on WebGL-enabled browsers. Tap any planet from Astronomy Hub to explore!
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Compact Camera & Display Toolbar */}
      <View style={styles.toolbarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.toolbarScroll}
          contentContainerStyle={styles.toolbar}
        >
          {(['overview', 'inner', 'outer'] as CameraPreset[]).map((key) => (
            <TouchableOpacity
              key={key}
              style={[styles.toolBtn, preset === key && styles.toolBtnActive]}
              onPress={() => setPreset(key)}
            >
              <Text style={[styles.toolText, preset === key && styles.toolTextActive]}>
                {key === 'overview' ? 'Overview' : key === 'inner' ? 'Inner' : 'Outer'}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.toolBtn} onPress={() => setPaused((p) => !p)}>
            <Text style={styles.toolText}>{paused ? '▶ Play' : '⏸ Pause'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toolBtn, showLabels && styles.toolBtnActive]}
            onPress={() => setShowLabels((l) => !l)}
          >
            <Text style={[styles.toolText, showLabels && styles.toolTextActive]}>
              Labels
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <View style={styles.canvasContainer}>
        {Platform.OS === 'web' ? (
          <CanvasErrorBoundary fallback={fallback}>
            <Canvas camera={{ position: CAMERA_PRESETS.overview.pos, fov: 44 }}>
              <color attach="background" args={['#050814']} />
              <ambientLight intensity={0.85} />
              <hemisphereLight args={['#E0F2FE', '#1E293B', 0.45]} />
              <pointLight position={[0, 0, 0]} intensity={2.6} decay={0} distance={0} color="#FFF4DC" />

              <Suspense fallback={null}>
                <Stars radius={160} depth={70} count={4500} factor={4} saturation={0.1} fade speed={0.5} />

                {/* Translucent Orbit Rings */}
                {SOLAR_BODIES.filter((b) => b.distance > 0).map((body) => (
                  <mesh key={`orbit-${body.id}`} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[body.distance - 0.08, body.distance + 0.08, 128]} />
                    <meshBasicMaterial
                      color={selectedId === body.id ? '#38BDF8' : '#64748B'}
                      transparent
                      opacity={selectedId === body.id ? 0.65 : 0.28}
                      side={DoubleSide}
                    />
                  </mesh>
                ))}

                {SOLAR_BODIES.map((spec) => (
                  <PlanetNode
                    key={spec.id}
                    spec={spec}
                    paused={paused}
                    showLabels={showLabels}
                    selected={selectedId === spec.id}
                    onSelect={setSelectedId}
                  />
                ))}

                <CameraRig preset={preset} controlsRef={controlsRef} />
                <OrbitControls
                  ref={controlsRef}
                  enablePan={true}
                  enableZoom={true}
                  enableRotate={true}
                  minDistance={12}
                  maxDistance={135}
                />
              </Suspense>
            </Canvas>
          </CanvasErrorBoundary>
        ) : (
          fallback
        )}

        {/* Bottom-Left Quick-Inspect Card */}
        <View style={styles.inspectCard}>
          <Image source={selectedAsset.imageSource} style={styles.inspectThumb} resizeMode="contain" />
          <View style={styles.inspectInfo}>
            <Text style={styles.inspectName}>{selectedSpec.name.toUpperCase()}</Text>
            <Text style={styles.inspectMeta} numberOfLines={1}>
              {selectedSpec.meta}
            </Text>
            <TouchableOpacity
              style={styles.inspectBtn}
              onPress={() => navigation?.navigate('PlanetDetail', { planetId: selectedSpec.id })}
            >
              <Text style={styles.inspectBtnText}>Inspect Planet →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Drag to rotate • Scroll to zoom • Tap any planet to inspect</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050814' },
  toolbarWrap: {
    backgroundColor: 'rgba(11, 16, 38, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    paddingVertical: SPACING.xs + 2,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  toolbarScroll: {
    maxWidth: '100%',
    flexGrow: 0,
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  toolBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  toolBtnActive: {
    backgroundColor: COLORS.astronomy,
    borderColor: COLORS.astronomy,
  },
  toolText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '800' },
  toolTextActive: { color: COLORS.textInverse },
  canvasContainer: { flex: 1, width: '100%', position: 'relative' },
  inspectCard: {
    position: 'absolute',
    left: 16,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: 'rgba(19, 27, 54, 0.9)',
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.45)',
    borderRadius: RADII.lg,
    padding: SPACING.md,
    maxWidth: 320,
  },
  inspectThumb: { width: 58, height: 58 },
  inspectInfo: { gap: 4, flexShrink: 1 },
  inspectName: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '900', letterSpacing: 1 },
  inspectMeta: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '600' },
  inspectBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.astronomy,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    marginTop: 2,
  },
  inspectBtnText: { color: COLORS.textInverse, fontSize: 12, fontWeight: '900' },
  fallbackBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  fallbackImage: { width: 180, height: 180 },
  fallbackText: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', maxWidth: 380 },
  footer: {
    padding: 8,
    alignItems: 'center',
    backgroundColor: COLORS.bgTopBar,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  footerText: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600' },
});
