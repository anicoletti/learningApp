import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Platform, TouchableOpacity } from 'react-native';
import Phaser from 'phaser';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { getAnatomyWeek } from '../data/anatomyData';

interface BoneZoneSpec {
  id: 'skull' | 'sternum' | 'ribs' | 'vertebrae';
  label: string;
  icon: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: number;
  hex: string;
  hint: string;
}

const AXIAL_BONES: BoneZoneSpec[] = [
  {
    id: 'skull',
    label: 'Skull',
    icon: '💀',
    x: 190,
    y: 95,
    w: 100,
    h: 86,
    color: 0xffb74d,
    hex: '#FFB74D',
    hint: 'Sits at the very top to guard your brain.',
  },
  {
    id: 'sternum',
    label: 'Sternum',
    icon: '🛡️',
    x: 190,
    y: 235,
    w: 76,
    h: 106,
    color: 0xe57373,
    hex: '#E57373',
    hint: 'Flat breastbone right down the middle of the chest.',
  },
  {
    id: 'ribs',
    label: 'Ribs',
    icon: '🩻',
    x: 330,
    y: 235,
    w: 122,
    h: 106,
    color: 0xfff176,
    hex: '#FFF176',
    hint: 'Curved cage guarding your heart and lungs.',
  },
  {
    id: 'vertebrae',
    label: 'Vertebrae',
    icon: '🦴',
    x: 255,
    y: 395,
    w: 104,
    h: 118,
    color: 0x64b5f6,
    hex: '#64B5F6',
    hint: 'Stacked column of backbones down the center.',
  },
];

interface BoneZone extends Phaser.GameObjects.Zone {
  boneId: string;
  highlight?: Phaser.GameObjects.Graphics | null;
}

interface DraggableBoneContainer extends Phaser.GameObjects.Container {
  boneId: string;
  homeX: number;
  homeY: number;
  bgRect: Phaser.GameObjects.Rectangle;
}

const AnatomySkeletonAssemblyScreen = ({ navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);
  const weekData = getAnatomyWeek(2);

  const [runKey, setRunKey] = useState(0);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [selectedBone, setSelectedBone] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'good' | 'hint' } | null>(null);

  const placedCount = placedIds.length;
  const isComplete = placedCount === AXIAL_BONES.length;

  const nextUnplacedBone = AXIAL_BONES.find((b) => !placedIds.includes(b.id));
  const hintItem = weekData?.items.find((i) => i.id === nextUnplacedBone?.id);
  const hintText = hintItem?.hint ?? nextUnplacedBone?.hint ?? 'All axial bones placed!';

  const handleReset = () => {
    setPlacedIds([]);
    setSelectedBone(null);
    setShowHint(false);
    setFeedback(null);
    setRunKey((k) => k + 1);
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const placedSet = new Set<string>();

    class AssemblyScene extends Phaser.Scene {
      dropZones: Record<string, BoneZone> = {};

      constructor() {
        super('AssemblyScene');
      }

      create() {
        // Subtle X-ray background panel
        const bg = this.add.graphics();
        bg.fillStyle(0x0f1a38, 1);
        bg.fillRoundedRect(30, 20, 410, 495, 18);
        bg.lineStyle(2, 0x38bdf8, 0.35);
        bg.strokeRoundedRect(30, 20, 410, 495, 18);

        this.add
          .text(235, 38, 'AXIAL SKELETON X-RAY', {
            fontSize: '13px',
            color: '#38BDF8',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        // X-ray body silhouette
        const sil = this.add.graphics();
        sil.fillStyle(0x1b2d5c, 0.55);
        sil.fillCircle(190, 95, 58); // Head
        sil.fillRoundedRect(130, 158, 120, 172, 34); // Upper torso
        sil.fillRoundedRect(202, 332, 106, 152, 26); // Lower spine column

        // Dashed leader line connecting chest to ribs zone
        sil.lineStyle(2, 0xfff176, 0.45);
        sil.beginPath();
        sil.moveTo(228, 235);
        sil.lineTo(269, 235);
        sil.strokePath();

        // Right tray header
        const trayBg = this.add.graphics();
        trayBg.fillStyle(0x131b36, 0.95);
        trayBg.fillRoundedRect(475, 20, 295, 495, 18);
        trayBg.lineStyle(2, 0xffffff, 0.14);
        trayBg.strokeRoundedRect(475, 20, 295, 495, 18);

        this.add
          .text(622, 46, 'DRAG BONES TO X-RAY', {
            fontSize: '13px',
            color: '#FBBF24',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        this.dropZones = {};

        AXIAL_BONES.forEach((z) => {
          const graphics = this.add.graphics();
          graphics.lineStyle(2, 0x64748b, 0.85);
          graphics.fillStyle(0x0b1026, 0.55);
          graphics.fillRoundedRect(z.x - z.w / 2, z.y - z.h / 2, z.w, z.h, 12);
          graphics.strokeRoundedRect(z.x - z.w / 2, z.y - z.h / 2, z.w, z.h, 12);

          this.add
            .text(z.x, z.y, z.label.toUpperCase(), {
              fontSize: '12px',
              color: '#94A3B8',
              fontStyle: 'bold',
            })
            .setOrigin(0.5);

          const zone = this.add.zone(z.x, z.y, z.w, z.h).setRectangleDropZone(z.w, z.h) as BoneZone;
          zone.boneId = z.id;
          this.dropZones[z.id] = zone;
        });

        // Tray order shuffled slightly for fun
        const trayOrder: BoneZoneSpec[] = [
          AXIAL_BONES[2], // ribs
          AXIAL_BONES[0], // skull
          AXIAL_BONES[3], // vertebrae
          AXIAL_BONES[1], // sternum
        ];

        const startY = 128;
        const stepY = 104;

        trayOrder.forEach((b, i) => {
          const homeX = 622;
          const homeY = startY + i * stepY;

          const container = this.add.container(homeX, homeY) as DraggableBoneContainer;
          container.setSize(b.w, b.h);
          container.boneId = b.id;
          container.homeX = homeX;
          container.homeY = homeY;

          const rect = this.add.rectangle(0, 0, Math.max(b.w, 120), Math.min(b.h, 76), b.color, 0.95);
          rect.setStrokeStyle(2, 0x0b1026);
          const label = this.add
            .text(0, 0, b.label.toUpperCase(), {
              fontSize: '14px',
              color: '#0B1026',
              fontStyle: 'bold',
            })
            .setOrigin(0.5);

          container.add([rect, label]);
          container.bgRect = rect;
          container.setSize(rect.width, rect.height);
          container.setInteractive({ draggable: true, useHandCursor: true });
          this.input.setDraggable(container);
        });

        this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, obj: DraggableBoneContainer) => {
          this.children.bringToTop(obj);
          obj.bgRect.setStrokeStyle(4, 0xffffff);
          obj.setScale(1.06);
        });

        this.input.on(
          'drag',
          (_pointer: Phaser.Input.Pointer, obj: DraggableBoneContainer, dragX: number, dragY: number) => {
            obj.x = dragX;
            obj.y = dragY;
          }
        );

        this.input.on(
          'dragenter',
          (_pointer: Phaser.Input.Pointer, obj: DraggableBoneContainer, dropZone: BoneZone) => {
            if (dropZone.boneId === obj.boneId) {
              const hitArea = dropZone.input?.hitArea as Phaser.Geom.Rectangle | undefined;
              const w = hitArea?.width ?? dropZone.width;
              const h = hitArea?.height ?? dropZone.height;
              const graphics = this.add.graphics();
              graphics.lineStyle(4, 0x4ade80, 1);
              graphics.strokeRoundedRect(dropZone.x - w / 2, dropZone.y - h / 2, w, h, 12);
              dropZone.highlight = graphics;
            }
          }
        );

        this.input.on(
          'dragleave',
          (_pointer: Phaser.Input.Pointer, _obj: DraggableBoneContainer, dropZone: BoneZone) => {
            if (dropZone.highlight) {
              dropZone.highlight.destroy();
              dropZone.highlight = null;
            }
          }
        );

        this.input.on(
          'drop',
          (_pointer: Phaser.Input.Pointer, obj: DraggableBoneContainer, dropZone: BoneZone) => {
            if (dropZone.highlight) {
              dropZone.highlight.destroy();
              dropZone.highlight = null;
            }
            const spec = AXIAL_BONES.find((b) => b.id === obj.boneId);
            if (obj.boneId === dropZone.boneId && spec) {
              obj.x = dropZone.x;
              obj.y = dropZone.y;
              obj.setScale(1);
              obj.bgRect.setSize(spec.w, spec.h);
              obj.bgRect.setStrokeStyle(3, 0x4ade80);
              obj.disableInteractive();
              placedSet.add(obj.boneId);
              const nextPlaced = Array.from(placedSet);
              setPlacedIds(nextPlaced);
              setFeedback({ text: `✓ Placed ${spec.label}!`, tone: 'good' });
              if (nextPlaced.length === AXIAL_BONES.length) {
                recordAnatomyWeek(2, 3);
              }
            } else {
              obj.x = obj.homeX;
              obj.y = obj.homeY;
              obj.setScale(1);
              obj.bgRect.setStrokeStyle(2, 0x0b1026);
              if (spec) {
                setFeedback({ text: `Hint for ${spec.label}: ${spec.hint}`, tone: 'hint' });
              }
            }
          }
        );

        this.input.on(
          'dragend',
          (_pointer: Phaser.Input.Pointer, obj: DraggableBoneContainer, dropped: boolean) => {
            if (!dropped && !placedSet.has(obj.boneId)) {
              obj.x = obj.homeX;
              obj.y = obj.homeY;
              obj.setScale(1);
              obj.bgRect.setStrokeStyle(2, 0x0b1026);
            }
          }
        );
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 540,
      parent: 'phaser-skeleton-container',
      backgroundColor: COLORS.bgPrimary,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: AssemblyScene,
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, [runKey, recordAnatomyWeek]);

  const handleNativeZoneTap = (zoneId: string) => {
    if (placedIds.includes(zoneId)) return;
    if (!selectedBone) {
      setFeedback({ text: 'Tap a bone label below first, then tap its X-ray slot.', tone: 'hint' });
      return;
    }
    const spec = AXIAL_BONES.find((b) => b.id === selectedBone);
    if (selectedBone === zoneId && spec) {
      const nextPlaced = [...placedIds, zoneId];
      setPlacedIds(nextPlaced);
      setSelectedBone(null);
      setFeedback({ text: `✓ Placed ${spec.label}!`, tone: 'good' });
      if (nextPlaced.length === AXIAL_BONES.length) {
        recordAnatomyWeek(2, 3);
      }
    } else if (spec) {
      setFeedback({ text: `Try again! Hint for ${spec.label}: ${spec.hint}`, tone: 'hint' });
      setSelectedBone(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* Shared React Native Top HUD */}
      <View style={styles.hudBar}>
        <View style={styles.hudGroup}>
          <Text style={styles.hudCounter}>
            Assembled: {placedCount} / {AXIAL_BONES.length}
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3].map((n) => (
              <Text
                key={n}
                style={[styles.starGlyph, isComplete || placedCount >= n + 1 ? styles.starEarned : styles.starEmpty]}
              >
                ★
              </Text>
            ))}
          </View>
        </View>
        <View style={styles.hudActions}>
          <TouchableOpacity style={styles.hudBtn} onPress={() => setShowHint((h) => !h)}>
            <Text style={styles.hudBtnText}>{showHint ? 'Hide Hint' : '💡 Hint'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.hudBtn} onPress={handleReset}>
            <Text style={styles.hudBtnText}>↺ Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showHint ? (
        <View style={styles.hintBanner}>
          <Text style={styles.hintBannerText}>
            Next bone ({nextUnplacedBone?.label ?? 'Done'}): {hintText}
          </Text>
        </View>
      ) : feedback ? (
        <View
          style={[
            styles.feedbackBanner,
            feedback.tone === 'good' ? styles.feedbackGood : styles.feedbackHint,
          ]}
        >
          <Text style={styles.feedbackText}>{feedback.text}</Text>
        </View>
      ) : null}

      <View style={styles.canvasContainer}>
        {Platform.OS === 'web' ? (
          <div
            key={runKey}
            id="phaser-skeleton-container"
            style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          />
        ) : (
          <View style={styles.nativeBoard}>
            <Text style={styles.nativeTitle}>Tap a bone below, then tap its matching X-ray slot:</Text>
            <View style={styles.xrayPanel}>
              <TouchableOpacity
                style={[styles.nativeSlot, placedIds.includes('skull') && styles.nativeSlotPlaced]}
                onPress={() => handleNativeZoneTap('skull')}
              >
                <Text style={styles.nativeSlotIcon}>💀</Text>
                <Text style={styles.nativeSlotText}>
                  {placedIds.includes('skull') ? '✓ Skull' : 'Top (Head)'}
                </Text>
              </TouchableOpacity>
              <View style={styles.nativeChestRow}>
                <TouchableOpacity
                  style={[styles.nativeSlot, styles.nativeChestSlot, placedIds.includes('sternum') && styles.nativeSlotPlaced]}
                  onPress={() => handleNativeZoneTap('sternum')}
                >
                  <Text style={styles.nativeSlotIcon}>🛡️</Text>
                  <Text style={styles.nativeSlotText}>
                    {placedIds.includes('sternum') ? '✓ Sternum' : 'Center Chest'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.nativeSlot, styles.nativeChestSlot, placedIds.includes('ribs') && styles.nativeSlotPlaced]}
                  onPress={() => handleNativeZoneTap('ribs')}
                >
                  <Text style={styles.nativeSlotIcon}>🩻</Text>
                  <Text style={styles.nativeSlotText}>
                    {placedIds.includes('ribs') ? '✓ Ribs' : 'Curved Cage'}
                  </Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.nativeSlot, styles.nativeSpineSlot, placedIds.includes('vertebrae') && styles.nativeSlotPlaced]}
                onPress={() => handleNativeZoneTap('vertebrae')}
              >
                <Text style={styles.nativeSlotIcon}>🦴</Text>
                <Text style={styles.nativeSlotText}>
                  {placedIds.includes('vertebrae') ? '✓ Vertebrae' : 'Spine Column'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.nativeTray}>
              {AXIAL_BONES.filter((b) => !placedIds.includes(b.id)).map((b) => (
                <TouchableOpacity
                  key={b.id}
                  style={[
                    styles.nativeBonePill,
                    { backgroundColor: b.hex },
                    selectedBone === b.id && styles.nativeBoneSelected,
                  ]}
                  onPress={() => setSelectedBone(selectedBone === b.id ? null : b.id)}
                >
                  <Text style={styles.nativeBoneText}>
                    {b.icon} {b.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {isComplete ? (
          <View style={styles.overlay}>
            <View style={styles.overlayCard}>
              <Text style={styles.overlayStars}>★★★</Text>
              <Text style={styles.overlayTitle}>Axial Skeleton Complete!</Text>
              <Text style={styles.overlayDesc}>
                You correctly assembled the Skull, Sternum, Ribs, and Vertebrae.
              </Text>
              <View style={styles.overlayBtns}>
                <TouchableOpacity style={styles.btnSecondary} onPress={handleReset}>
                  <Text style={styles.btnSecondaryText}>Play Again</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnPrimary}
                  onPress={() => navigation?.replace('AnatomyWeek', { week: 3 })}
                >
                  <Text style={styles.btnPrimaryText}>Next Week →</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  hudBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  hudGroup: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  hudCounter: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  starsRow: { flexDirection: 'row', gap: 3 },
  starGlyph: { fontSize: 18 },
  starEarned: { color: COLORS.gold },
  starEmpty: { color: 'rgba(255,255,255,0.2)' },
  hudActions: { flexDirection: 'row', gap: SPACING.sm },
  hudBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  hudBtnText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  hintBanner: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gold,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 8,
  },
  hintBannerText: { color: COLORS.goldLight, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  feedbackBanner: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  feedbackGood: { backgroundColor: 'rgba(74, 222, 128, 0.14)', borderBottomColor: COLORS.success },
  feedbackHint: { backgroundColor: 'rgba(251, 191, 36, 0.14)', borderBottomColor: COLORS.gold },
  feedbackText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  canvasContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  nativeBoard: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  nativeTitle: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  xrayPanel: {
    flex: 1,
    backgroundColor: '#0F1A38',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    gap: SPACING.md,
  },
  nativeChestRow: { flexDirection: 'row', gap: SPACING.md, width: '100%', justifyContent: 'center' },
  nativeSlot: {
    backgroundColor: COLORS.bgPrimary,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.borderStrong,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    minWidth: 130,
  },
  nativeChestSlot: { flex: 1 },
  nativeSpineSlot: { minWidth: 170 },
  nativeSlotPlaced: {
    borderStyle: 'solid',
    borderColor: COLORS.success,
    backgroundColor: 'rgba(74, 222, 128, 0.16)',
  },
  nativeSlotIcon: { fontSize: 28, marginBottom: 4 },
  nativeSlotText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  nativeTray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  nativeBonePill: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  nativeBoneSelected: { borderWidth: 3, borderColor: '#FFFFFF', transform: [{ scale: 1.06 }] },
  nativeBoneText: { color: COLORS.textInverse, fontSize: 14, fontWeight: '900' },
  overlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: COLORS.bgOverlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  overlayCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.success,
    padding: SPACING.xxl,
    maxWidth: 420,
    width: '100%',
    alignItems: 'center',
    gap: SPACING.md,
  },
  overlayStars: { color: COLORS.gold, fontSize: 36, letterSpacing: 6 },
  overlayTitle: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  overlayDesc: { color: COLORS.textSecondary, fontSize: 15, textAlign: 'center', lineHeight: 22 },
  overlayBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md, marginTop: SPACING.sm },
  btnSecondary: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  btnSecondaryText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
  btnPrimary: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  btnPrimaryText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
});

export default AnatomySkeletonAssemblyScreen;
