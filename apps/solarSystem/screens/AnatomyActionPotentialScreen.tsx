import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Platform, TouchableOpacity } from 'react-native';
import Phaser from 'phaser';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';

interface NodeItem {
  x: number;
  obj: Phaser.GameObjects.Arc;
  active: boolean;
}

interface PulseArc extends Phaser.GameObjects.Arc {
  body: Phaser.Physics.Arcade.Body;
}

const TARGET_SCORE = 900;
const NODE_XS = [250, 445, 640];
const HIT_RADIUS = 44;
const NATIVE_NODE_PCTS = [25, 50, 75];

const AnatomyActionPotentialScreen = ({ navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);

  const [runKey, setRunKey] = useState(0);
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [feedback, setFeedback] = useState<string>('Tap when the pulse hits a yellow Na+ gate!');
  const [status, setStatus] = useState<'playing' | 'won'>('playing');

  const [pulsePct, setPulsePct] = useState(0);
  const [nativeActive, setNativeActive] = useState<boolean[]>([true, true, true]);
  const speedRef = useRef(1.1);

  const handleReset = () => {
    setScore(0);
    setWave(1);
    setFeedback('Tap when the pulse hits a yellow Na+ gate!');
    setStatus('playing');
    setPulsePct(0);
    setNativeActive([true, true, true]);
    speedRef.current = 1.1;
    setRunKey((k) => k + 1);
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    let currentScore = 0;
    let currentWave = 1;
    let ended = false;

    class ActionScene extends Phaser.Scene {
      axonY = 264;
      nodeObjects: NodeItem[] = [];
      pulse!: PulseArc;
      trailDots: Phaser.GameObjects.Arc[] = [];

      constructor() {
        super('ActionScene');
      }

      create() {
        const panel = this.add.graphics();
        panel.fillStyle(0x0f1a38, 1);
        panel.fillRoundedRect(14, 14, 832, 472, 20);
        panel.lineStyle(2, 0xa78bfa, 0.38);
        panel.strokeRoundedRect(14, 14, 832, 472, 20);

        this.add
          .text(430, 50, 'Tap anywhere when the cyan nerve pulse crosses a glowing Na+ Ion Channel gate!', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '14px',
            color: '#C7D2FE',
          })
          .setOrigin(0.5);

        // Dendrites + Soma Neuron Body on the left
        const soma = this.add.graphics();
        soma.lineStyle(4, 0x8b5cf6, 0.75);
        soma.beginPath();
        soma.moveTo(46, 190); soma.lineTo(92, this.axonY);
        soma.moveTo(32, 240); soma.lineTo(92, this.axonY);
        soma.moveTo(38, 305); soma.lineTo(92, this.axonY);
        soma.moveTo(62, 345); soma.lineTo(92, this.axonY);
        soma.strokePath();
        soma.fillStyle(0x6d28d9, 0.9);
        soma.fillCircle(94, this.axonY, 34);
        soma.lineStyle(3, 0xc4b5fd);
        soma.strokeCircle(94, this.axonY, 34);
        this.add
          .text(94, this.axonY + 56, 'SOMA', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '11px',
            color: '#C4B5FD',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        // Synaptic terminal on right
        const termGlow = this.add.circle(780, this.axonY, 38, 0x22d3ee, 0.16);
        this.tweens.add({ targets: termGlow, scale: 1.25, alpha: 0.3, duration: 900, yoyo: true, repeat: -1 });
        this.add.circle(780, this.axonY, 24, 0x0891b2).setStrokeStyle(3, 0x67e8f9);
        this.add
          .text(780, this.axonY + 46, 'SYNAPSE', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '11px',
            color: '#67E8F9',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        // Axon core wire
        this.add.rectangle(437, this.axonY, 680, 14, 0x1e293b).setStrokeStyle(1.5, 0x38bdf8, 0.55);
        this.add.rectangle(437, this.axonY, 680, 4, 0x38bdf8, 0.75);

        // Insulating Myelin Sheath sleeves between nodes
        const sheaths = [
          { x: 174, w: 72 },
          { x: 348, w: 102 },
          { x: 542, w: 102 },
          { x: 716, w: 68 },
        ];
        sheaths.forEach((s) => {
          const g = this.add.graphics();
          g.fillStyle(0x4c1d95, 0.65);
          g.fillRoundedRect(s.x - s.w / 2, this.axonY - 22, s.w, 44, 18);
          g.lineStyle(2, 0xc4b5fd, 0.45);
          g.strokeRoundedRect(s.x - s.w / 2, this.axonY - 22, s.w, 44, 18);
        });
        this.add
          .text(348, this.axonY + 44, 'MYELIN SHEATH', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '10px',
            color: '#94A3B8',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        // Nodes of Ranvier (Na+ Ion Channel Gates)
        this.nodeObjects = NODE_XS.map((x) => {
          const ring = this.add.circle(x, this.axonY, HIT_RADIUS, 0xfbbf24, 0.08);
          ring.setStrokeStyle(2, 0xfbbf24, 0.4);
          this.tweens.add({ targets: ring, scale: 1.12, alpha: 0.25, duration: 800, yoyo: true, repeat: -1 });
          const node = this.add.circle(x, this.axonY, 22, 0xfbbf24).setStrokeStyle(3, 0xffffff);
          this.add
            .text(x, this.axonY - 62, 'Na+ GATE', {
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '12px',
              color: '#FDE68A',
              fontStyle: 'bold',
            })
            .setOrigin(0.5);
          return { x, obj: node, active: true };
        });

        // Comet trail dots behind pulse
        this.trailDots = Array.from({ length: 5 }).map((_, i) =>
          this.add.circle(94, this.axonY, Math.max(4, 13 - i * 2), 0x22d3ee, 0.42 - i * 0.08)
        );

        this.pulse = this.add.circle(94, this.axonY, 16, 0x22d3ee).setStrokeStyle(3, 0xffffff) as unknown as PulseArc;
        this.physics.add.existing(this.pulse);
        this.pulse.body.setVelocityX(148);

        this.input.on('pointerdown', () => {
          if (ended) return;
          let hit = false;
          this.nodeObjects.forEach((node) => {
            if (node.active && Math.abs(this.pulse.x - node.x) <= HIT_RADIUS) {
              node.active = false;
              node.obj.setFillStyle(0x4ade80);
              currentScore += 100;
              setScore(currentScore);
              setFeedback('⚡ Perfect ion channel fire! +100');
              this.pulse.body.setVelocityX(Math.min(340, this.pulse.body.velocity.x + 28));

              // Electric spark burst
              for (let s = 0; s < 8; s++) {
                const ang = (s / 8) * Math.PI * 2;
                const spark = this.add.circle(node.x, this.axonY, 5, s % 2 === 0 ? 0x4ade80 : 0x22d3ee);
                this.tweens.add({
                  targets: spark,
                  x: node.x + Math.cos(ang) * 58,
                  y: this.axonY + Math.sin(ang) * 58,
                  alpha: 0,
                  scale: 0.4,
                  duration: 320,
                  onComplete: () => spark.destroy(),
                });
              }
              hit = true;

              if (currentScore >= TARGET_SCORE) {
                ended = true;
                this.pulse.body.setVelocityX(0);
                setStatus('won');
                recordAnatomyWeek(4, 3);
              }
            }
          });

          if (!hit) {
            setFeedback('Too early or too late! Watch the cyan pulse closely.');
            this.pulse.body.setVelocityX(Math.max(120, this.pulse.body.velocity.x - 25));
            this.cameras.main.shake(90, 0.007);
          }
        });
      }

      update() {
        if (ended) return;
        this.trailDots.forEach((dot, i) => {
          dot.x = Math.max(94, this.pulse.x - (i + 1) * 14);
          dot.y = this.axonY;
        });

        if (this.pulse.x > 780) {
          this.pulse.x = 94;
          currentWave = Math.min(3, Math.floor(currentScore / 300) + 1);
          setWave(currentWave);
          this.pulse.body.setVelocityX(148 + currentScore * 0.14);
          this.nodeObjects.forEach((node) => {
            node.active = true;
            node.obj.setFillStyle(0xfbbf24);
          });
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 860,
      height: 500,
      parent: 'phaser-action-container',
      backgroundColor: COLORS.bgPrimary,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: { default: 'arcade' },
      scene: ActionScene,
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, [runKey, recordAnatomyWeek]);

  useEffect(() => {
    if (Platform.OS === 'web' || status !== 'playing') return;
    const timer = setInterval(() => {
      setPulsePct((prev) => {
        const next = prev + speedRef.current;
        if (next >= 100) {
          setNativeActive([true, true, true]);
          setWave((w) => Math.min(3, Math.floor(score / 300) + 1 || w));
          return 0;
        }
        return next;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [status, score]);

  const handleNativeFire = () => {
    if (status !== 'playing') return;
    let hitIndex = -1;
    NATIVE_NODE_PCTS.forEach((pct, idx) => {
      if (nativeActive[idx] && Math.abs(pulsePct - pct) <= 9) hitIndex = idx;
    });

    if (hitIndex !== -1) {
      const nextActive = [...nativeActive];
      nextActive[hitIndex] = false;
      setNativeActive(nextActive);
      speedRef.current = Math.min(2.2, speedRef.current + 0.12);
      setScore((prev) => {
        const updated = prev + 100;
        setWave(Math.min(3, Math.floor(updated / 300) + 1));
        if (updated >= TARGET_SCORE) {
          setStatus('won');
          recordAnatomyWeek(4, 3);
        }
        return updated;
      });
      setFeedback('⚡ Perfect ion channel fire! +100');
    } else {
      setFeedback('Missed! Wait until the cyan pulse crosses a yellow Na+ gate.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.hudOuter}>
        <View style={styles.hudCard}>
          <View style={styles.statsRow}>
            <Text style={styles.hudScore}>
              ⚡ Score: {score}/{TARGET_SCORE}
            </Text>
            <Text style={styles.hudWave}>Wave: {wave}/3</Text>
          </View>
          <View style={styles.rightHud}>
            <Text style={styles.feedbackBadge} numberOfLines={1}>
              {feedback}
            </Text>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetBtnText}>↺ Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.canvasContainer}>
        {Platform.OS === 'web' ? (
          <div
            key={runKey}
            id="phaser-action-container"
            style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          />
        ) : (
          <View style={styles.nativeContainer}>
            <Text style={styles.nativeTitle}>Watch the signal travel down the axon!</Text>
            <View style={styles.axonTrack}>
              <View style={styles.axonCore} />
              {NATIVE_NODE_PCTS.map((pct, idx) => (
                <View
                  key={pct}
                  style={[
                    styles.nativeNode,
                    { left: `${pct}%` },
                    !nativeActive[idx] && styles.nativeNodeHit,
                  ]}
                >
                  <Text style={styles.nativeNodeLabel}>Na+</Text>
                </View>
              ))}
              <View style={[styles.nativePulse, { left: `${pulsePct}%` }]} />
            </View>
            <TouchableOpacity style={styles.fireBtn} onPress={handleNativeFire} activeOpacity={0.8}>
              <Text style={styles.fireBtnText}>⚡ FIRE ION CHANNEL</Text>
            </TouchableOpacity>
          </View>
        )}

        {status === 'won' ? (
          <View style={styles.overlay}>
            <View style={styles.overlayCard}>
              <Text style={styles.overlayStars}>★★★</Text>
              <Text style={styles.overlayTitle}>Signal Delivered!</Text>
              <Text style={styles.overlayDesc}>
                You fired {TARGET_SCORE} points of electrical nerve signals down the axon!
              </Text>
              <View style={styles.overlayBtns}>
                <TouchableOpacity style={styles.btnSecondary} onPress={handleReset}>
                  <Text style={styles.btnSecondaryText}>Play Again</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnPrimary}
                  onPress={() => navigation?.replace('AnatomyWeek', { week: 5 })}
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
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  hudScore: { color: '#22D3EE', fontSize: 15, fontWeight: '900' },
  hudWave: { color: COLORS.gold, fontSize: 15, fontWeight: '900' },
  rightHud: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexShrink: 1 },
  feedbackBadge: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: COLORS.bgSurfaceElevated,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  resetBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  resetBtnText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  canvasContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  nativeContainer: {
    width: '100%',
    maxWidth: 500,
    padding: SPACING.xl,
    gap: SPACING.xxl,
    alignItems: 'center',
  },
  nativeTitle: { color: COLORS.textSecondary, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  axonTrack: { width: '100%', height: 76, justifyContent: 'center', position: 'relative' },
  axonCore: {
    height: 12,
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.astronomy,
  },
  nativeNode: {
    position: 'absolute',
    marginLeft: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.gold,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nativeNodeHit: { backgroundColor: COLORS.success },
  nativeNodeLabel: { color: COLORS.textInverse, fontSize: 11, fontWeight: '900' },
  nativePulse: {
    position: 'absolute',
    marginLeft: -15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#22D3EE',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  fireBtn: {
    backgroundColor: '#22D3EE',
    paddingHorizontal: SPACING.xxl,
    paddingVertical: 18,
    borderRadius: RADII.pill,
    width: '100%',
    alignItems: 'center',
  },
  fireBtnText: { color: COLORS.textInverse, fontSize: 18, fontWeight: '900' },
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

export default AnatomyActionPotentialScreen;
