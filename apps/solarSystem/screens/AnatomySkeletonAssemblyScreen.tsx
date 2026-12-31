import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Platform, TouchableOpacity, Image } from 'react-native';
import Phaser from 'phaser';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';
import { getAnatomyWeek } from '../data/anatomyData';
import { resolveAssetUri } from '../data/planetTextures';

const XRAY_TORSO = require('../assets/anatomy/xray_torso.png');
const BONE_SKULL = require('../assets/anatomy/bone_skull.png');
const BONE_STERNUM = require('../assets/anatomy/bone_sternum.png');
const BONE_RIBS = require('../assets/anatomy/bone_ribs.png');
const BONE_VERTEBRAE = require('../assets/anatomy/bone_vertebrae.png');

interface BoneSpec {
  id: 'skull' | 'sternum' | 'ribs' | 'vertebrae';
  label: string;
  asset: any;
  targetX: number;
  targetY: number;
  displayW: number;
  displayH: number;
  hitW: number;
  hitH: number;
  depth: number;
  hint: string;
}

const AXIAL_BONES: BoneSpec[] = [
  {
    id: 'skull',
    label: 'Skull',
    asset: BONE_SKULL,
    targetX: 288,
    targetY: 138,
    displayW: 96,
    displayH: 108,
    hitW: 138,
    hitH: 138,
    depth: 4,
    hint: 'Sits at the very top to guard your brain.',
  },
  {
    id: 'ribs',
    label: 'Ribs',
    asset: BONE_RIBS,
    targetX: 288,
    targetY: 300,
    displayW: 178,
    displayH: 172,
    hitW: 210,
    hitH: 185,
    depth: 2,
    hint: 'Curved cage framing both sides of your chest.',
  },
  {
    id: 'sternum',
    label: 'Sternum',
    asset: BONE_STERNUM,
    targetX: 288,
    targetY: 294,
    displayW: 66,
    displayH: 126,
    hitW: 112,
    hitH: 150,
    depth: 3,
    hint: 'Flat tie-shaped breastbone right down the center of the chest.',
  },
  {
    id: 'vertebrae',
    label: 'Vertebrae',
    asset: BONE_VERTEBRAE,
    targetX: 288,
    targetY: 432,
    displayW: 78,
    displayH: 118,
    hitW: 128,
    hitH: 136,
    depth: 1,
    hint: 'Stacked column of backbones running down the lower center.',
  },
];

interface DraggableTrayCard extends Phaser.GameObjects.Container {
  boneId: BoneSpec['id'];
  homeX: number;
  homeY: number;
  cardBg: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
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
      ghosts: Record<string, Phaser.GameObjects.Image> = {};
      glows: Record<string, Phaser.GameObjects.Graphics> = {};
      badges: Record<string, Phaser.GameObjects.Container> = {};
      targetRects: Record<string, Phaser.Geom.Rectangle> = {};
      trayOrder: BoneSpec[] = [
        AXIAL_BONES[0], // skull
        AXIAL_BONES[2], // sternum
        AXIAL_BONES[1], // ribs
        AXIAL_BONES[3], // vertebrae
      ];

      constructor() {
        super('AssemblyScene');
      }

      preload() {
        this.load.image('xray_torso', resolveAssetUri(XRAY_TORSO));
        this.load.image('bone_skull', resolveAssetUri(BONE_SKULL));
        this.load.image('bone_sternum', resolveAssetUri(BONE_STERNUM));
        this.load.image('bone_ribs', resolveAssetUri(BONE_RIBS));
        this.load.image('bone_vertebrae', resolveAssetUri(BONE_VERTEBRAE));
      }

      create() {
        // Left X-Ray Panel (65%)
        const leftPanel = this.add.graphics();
        leftPanel.fillStyle(0x0f1a38, 1);
        leftPanel.fillRoundedRect(14, 14, 548, 532, 20);
        leftPanel.lineStyle(2, 0x38bdf8, 0.35);
        leftPanel.strokeRoundedRect(14, 14, 548, 532, 20);

        // Subtle technical blueprint grid
        const grid = this.add.graphics();
        grid.lineStyle(1, 0x38bdf8, 0.08);
        for (let gx = 46; gx < 556; gx += 32) {
          grid.beginPath();
          grid.moveTo(gx, 58);
          grid.lineTo(gx, 540);
          grid.strokePath();
        }
        for (let gy = 58; gy < 544; gy += 32) {
          grid.beginPath();
          grid.moveTo(20, gy);
          grid.lineTo(556, gy);
          grid.strokePath();
        }

        // Panel header bar
        const leftHeader = this.add.graphics();
        leftHeader.fillStyle(0x162449, 0.92);
        leftHeader.fillRoundedRect(14, 14, 548, 44, { tl: 20, tr: 20, bl: 0, br: 0 });
        this.add
          .text(288, 36, 'AXIAL SKELETON X-RAY', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '13px',
            color: '#7DD3FC',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        // Glowing holographic torso silhouette
        const torso = this.add.image(288, 306, 'xray_torso');
        torso.setDisplaySize(415, 490);
        torso.setAlpha(0.88);
        torso.setDepth(0);

        // Ghost anatomical outlines and hit rects
        AXIAL_BONES.forEach((b) => {
          const glow = this.add.graphics();
          glow.setDepth(b.depth + 0.5);
          this.glows[b.id] = glow;

          const ghost = this.add.image(b.targetX, b.targetY, `bone_${b.id}`);
          ghost.setDisplaySize(b.displayW, b.displayH);
          ghost.setTint(0x38bdf8);
          ghost.setAlpha(0.24);
          ghost.setDepth(b.depth);
          this.ghosts[b.id] = ghost;

          this.targetRects[b.id] = new Phaser.Geom.Rectangle(
            b.targetX - b.hitW / 2,
            b.targetY - b.hitH / 2,
            b.hitW,
            b.hitH
          );
        });

        // Subtle anatomical guide labels
        const labelOffsets: Record<BoneSpec['id'], { x: number; y: number; text: string }> = {
          skull: { x: 288, y: 74, text: 'Skull' },
          sternum: { x: 288, y: 212, text: 'Sternum' },
          ribs: { x: 422, y: 300, text: 'Ribs' },
          vertebrae: { x: 422, y: 432, text: 'Vertebrae' },
        };
        (Object.keys(labelOffsets) as BoneSpec['id'][]).forEach((id) => {
          const cfg = labelOffsets[id];
          const pill = this.add.container(cfg.x, cfg.y).setDepth(6);
          const bg = this.add.graphics();
          const tw = cfg.text.length * 7.5 + 18;
          bg.fillStyle(0x0b1026, 0.78);
          bg.fillRoundedRect(-tw / 2, -11, tw, 22, 11);
          bg.lineStyle(1, 0x38bdf8, 0.4);
          bg.strokeRoundedRect(-tw / 2, -11, tw, 22, 11);
          const txt = this.add
            .text(0, 0, cfg.text, {
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '11px',
              color: '#C7D2FE',
              fontStyle: 'bold',
            })
            .setOrigin(0.5);
          pill.add([bg, txt]);
          this.badges[id] = pill;
        });

        // Right Bone Tray Panel (35%)
        const rightPanel = this.add.graphics();
        rightPanel.fillStyle(0x131b36, 0.96);
        rightPanel.fillRoundedRect(580, 14, 326, 532, 20);
        rightPanel.lineStyle(2, 0xffffff, 0.14);
        rightPanel.strokeRoundedRect(580, 14, 326, 532, 20);

        const rightHeader = this.add.graphics();
        rightHeader.fillStyle(0x1b254b, 0.96);
        rightHeader.fillRoundedRect(580, 14, 326, 44, { tl: 20, tr: 20, bl: 0, br: 0 });
        this.add
          .text(743, 36, 'BONE TRAY', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '13px',
            color: '#FBBF24',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        this.add
          .text(743, 76, 'Drag each bone onto its glowing X-ray spot', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '11px',
            color: '#94A3B8',
          })
          .setOrigin(0.5);

        // Build sleek horizontal Bone Tray cards
        this.trayOrder.forEach((b, idx) => {
          const homeX = 743;
          const homeY = 148 + idx * 102;
          const cardW = 282;
          const cardH = 84;

          const container = this.add.container(homeX, homeY) as DraggableTrayCard;
          container.boneId = b.id;
          container.homeX = homeX;
          container.homeY = homeY;
          container.setDepth(10);

          const cardBg = this.add.graphics();
          cardBg.fillStyle(0x1b254b, 1);
          cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
          cardBg.lineStyle(2, 0x38bdf8, 0.35);
          cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);

          const iconWell = this.add.graphics();
          iconWell.fillStyle(0x0b1026, 0.65);
          iconWell.fillRoundedRect(-cardW / 2 + 12, -30, 62, 60, 12);

          const sprite = this.add.image(-cardW / 2 + 43, 0, `bone_${b.id}`);
          const sScale = 52 / Math.max(b.displayW, b.displayH);
          sprite.setDisplaySize(b.displayW * sScale, b.displayH * sScale);

          const text = this.add
            .text(-cardW / 2 + 92, -9, b.label, {
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '19px',
              color: '#FFFFFF',
              fontStyle: 'bold',
            })
            .setOrigin(0, 0.5);

          const sub = this.add
            .text(-cardW / 2 + 92, 14, 'Drag to X-ray', {
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '11px',
              color: '#94A3B8',
            })
            .setOrigin(0, 0.5);

          container.add([cardBg, iconWell, sprite, text, sub]);
          container.cardBg = cardBg;
          container.sprite = sprite;
          container.setSize(cardW, cardH);
          container.setInteractive({ draggable: true, useHandCursor: true });
          this.input.setDraggable(container);
        });

        this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, obj: DraggableTrayCard) => {
          this.children.bringToTop(obj);
          obj.setScale(1.04);
          obj.cardBg.clear();
          obj.cardBg.fillStyle(0x1e2d5c, 1);
          obj.cardBg.fillRoundedRect(-141, -42, 282, 84, 16);
          obj.cardBg.lineStyle(3, 0x38bdf8, 1);
          obj.cardBg.strokeRoundedRect(-141, -42, 282, 84, 16);
        });

        this.input.on(
          'drag',
          (_pointer: Phaser.Input.Pointer, obj: DraggableTrayCard, dragX: number, dragY: number) => {
            obj.x = dragX;
            obj.y = dragY;
            // Highlight matching bone outline on hover
            const spec = AXIAL_BONES.find((b) => b.id === obj.boneId);
            const rect = this.targetRects[obj.boneId];
            if (spec && rect) {
              const inside = Phaser.Geom.Rectangle.Contains(rect, dragX, dragY);
              this.ghosts[obj.boneId].setAlpha(inside ? 0.72 : 0.24);
              this.ghosts[obj.boneId].setTint(inside ? 0x4ade80 : 0x38bdf8);
            }
          }
        );

        this.input.on('dragend', (_pointer: Phaser.Input.Pointer, obj: DraggableTrayCard) => {
          if (placedSet.has(obj.boneId)) return;
          const spec = AXIAL_BONES.find((b) => b.id === obj.boneId);
          const matchRect = this.targetRects[obj.boneId];
          if (!spec || !matchRect) return;

          // Check matching anatomical hitbox FIRST so chest bones (ribs & sternum) never conflict
          if (Phaser.Geom.Rectangle.Contains(matchRect, obj.x, obj.y)) {
            placedSet.add(obj.boneId);
            obj.destroy();

            const ghost = this.ghosts[spec.id];
            ghost.clearTint();
            ghost.setAlpha(1);
            ghost.setDepth(spec.depth + 0.2);

            // Emerald snap glow behind placed bone
            const glow = this.glows[spec.id];
            glow.clear();
            glow.fillStyle(0x4ade80, 0.22);
            glow.fillEllipse(spec.targetX, spec.targetY, spec.displayW + 24, spec.displayH + 20);
            glow.lineStyle(2.5, 0x4ade80, 0.85);
            glow.strokeRoundedRect(
              spec.targetX - spec.displayW / 2 - 6,
              spec.targetY - spec.displayH / 2 - 6,
              spec.displayW + 12,
              spec.displayH + 12,
              14
            );

            // Green check badge
            const badgeX = spec.targetX + spec.displayW / 2 + 2;
            const badgeY = spec.targetY - spec.displayH / 2 + 4;
            const checkCircle = this.add.circle(badgeX, badgeY, 13, 0x4ade80).setDepth(8);
            checkCircle.setStrokeStyle(2, 0xffffff);
            this.add
              .text(badgeX, badgeY, '✓', {
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: '14px',
                color: '#0B1026',
                fontStyle: 'bold',
              })
              .setOrigin(0.5)
              .setDepth(9);

            const nextPlaced = Array.from(placedSet);
            setPlacedIds(nextPlaced);
            setFeedback({ text: `✓ Placed ${spec.label}!`, tone: 'good' });
            if (nextPlaced.length === AXIAL_BONES.length) {
              recordAnatomyWeek(2, 3);
            }
          } else {
            this.ghosts[spec.id].setTint(0x38bdf8);
            this.ghosts[spec.id].setAlpha(0.24);
            this.tweens.add({
              targets: obj,
              x: obj.homeX,
              y: obj.homeY,
              scale: 1,
              duration: 180,
              ease: 'Power2',
            });
            obj.cardBg.clear();
            obj.cardBg.fillStyle(0x1b254b, 1);
            obj.cardBg.fillRoundedRect(-141, -42, 282, 84, 16);
            obj.cardBg.lineStyle(2, 0x38bdf8, 0.35);
            obj.cardBg.strokeRoundedRect(-141, -42, 282, 84, 16);

            if (obj.x < 560) {
              setFeedback({ text: `Hint for ${spec.label}: ${spec.hint}`, tone: 'hint' });
            }
          }
        });
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 920,
      height: 560,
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
      setFeedback({ text: 'Tap a bone card below first, then tap its X-ray spot.', tone: 'hint' });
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
      {/* Centered HUD Bar matching game frame width */}
      <View style={styles.hudOuter}>
        <View style={styles.hudCard}>
          <View style={styles.hudGroup}>
            <Text style={styles.hudCounter}>
              Assembled: {placedCount} / {AXIAL_BONES.length}
            </Text>
            <View style={styles.starsRow}>
              {[1, 2, 3].map((n) => (
                <Text
                  key={n}
                  style={[
                    styles.starGlyph,
                    isComplete || placedCount >= n + 1 ? styles.starEarned : styles.starEmpty,
                  ]}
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
      </View>

      {showHint ? (
        <View style={styles.bannerOuter}>
          <View style={styles.hintBanner}>
            <Text style={styles.hintBannerText}>
              Next bone ({nextUnplacedBone?.label ?? 'Done'}): {hintText}
            </Text>
          </View>
        </View>
      ) : feedback ? (
        <View style={styles.bannerOuter}>
          <View
            style={[
              styles.feedbackBanner,
              feedback.tone === 'good' ? styles.feedbackGood : styles.feedbackHint,
            ]}
          >
            <Text style={styles.feedbackText}>{feedback.text}</Text>
          </View>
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
            <View style={styles.nativeXrayPanel}>
              <Image source={XRAY_TORSO} style={styles.nativeTorso} resizeMode="contain" />
              <TouchableOpacity
                style={[styles.nativeSlot, styles.nativeSkullSlot, placedIds.includes('skull') && styles.nativeSlotPlaced]}
                onPress={() => handleNativeZoneTap('skull')}
              >
                <Image
                  source={BONE_SKULL}
                  style={[styles.nativeBoneImg, !placedIds.includes('skull') && styles.nativeGhostImg]}
                  resizeMode="contain"
                />
                <Text style={styles.nativeSlotText}>
                  {placedIds.includes('skull') ? '✓ Skull' : 'Skull'}
                </Text>
              </TouchableOpacity>
              <View style={styles.nativeChestRow}>
                <TouchableOpacity
                  style={[styles.nativeSlot, styles.nativeChestSlot, placedIds.includes('sternum') && styles.nativeSlotPlaced]}
                  onPress={() => handleNativeZoneTap('sternum')}
                >
                  <Image
                    source={BONE_STERNUM}
                    style={[styles.nativeBoneImg, !placedIds.includes('sternum') && styles.nativeGhostImg]}
                    resizeMode="contain"
                  />
                  <Text style={styles.nativeSlotText}>
                    {placedIds.includes('sternum') ? '✓ Sternum' : 'Sternum'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.nativeSlot, styles.nativeChestSlot, placedIds.includes('ribs') && styles.nativeSlotPlaced]}
                  onPress={() => handleNativeZoneTap('ribs')}
                >
                  <Image
                    source={BONE_RIBS}
                    style={[styles.nativeBoneImg, !placedIds.includes('ribs') && styles.nativeGhostImg]}
                    resizeMode="contain"
                  />
                  <Text style={styles.nativeSlotText}>
                    {placedIds.includes('ribs') ? '✓ Ribs' : 'Ribs'}
                  </Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.nativeSlot, styles.nativeSpineSlot, placedIds.includes('vertebrae') && styles.nativeSlotPlaced]}
                onPress={() => handleNativeZoneTap('vertebrae')}
              >
                <Image
                  source={BONE_VERTEBRAE}
                  style={[styles.nativeBoneImg, !placedIds.includes('vertebrae') && styles.nativeGhostImg]}
                  resizeMode="contain"
                />
                <Text style={styles.nativeSlotText}>
                  {placedIds.includes('vertebrae') ? '✓ Vertebrae' : 'Vertebrae'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.nativeTray}>
              {AXIAL_BONES.filter((b) => !placedIds.includes(b.id)).map((b) => (
                <TouchableOpacity
                  key={b.id}
                  style={[
                    styles.nativeBoneCard,
                    selectedBone === b.id && styles.nativeBoneSelected,
                  ]}
                  onPress={() => setSelectedBone(selectedBone === b.id ? null : b.id)}
                >
                  <Image source={b.asset} style={styles.nativeTrayThumb} resizeMode="contain" />
                  <Text style={styles.nativeBoneText}>{b.label}</Text>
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
                You correctly assembled the Skull, Sternum, Ribs, and Vertebrae!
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
  hudOuter: {
    width: '100%',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    alignItems: 'center',
  },
  hudCard: {
    maxWidth: 960,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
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
  bannerOuter: {
    width: '100%',
    paddingHorizontal: SPACING.lg,
    paddingTop: 6,
    alignItems: 'center',
  },
  hintBanner: {
    maxWidth: 960,
    width: '100%',
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  hintBannerText: { color: COLORS.goldLight, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  feedbackBanner: {
    maxWidth: 960,
    width: '100%',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  feedbackGood: { backgroundColor: 'rgba(74, 222, 128, 0.14)', borderColor: COLORS.success },
  feedbackHint: { backgroundColor: 'rgba(251, 191, 36, 0.14)', borderColor: COLORS.gold },
  feedbackText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  canvasContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  nativeBoard: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    padding: SPACING.md,
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  nativeXrayPanel: {
    flex: 1,
    backgroundColor: '#0F1A38',
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    position: 'relative',
    overflow: 'hidden',
  },
  nativeTorso: { position: 'absolute', width: '92%', height: '94%', opacity: 0.38 },
  nativeChestRow: { flexDirection: 'row', gap: SPACING.md, width: '100%', justifyContent: 'center' },
  nativeSlot: {
    backgroundColor: 'rgba(11, 16, 38, 0.7)',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(56, 189, 248, 0.6)',
    borderRadius: RADII.md,
    padding: SPACING.sm,
    alignItems: 'center',
    minWidth: 112,
    gap: 2,
  },
  nativeSkullSlot: { minWidth: 120 },
  nativeChestSlot: { flex: 1 },
  nativeSpineSlot: { minWidth: 132 },
  nativeSlotPlaced: {
    borderStyle: 'solid',
    borderColor: COLORS.success,
    backgroundColor: 'rgba(74, 222, 128, 0.16)',
  },
  nativeBoneImg: { width: 52, height: 52 },
  nativeGhostImg: { opacity: 0.38 },
  nativeSlotText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
  nativeTray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  nativeBoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1.5,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADII.md,
  },
  nativeBoneSelected: { borderColor: COLORS.success, transform: [{ scale: 1.04 }] },
  nativeTrayThumb: { width: 32, height: 32 },
  nativeBoneText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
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
