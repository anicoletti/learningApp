import React, { useRef, useMemo, useEffect, Suspense } from 'react';
import { View, Text, StyleSheet, Platform, Image } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, useTexture } from '@react-three/drei';
import { AdditiveBlending, DoubleSide, RingGeometry, Vector3 } from 'three';
import { COLORS, RADII } from 'shared-ui';
import { planets } from '../data/planets';
import { EQUIRECTANGULAR_TEXTURES, SATURN_RING_TEXTURE } from '../data/planetTextures';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ViewerErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Fallback rendered cleanly when WebGL is unavailable
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const SaturnSpinRing = () => {
  const texture = useTexture(SATURN_RING_TEXTURE);
  const geo = useMemo(() => {
    const inner = 1.85;
    const outer = 3.1;
    const g = new RingGeometry(inner, outer, 96);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    const v3 = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const u = Math.max(0, Math.min(1, (v3.length() - inner) / (outer - inner)));
      uv.setXY(i, u, 0.5);
    }
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} rotation={[Math.PI / 2.25, 0, 0]}>
      <meshBasicMaterial map={texture} transparent opacity={0.92} side={DoubleSide} />
    </mesh>
  );
};

const SpinningPlanet = ({ planetId }: { planetId: string }) => {
  const groupRef = useRef<any>(null);
  const textureUrl = EQUIRECTANGULAR_TEXTURES[planetId] || EQUIRECTANGULAR_TEXTURES.mars;
  const texture = useTexture(textureUrl);
  const isSun = planetId === 'sun';
  const tiltZ = planetId === 'uranus' ? Math.PI / 2.1 : planetId === 'saturn' ? 0.34 : 0.14;

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.32;
    }
  });

  return (
    <group ref={groupRef} rotation={[0, 0, tiltZ]}>
      <mesh>
        <sphereGeometry args={[1.5, 56, 56]} />
        {isSun ? (
          <meshBasicMaterial map={texture} />
        ) : (
          <meshStandardMaterial map={texture} roughness={0.62} metalness={0.04} />
        )}
      </mesh>
      {isSun ? (
        <mesh>
          <sphereGeometry args={[1.76, 32, 32]} />
          <meshBasicMaterial
            color="#FBBF24"
            transparent
            opacity={0.2}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ) : null}
      {planetId === 'saturn' ? <SaturnSpinRing /> : null}
      {planetId === 'uranus' ? (
        <mesh rotation={[Math.PI / 2, 0.2, 0]}>
          <ringGeometry args={[1.78, 2.04, 64]} />
          <meshBasicMaterial color="#7DD3FC" transparent opacity={0.42} side={DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
};

export interface Planet3DViewerProps {
  planetId: string;
}

export default function Planet3DViewer({ planetId }: Planet3DViewerProps) {
  const base = planets.find((p) => p.id === planetId) ?? planets[0];

  const fallbackView = (
    <View style={styles.fallbackBox}>
      <Image source={base.imageSource} style={styles.fallbackImage} resizeMode="contain" />
      <Text style={styles.fallbackText}>
        {Platform.OS === 'web'
          ? '3D WebGL view is unavailable in this browser. Showing 2D view.'
          : 'Interactive 3D spin runs on the Web app. Showing crisp 2D view on mobile.'}
      </Text>
    </View>
  );

  if (Platform.OS !== 'web') {
    return fallbackView;
  }

  return (
    <ViewerErrorBoundary fallback={fallbackView}>
      <View style={styles.canvasWrap}>
        <Canvas camera={{ position: [0, 0.6, planetId === 'saturn' ? 6.0 : 4.8], fov: 42 }}>
          <color attach="background" args={['#060918']} />
          <ambientLight intensity={planetId === 'sun' ? 1.2 : 0.85} />
          <hemisphereLight args={['#E0F2FE', '#1E293B', 0.45]} />
          <directionalLight position={[5, 3, 5]} intensity={1.9} color="#FFF8E7" />
          <pointLight position={[-4, -2, -3]} intensity={0.4} color="#7DD3FC" />
          <Suspense fallback={null}>
            <Stars radius={40} depth={20} count={900} factor={2.5} saturation={0} fade speed={0.5} />
            <SpinningPlanet planetId={planetId} />
            <OrbitControls enablePan={false} minDistance={2.8} maxDistance={9.5} enableZoom={true} />
          </Suspense>
        </Canvas>
        <Text style={styles.caption}>Drag to spin • Scroll to zoom</Text>
      </View>
    </ViewerErrorBoundary>
  );
}

const styles = StyleSheet.create({
  canvasWrap: {
    width: '100%',
    height: 255,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#060918',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    position: 'relative',
  },
  caption: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    opacity: 0.85,
  },
  fallbackBox: {
    width: '100%',
    height: 255,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 10,
  },
  fallbackImage: {
    width: 155,
    height: 155,
  },
  fallbackText: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
