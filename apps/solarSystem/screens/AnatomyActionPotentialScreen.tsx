import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import Phaser from 'phaser';
import { COLORS } from 'shared-ui';

interface NodeItem {
  x: number;
  obj: Phaser.GameObjects.Arc;
  active: boolean;
}

interface PulseArc extends Phaser.GameObjects.Arc {
  body: Phaser.Physics.Arcade.Body;
}

const AnatomyActionPotentialScreen = ({ navigation: _navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    class ActionScene extends Phaser.Scene {
      axonY = 300;
      nodes: number[] = [200, 400, 600];
      nodeObjects: NodeItem[] = [];
      pulse!: PulseArc;
      score = 0;
      scoreText!: Phaser.GameObjects.Text;

      constructor() {
        super('ActionScene');
      }

      create() {
        this.add.text(10, 10, 'Action Potential (Rhythm)', { fontSize: '24px', color: '#fff' });
        this.add.text(10, 40, 'Tap the screen exactly when the pulse hits the yellow Nodes to open Ion Channels!', {
          fontSize: '16px',
          color: '#aaa',
        });

        this.axonY = 300;
        this.add.rectangle(400, this.axonY, 800, 10, 0x555555);

        this.nodes = [200, 400, 600];
        this.nodeObjects = [];

        this.nodes.forEach((x: number) => {
          const node = this.add.circle(x, this.axonY, 20, 0xffff00);
          this.add.text(x, this.axonY - 40, 'Na+', { color: '#ffff00', fontStyle: 'bold' }).setOrigin(0.5);
          this.nodeObjects.push({ x, obj: node, active: true });
        });

        this.pulse = this.add.circle(50, this.axonY, 15, 0x00ffff) as unknown as PulseArc;
        this.physics.add.existing(this.pulse);
        this.pulse.body.setVelocityX(100);

        this.score = 0;
        this.scoreText = this.add.text(650, 50, 'Score: 0', { fontSize: '24px', color: '#00ffff' });

        this.input.on('pointerdown', () => {
          let hit = false;
          this.nodeObjects.forEach((node: NodeItem) => {
            if (node.active && Math.abs(this.pulse.x - node.x) < 30) {
              node.active = false;
              node.obj.setFillStyle(0x00ff00);
              this.score += 100;
              this.scoreText.setText('Score: ' + this.score);
              this.pulse.body.setVelocityX(this.pulse.body.velocity.x + 50);

              const flash = this.add.circle(node.x, this.axonY, 40, 0x00ff00, 0.5);
              this.tweens.add({
                targets: flash,
                scale: 2,
                alpha: 0,
                duration: 300,
                onComplete: () => flash.destroy(),
              });
              hit = true;
            }
          });

          if (!hit) {
            this.pulse.body.setVelocityX(Math.max(50, this.pulse.body.velocity.x - 50));
            this.cameras.main.shake(100, 0.01);
          }
        });
      }

      update() {
        if (this.pulse.x > 800) {
          this.pulse.x = 0;
          this.pulse.body.setVelocityX(100 + this.score / 10);
          this.nodeObjects.forEach((node: NodeItem) => {
            node.active = true;
            node.obj.setFillStyle(0xffff00);
          });
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: 'phaser-action-container',
      backgroundColor: COLORS.bgPrimary,
      physics: { default: 'arcade' },
      scene: ActionScene,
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
            id="phaser-action-container"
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

export default AnatomyActionPotentialScreen;
