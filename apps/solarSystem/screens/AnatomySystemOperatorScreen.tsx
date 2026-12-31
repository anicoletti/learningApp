import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import Phaser from 'phaser';
import { COLORS } from 'shared-ui';

interface SystemConfig {
  val: number;
  decay: number;
  label: string;
  color: number;
}

const AnatomySystemOperatorScreen = ({ navigation: _navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    class OperatorScene extends Phaser.Scene {
      systems: Record<string, SystemConfig> = {};
      bars: Record<string, Phaser.GameObjects.Rectangle> = {};
      energy = 100;
      energyBar!: Phaser.GameObjects.Rectangle;
      gameOver = false;

      constructor() {
        super('OperatorScene');
      }

      create() {
        this.add.text(10, 10, 'System Operator (Muscle Management)', { fontSize: '24px', color: '#fff' });
        this.add.text(10, 40, 'Keep all systems above 0%! Tap muscles to pump them.', { fontSize: '16px', color: '#aaa' });

        this.systems = {
          cardiac: { val: 100, decay: 0.1, label: 'Heart Rate (Cardiac)', color: 0xff4444 },
          smooth: { val: 100, decay: 0.05, label: 'Digestion (Smooth)', color: 0x44ff44 },
          skeletal: { val: 100, decay: 0.15, label: 'Movement (Skeletal)', color: 0x4444ff },
        };

        this.bars = {};

        let startY = 100;
        Object.keys(this.systems).forEach((key) => {
          this.add.text(50, startY, this.systems[key].label, { fontSize: '18px', color: '#fff' });
          this.add.rectangle(50, startY + 25, 300, 20, 0x333333).setOrigin(0, 0);
          const fill = this.add.rectangle(50, startY + 25, 300, 20, this.systems[key].color).setOrigin(0, 0);
          this.bars[key] = fill;

          const btn = this.add.circle(450, startY + 35, 30, this.systems[key].color).setInteractive();
          this.add.text(450, startY + 35, 'PUMP', { color: '#000', fontStyle: 'bold' }).setOrigin(0.5);

          btn.on('pointerdown', () => {
            this.systems[key].val += 15;
            if (this.systems[key].val > 100) this.systems[key].val = 100;
            this.tweens.add({ targets: btn, scale: 1.2, duration: 50, yoyo: true });
          });

          startY += 100;
        });

        this.energy = 100;
        this.add.text(600, 100, 'Total Energy', { fontSize: '18px', color: '#ffea00' });
        this.energyBar = this.add.rectangle(600, 130, 20, 200, 0xffea00).setOrigin(0.5, 0);

        this.gameOver = false;
      }

      update() {
        if (this.gameOver) return;

        let anyDead = false;

        Object.keys(this.systems).forEach((key) => {
          const sys = this.systems[key];
          sys.val -= sys.decay;

          if (sys.val <= 0) {
            sys.val = 0;
            anyDead = true;
          }

          this.bars[key].width = (sys.val / 100) * 300;
        });

        if (anyDead) {
          this.gameOver = true;
          this.add
            .text(400, 300, 'SYSTEM FAILURE!', { fontSize: '48px', color: '#ff0000', fontStyle: 'bold' })
            .setOrigin(0.5);
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: 'phaser-operator-container',
      backgroundColor: COLORS.bgPrimary,
      scene: OperatorScene,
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
            id="phaser-operator-container"
            style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          />
        ) : (
          <Text style={styles.errorText}>This 2D game currently runs in the Web version. Native Android support is tracked in issue #30.</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  canvasContainer: { flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' },
  errorText: { color: COLORS.textSecondary, padding: 24, textAlign: 'center', fontSize: 15, lineHeight: 22 },
});

export default AnatomySystemOperatorScreen;
