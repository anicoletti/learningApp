import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import Phaser from 'phaser';
import { COLORS } from 'shared-ui';

interface OrbitingPlanet extends Phaser.GameObjects.Arc {
  dist: number;
  speed: number;
  angle: number;
}

const SolarSystem2DScreen = ({ navigation: _navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const planets: OrbitingPlanet[] = [];

    class Solar2DScene extends Phaser.Scene {
      constructor() {
        super('Solar2DScene');
      }

      create() {
        const cx = this.cameras.main.centerX;
        const cy = this.cameras.main.centerY;

        this.add.circle(cx, cy, 40, 0xffcc00);

        const planetData = [
          { distance: 80, speed: 0.02, size: 5, color: 0xaaaaaa },
          { distance: 120, speed: 0.015, size: 8, color: 0xeebb88 },
          { distance: 160, speed: 0.012, size: 10, color: 0x3366ff },
          { distance: 200, speed: 0.01, size: 6, color: 0xff4422 },
          { distance: 280, speed: 0.005, size: 25, color: 0xddaadd },
          { distance: 360, speed: 0.004, size: 20, color: 0xeeccaa },
        ];

        planetData.forEach((pd) => {
          const p = this.add.circle(cx + pd.distance, cy, pd.size, pd.color) as unknown as OrbitingPlanet;
          p.dist = pd.distance;
          p.speed = pd.speed;
          p.angle = Math.random() * Math.PI * 2;
          planets.push(p);
        });
      }

      update() {
        const cx = this.cameras.main.centerX;
        const cy = this.cameras.main.centerY;

        planets.forEach((p) => {
          p.angle += p.speed;
          p.x = cx + Math.cos(p.angle) * p.dist;
          p.y = cy + Math.sin(p.angle) * p.dist;
        });
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: 'phaser-game-container',
      backgroundColor: '#000022',
      scene: Solar2DScene,
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      game.destroy(true);
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.canvasContainer}>
        {Platform.OS === 'web' ? (
          <div
            id="phaser-game-container"
            style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          />
        ) : (
          <Text style={styles.errorText}>Phaser 2D view currently runs on Web.</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  canvasContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: COLORS.textSecondary,
    padding: 24,
    textAlign: 'center',
  },
});

export default SolarSystem2DScreen;
