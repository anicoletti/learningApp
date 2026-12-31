import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Platform } from 'react-native';
import Phaser from 'phaser';
import { COLORS } from 'shared-ui';

interface BoneZone extends Phaser.GameObjects.Zone {
  boneId: string;
  highlight?: Phaser.GameObjects.Graphics | null;
}

interface DraggableBone extends Phaser.GameObjects.Rectangle {
  boneId: string;
}

const AnatomySkeletonAssemblyScreen = ({ navigation: _navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    class AssemblyScene extends Phaser.Scene {
      dropZones: Record<string, BoneZone> = {};
      score = 0;
      scoreText!: Phaser.GameObjects.Text;

      constructor() {
        super('AssemblyScene');
      }

      create() {
        this.add.text(10, 10, 'Skeleton Assembly', { fontSize: '24px', color: '#fff' });
        this.add.text(10, 40, 'Drag the bones to their correct spots!', { fontSize: '16px', color: '#aaa' });

        const zones = [
          { id: 'skull', x: 250, y: 150, w: 80, h: 100, label: 'Skull' },
          { id: 'spine', x: 250, y: 300, w: 40, h: 150, label: 'Spine' },
          { id: 'ribs', x: 250, y: 280, w: 120, h: 100, label: 'Ribs' },
          { id: 'pelvis', x: 250, y: 420, w: 100, h: 60, label: 'Pelvis' },
        ];

        this.dropZones = {};

        zones.forEach((z) => {
          const graphics = this.add.graphics();
          graphics.lineStyle(2, 0x555555, 1);
          graphics.strokeRect(z.x - z.w / 2, z.y - z.h / 2, z.w, z.h);
          this.add.text(z.x, z.y, z.label, { color: '#555' }).setOrigin(0.5);

          const zone = this.add.zone(z.x, z.y, z.w, z.h).setRectangleDropZone(z.w, z.h) as BoneZone;
          zone.boneId = z.id;
          this.dropZones[z.id] = zone;
        });

        const bones = [
          { id: 'ribs', w: 120, h: 100, color: 0xcccccc },
          { id: 'pelvis', w: 100, h: 60, color: 0xbbbbbb },
          { id: 'skull', w: 80, h: 100, color: 0xdddddd },
          { id: 'spine', w: 40, h: 150, color: 0xaaaaaa },
        ];

        const startY = 150;
        this.score = 0;
        this.scoreText = this.add.text(600, 50, 'Assembled: 0/4', { fontSize: '20px', color: '#00ff00' });

        bones.forEach((b, i) => {
          const bone = this.add.rectangle(600, startY + i * 100, b.w, b.h, b.color) as DraggableBone;
          bone.setInteractive({ draggable: true });
          bone.boneId = b.id;
          this.add.text(600, startY + i * 100, b.id.toUpperCase(), { color: '#000' }).setOrigin(0.5);

          this.input.setDraggable(bone);
        });

        this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, gameObject: DraggableBone) => {
          this.children.bringToTop(gameObject);
          gameObject.setStrokeStyle(4, 0xffea00);
        });

        this.input.on('drag', (_pointer: Phaser.Input.Pointer, gameObject: DraggableBone, dragX: number, dragY: number) => {
          gameObject.x = dragX;
          gameObject.y = dragY;
        });

        this.input.on('dragenter', (_pointer: Phaser.Input.Pointer, gameObject: DraggableBone, dropZone: BoneZone) => {
          if (dropZone.boneId === gameObject.boneId) {
            const hitArea = dropZone.input?.hitArea as Phaser.Geom.Rectangle | undefined;
            const w = hitArea?.width ?? dropZone.width;
            const h = hitArea?.height ?? dropZone.height;
            const graphics = this.add.graphics();
            graphics.lineStyle(4, 0x00ff00);
            graphics.strokeRect(dropZone.x - w / 2, dropZone.y - h / 2, w, h);
            dropZone.highlight = graphics;
          }
        });

        this.input.on('dragleave', (_pointer: Phaser.Input.Pointer, _gameObject: DraggableBone, dropZone: BoneZone) => {
          if (dropZone.highlight) {
            dropZone.highlight.destroy();
            dropZone.highlight = null;
          }
        });

        this.input.on('drop', (_pointer: Phaser.Input.Pointer, gameObject: DraggableBone, dropZone: BoneZone) => {
          if (dropZone.highlight) {
            dropZone.highlight.destroy();
            dropZone.highlight = null;
          }
          if (gameObject.boneId === dropZone.boneId) {
            gameObject.x = dropZone.x;
            gameObject.y = dropZone.y;
            if (gameObject.input) {
              gameObject.input.enabled = false;
            }
            gameObject.setStrokeStyle(0);
            this.score++;
            this.scoreText.setText('Assembled: ' + this.score + '/4');
            if (this.score === 4) {
              this.add
                .text(400, 300, 'ASSEMBLY COMPLETE!', { fontSize: '40px', color: '#ffff00', fontStyle: 'bold' })
                .setOrigin(0.5);
            }
          } else {
            gameObject.x = gameObject.input?.dragStartX ?? gameObject.x;
            gameObject.y = gameObject.input?.dragStartY ?? gameObject.y;
            gameObject.setStrokeStyle(0);
          }
        });

        this.input.on('dragend', (_pointer: Phaser.Input.Pointer, gameObject: DraggableBone, dropped: boolean) => {
          if (!dropped) {
            gameObject.x = gameObject.input?.dragStartX ?? gameObject.x;
            gameObject.y = gameObject.input?.dragStartY ?? gameObject.y;
            gameObject.setStrokeStyle(0);
          }
        });
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: 'phaser-skeleton-container',
      backgroundColor: COLORS.bgPrimary,
      scene: AssemblyScene,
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
            id="phaser-skeleton-container"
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

export default AnatomySkeletonAssemblyScreen;
