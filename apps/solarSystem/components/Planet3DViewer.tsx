import React, { useRef, Suspense } from 'react';
import { View, Text, StyleSheet, Platform, Image } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, useTexture } from '@react-three/drei';
import { DoubleSide } from 'three';
import { COLORS, RADII } from 'shared-ui';
import { planets } from '../data/planets';

const resolveUri = (asset: any): string =>
  typeof asset === 'string' ? asset : asset?.uri || asset?.default || String(asset);

const PLANET_TEXTURES: Record<string, string> = {
  sun: resolveUri(require('../assets/planets/sun_detailed.png')),
  mercury: resolveUri(require('../assets/planets/mercury.png')),
  venus: resolveUri(require('../assets/planets/venus.png')),
  earth: resolveUri(require('../assets/planets/earth.png')),
  mars: resolveUri(require('../assets/planets/mars.png')),
  jupiter: resolveUri(require('../assets/planets/jupiter.png')),
  saturn: resolveUri(require('../assets/planets/saturn.png')),
  uranus: resolveUri(require('../assets/planets/uranus.png')),
  neptune: resolveUri(require('../assets/planets/neptune.png')),
  pluto: resolveUri(require('../assets/planets/pluto.png')),
};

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

const SpinningPlanet = ({ planetId }: { planetId: string }) => {
  const groupRef = useRef<any>(null);
  const textureUrl = PLANET_TEXTURES[planetId] || PLANET_TEXTURES.mars;
  const texture = useTexture(textureUrl);
  const isSun = planetId === 'sun';
  const tiltZ = planetId === 'uranus' ? Math.PI / 2.1 : 0.14;

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.35;
    }
  });

  return (
    <group ref={groupRef} rotation={[0, 0, tiltZ]}>
      <mesh>
        <sphereGeometry args={[1.5, 48, 48]} />
        {isSun ? (
          <meshBasicMaterial map={texture} />
        ) : (
          <meshStandardMaterial map={texture} roughness={0.65} metalness={0.08} />
        )}
      </mesh>
      {planetId === 'saturn' ? (
        <mesh rotation={[Math.PI / 2.2, 0, 0]}>
          <ringGeometry args={[1.9, 2.95, 64]} />
          <meshBasicMaterial color="#E9C46A" transparent opacity={0.68} side={DoubleSide} />
        </mesh>
      ) : null}
      {planetId === 'uranus' ? (
        <mesh rotation={[Math.PI / 2, 0.2, 0]}>
          <ringGeometry args={[1.78, 2.04, 64]} />
          <meshBasicMaterial color="#7DD3FC" transparent opacity={0.35} side={DoubleSide} />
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
        <Canvas camera={{ position: [0, 0.6, 4.9], fov: 42 }}>
          <color attach="background" args={['#060918']} />
          <ambientLight intensity={planetId === 'sun' ? 1.2 : 0.48} />
          <directionalLight position={[5, 3, 5]} intensity={1.8} color="#FFF8E7" />
          <pointLight position={[-4, -2, -3]} intensity={0.45} color="#7DD3FC" />
          <Suspense fallback={null}>
            <Stars radius={40} depth={20} count={900} factor={2.5} saturation={0} fade speed={0.5} />
            <SpinningPlanet planetId={planetId} />
            <OrbitControls enablePan={false} minDistance={2.8} maxDistance={8.5} enableZoom={true} />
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
    height: 250,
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
    height: 250,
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
    width: 150,
    height: 150,
  },
  fallbackText: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
