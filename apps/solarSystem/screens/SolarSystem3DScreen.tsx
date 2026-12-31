import React, { useRef, Suspense } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, useTexture } from '@react-three/drei';
import { COLORS } from 'shared-ui';

const resolveUri = (asset: any): string => (typeof asset === 'string' ? asset : asset.uri || asset.default || String(asset));

const TEXTURES: Record<string, string> = {
  Sun: resolveUri(require('../assets/planets/sun_detailed.png')),
  Mercury: resolveUri(require('../assets/planets/mercury.png')),
  Venus: resolveUri(require('../assets/planets/venus.png')),
  Earth: resolveUri(require('../assets/planets/earth.png')),
  Mars: resolveUri(require('../assets/planets/mars.png')),
  Jupiter: resolveUri(require('../assets/planets/jupiter.png')),
  Saturn: resolveUri(require('../assets/planets/saturn.png')),
  Uranus: resolveUri(require('../assets/planets/uranus.png')),
  Neptune: resolveUri(require('../assets/planets/neptune.png')),
  Pluto: resolveUri(require('../assets/planets/pluto.png')),
};

interface PlanetMeshProps {
  distance: number;
  speed: number;
  size: number;
  name: keyof typeof TEXTURES;
  isSun?: boolean;
}

const Planet = ({ distance, speed, size, name, isSun = false }: PlanetMeshProps) => {
  const meshRef = useRef<any>(null);
  const texture = useTexture(TEXTURES[name]);

  useFrame((state, delta) => {
    if (meshRef.current && distance > 0) {
      meshRef.current.position.x = Math.cos(state.clock.elapsedTime * speed) * distance;
      meshRef.current.position.z = Math.sin(state.clock.elapsedTime * speed) * distance;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={[distance, 0, 0]}>
      <sphereGeometry args={[size, 32, 32]} />
      {isSun ? (
        <meshBasicMaterial map={texture} />
      ) : (
        <meshStandardMaterial map={texture} roughness={0.7} metalness={0.1} />
      )}
    </mesh>
  );
};

export default function SolarSystem3DScreen({ navigation: _navigation }: { navigation?: any }) {
  return (
    <View style={styles.container}>
      <View style={styles.canvasContainer}>
        <Canvas camera={{ position: [0, 20, 50], fov: 45 }}>
          <color attach="background" args={['#000000']} />
          <ambientLight intensity={0.2} />
          <pointLight position={[0, 0, 0]} intensity={3} distance={200} color="#fff1e0" />

          <Suspense fallback={null}>
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

            <Planet distance={0} speed={0} size={5} name="Sun" isSun={true} />

            <Planet distance={8} speed={0.8} size={0.3} name="Mercury" />
            <Planet distance={11} speed={0.6} size={0.6} name="Venus" />
            <Planet distance={15} speed={0.5} size={0.7} name="Earth" />
            <Planet distance={19} speed={0.4} size={0.4} name="Mars" />

            <Planet distance={26} speed={0.2} size={1.8} name="Jupiter" />
            <Planet distance={33} speed={0.15} size={1.5} name="Saturn" />
            <Planet distance={40} speed={0.1} size={1.1} name="Uranus" />
            <Planet distance={46} speed={0.08} size={1.0} name="Neptune" />
            <Planet distance={50} speed={0.05} size={0.2} name="Pluto" />

            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
          </Suspense>
        </Canvas>
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerText}>Drag to rotate. Scroll or pinch to zoom.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  canvasContainer: {
    flex: 1,
    width: '100%',
  },
  footer: {
    padding: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
});
