import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Platform, TouchableOpacity } from 'react-native';
import Phaser from 'phaser';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';

interface SystemConfig {
  key: 'cardiac' | 'smooth' | 'skeletal';
  val: number;
  decayPerSec: number;
  label: string;
  role: string;
  color: number;
  hex: string;
  icon: string;
}

const SURVIVE_SECONDS = 30;
const PUMP_COST = 8;
const PUMP_GAIN = 18;
const ENERGY_REGEN_PER_SEC = 12;

const INITIAL_SYSTEMS: SystemConfig[] = [
  { key: 'cardiac', val: 100, decayPerSec: 6.5, label: 'Cardiac Muscle', role: 'Heart Rate Pump', color: 0xff6b6b, hex: '#FF6B6B', icon: '❤️' },
  { key: 'smooth', val: 100, decayPerSec: 4.5, label: 'Smooth Muscle', role: 'Auto Digestion', color: 0x4ade80, hex: '#4ADE80', icon: '🍽️' },
  { key: 'skeletal', val: 100, decayPerSec: 7.5, label: 'Skeletal Muscle', role: 'Body Movement', color: 0x38bdf8, hex: '#38BDF8', icon: '🏃' },
];

const AnatomySystemOperatorScreen = ({ navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);

  const [runKey, setRunKey] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(SURVIVE_SECONDS);
  const [energy, setEnergy] = useState(100);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const [nativeVals, setNativeVals] = useState<Record<string, number>>({
    cardiac: 100,
    smooth: 100,
    skeletal: 100,
  });

  const handleReset = () => {
    setSecondsLeft(SURVIVE_SECONDS);
    setEnergy(100);
    setStatus('playing');
    setNativeVals({ cardiac: 100, smooth: 100, skeletal: 100 });
    setRunKey((k) => k + 1);
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    class OperatorScene extends Phaser.Scene {
      systems: Record<string, SystemConfig> = {};
      bars: Record<string, Phaser.GameObjects.Rectangle> = {};
      valTexts: Record<string, Phaser.GameObjects.Text> = {};
      energyVal = 100;
      energyBar!: Phaser.GameObjects.Rectangle;
      elapsedSec = 0;
      lastReportedSec = SURVIVE_SECONDS;
      ended = false;

      constructor() {
        super('OperatorScene');
      }

      create() {
        // Console backdrop panel
        const leftPanel = this.add.graphics();
        leftPanel.fillStyle(0x0f1a38, 1);
        leftPanel.fillRoundedRect(14, 14, 596, 492, 20);
        leftPanel.lineStyle(2, 0x38bdf8, 0.3);
        leftPanel.strokeRoundedRect(14, 14, 596, 492, 20);

        const rightPanel = this.add.graphics();
        rightPanel.fillStyle(0x131b36, 0.96);
        rightPanel.fillRoundedRect(628, 14, 218, 492, 20);
        rightPanel.lineStyle(2, 0xfbbf24, 0.35);
        rightPanel.strokeRoundedRect(628, 14, 218, 492, 20);

        this.add
          .text(312, 42, 'BIO-CONTROL CONSOLE  •  KEEP ALL 3 MUSCLES ACTIVE', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '12px',
            color: '#7DD3FC',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        this.systems = {};
        this.bars = {};
        this.valTexts = {};
        this.energyVal = 100;
        this.elapsedSec = 0;
        this.lastReportedSec = SURVIVE_SECONDS;
        this.ended = false;

        INITIAL_SYSTEMS.forEach((cfg, idx) => {
          this.systems[cfg.key] = { ...cfg };
          const cy = 128 + idx * 132;

          const card = this.add.graphics();
          card.fillStyle(0x1b254b, 0.92);
          card.fillRoundedRect(38, cy - 48, 548, 108, 16);
          card.lineStyle(2, cfg.color, 0.45);
          card.strokeRoundedRect(38, cy - 48, 548, 108, 16);

          // Icon well
          const well = this.add.circle(86, cy + 6, 26, cfg.color, 0.22).setStrokeStyle(2, cfg.color);
          this.tweens.add({ targets: well, scale: 1.08, duration: 750 + idx * 180, yoyo: true, repeat: -1 });
          this.add.text(86, cy + 6, cfg.icon, { fontSize: '24px' }).setOrigin(0.5);

          this.add.text(128, cy - 26, cfg.label, {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '18px',
            color: '#FFFFFF',
            fontStyle: 'bold',
          });
          this.add.text(128, cy - 3, cfg.role, {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '12px',
            color: '#94A3B8',
          });

          const pctTxt = this.add
            .text(448, cy - 22, '100%', {
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '16px',
              color: cfg.hex,
              fontStyle: 'bold',
            })
            .setOrigin(1, 0);
          this.valTexts[cfg.key] = pctTxt;

          // Rounded track + live fill
          this.add.rectangle(128, cy + 20, 320, 22, 0x0b1026).setOrigin(0, 0).setStrokeStyle(1, 0x475569);
          const fill = this.add.rectangle(130, cy + 22, 316, 18, cfg.color).setOrigin(0, 0);
          this.bars[cfg.key] = fill;

          // Tactile circular PUMP pad
          const btn = this.add.circle(522, cy + 6, 36, cfg.color).setInteractive({ useHandCursor: true });
          btn.setStrokeStyle(3, 0xffffff);
          this.add
            .text(522, cy + 6, 'PUMP', {
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: '13px',
              color: '#0B1026',
              fontStyle: 'bold',
            })
            .setOrigin(0.5);

          btn.on('pointerdown', () => {
            if (this.ended || this.energyVal < PUMP_COST) return;
            this.energyVal = Math.max(0, this.energyVal - PUMP_COST);
            this.systems[cfg.key].val = Math.min(100, this.systems[cfg.key].val + PUMP_GAIN);
            setEnergy(Math.round(this.energyVal));
            this.tweens.add({ targets: btn, scale: 1.15, duration: 70, yoyo: true });
            const ripple = this.add.circle(522, cy + 6, 36, cfg.color, 0.45);
            this.tweens.add({ targets: ripple, scale: 1.55, alpha: 0, duration: 240, onComplete: () => ripple.destroy() });
          });
        });

        // Right ATP Energy Core
        this.add
          .text(737, 46, 'ATP ENERGY CORE', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '13px',
            color: '#FBBF24',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        this.add.rectangle(737, 94, 52, 260, 0x0b1026).setOrigin(0.5, 0).setStrokeStyle(2, 0x475569);
        this.energyBar = this.add.rectangle(737, 352, 46, 254, 0xfbbf24).setOrigin(0.5, 1);

        this.add
          .text(737, 376, 'Pump Cost: 8 ATP', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '11px',
            color: '#94A3B8',
          })
          .setOrigin(0.5);

        const rechargeBtn = this.add
          .rectangle(737, 434, 174, 52, 0xfbbf24)
          .setInteractive({ useHandCursor: true });
        rechargeBtn.setStrokeStyle(2, 0xffffff);
        this.add
          .text(737, 434, '⚡ RECHARGE (+25)', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '14px',
            color: '#0B1026',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);

        rechargeBtn.on('pointerdown', () => {
          if (this.ended) return;
          this.energyVal = Math.min(100, this.energyVal + 25);
          setEnergy(Math.round(this.energyVal));
          this.tweens.add({ targets: rechargeBtn, scale: 1.07, duration: 70, yoyo: true });
        });
      }

      update(_time: number, delta: number) {
        if (this.ended) return;
        const dt = Math.min(delta / 1000, 0.1);
        this.elapsedSec += dt;

        const remaining = Math.max(0, Math.ceil(SURVIVE_SECONDS - this.elapsedSec));
        if (remaining !== this.lastReportedSec) {
          this.lastReportedSec = remaining;
          setSecondsLeft(remaining);
          setEnergy(Math.round(this.energyVal));
        }

        if (this.elapsedSec >= SURVIVE_SECONDS) {
          this.ended = true;
          setSecondsLeft(0);
          setStatus('won');
          recordAnatomyWeek(3, 3);
          return;
        }

        this.energyVal = Math.min(100, this.energyVal + ENERGY_REGEN_PER_SEC * dt);
        this.energyBar.height = Math.max(2, (this.energyVal / 100) * 254);

        let anyDead = false;
        Object.keys(this.systems).forEach((key) => {
          const sys = this.systems[key];
          sys.val = Math.max(0, sys.val - sys.decayPerSec * dt);
          if (sys.val <= 0) anyDead = true;
          this.bars[key].width = (sys.val / 100) * 316;
          this.bars[key].setFillStyle(sys.val < 30 ? 0xf87171 : sys.color);
          this.valTexts[key].setText(`${Math.round(sys.val)}%`);
        });

        if (anyDead) {
          this.ended = true;
          setStatus('lost');
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 860,
      height: 520,
      parent: 'phaser-operator-container',
      backgroundColor: COLORS.bgPrimary,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: OperatorScene,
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
      setSecondsLeft((prev) => {
        const next = Math.max(0, Number((prev - 0.1).toFixed(1)));
        if (next <= 0) {
          setStatus('won');
          recordAnatomyWeek(3, 3);
        }
        return next;
      });
      setEnergy((e) => Math.min(100, e + ENERGY_REGEN_PER_SEC * 0.1));
      setNativeVals((prev) => {
        const next = { ...prev };
        let anyDead = false;
        INITIAL_SYSTEMS.forEach((sys) => {
          next[sys.key] = Math.max(0, prev[sys.key] - sys.decayPerSec * 0.1);
          if (next[sys.key] <= 0) anyDead = true;
        });
        if (anyDead) setStatus('lost');
        return next;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [status, recordAnatomyWeek]);

  const handleNativePump = (key: string) => {
    if (status !== 'playing' || energy < PUMP_COST) return;
    setEnergy((e) => Math.max(0, e - PUMP_COST));
    setNativeVals((prev) => ({ ...prev, [key]: Math.min(100, prev[key] + PUMP_GAIN) }));
  };

  const handleNativeRecharge = () => {
    if (status !== 'playing') return;
    setEnergy((e) => Math.min(100, e + 25));
  };

  return (
    <View style={styles.container}>
      <View style={styles.hudOuter}>
        <View style={styles.hudCard}>
          <View style={styles.statsRow}>
            <Text style={styles.hudTimer}>
              ⏱️ Survive: {Math.ceil(secondsLeft)}s / {SURVIVE_SECONDS}s
            </Text>
            <Text style={styles.hudEnergy}>⚡ Energy: {Math.round(energy)}%</Text>
          </View>
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>↺ Reset</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.canvasContainer}>
        {Platform.OS === 'web' ? (
          <div
            key={runKey}
            id="phaser-operator-container"
            style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          />
        ) : (
          <View style={styles.nativePanel}>
            <Text style={styles.nativeSubtitle}>Tap PUMP on each muscle system to keep it alive!</Text>
            {INITIAL_SYSTEMS.map((sys) => {
              const val = Math.round(nativeVals[sys.key] ?? 0);
              return (
                <View key={sys.key} style={styles.nativeRow}>
                  <View style={styles.nativeRowInfo}>
                    <Text style={styles.nativeRowLabel}>
                      {sys.icon} {sys.label} ({val}%)
                    </Text>
                    <View style={styles.nativeTrack}>
                      <View
                        style={[
                          styles.nativeFill,
                          { width: `${val}%`, backgroundColor: val < 30 ? COLORS.danger : sys.hex },
                        ]}
                      />
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[styles.nativePumpBtn, { backgroundColor: sys.hex }]}
                    onPress={() => handleNativePump(sys.key)}
                  >
                    <Text style={styles.nativePumpText}>PUMP</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
            <TouchableOpacity style={styles.nativeRechargeBtn} onPress={handleNativeRecharge}>
              <Text style={styles.nativeRechargeText}>⚡ RECHARGE (+25 Energy)</Text>
            </TouchableOpacity>
          </View>
        )}

        {status !== 'playing' ? (
          <View style={styles.overlay}>
            <View style={[styles.overlayCard, status === 'won' ? styles.winCard : styles.loseCard]}>
              <Text style={styles.overlayStars}>{status === 'won' ? '★★★' : '💪'}</Text>
              <Text style={styles.overlayTitle}>
                {status === 'won' ? 'Systems Stabilized!' : 'System Failure!'}
              </Text>
              <Text style={styles.overlayDesc}>
                {status === 'won'
                  ? 'You kept Cardiac, Smooth, and Skeletal muscles running for 30 full seconds!'
                  : 'One muscle system dropped to 0%. Balance your Energy and try again!'}
              </Text>
              <View style={styles.overlayBtns}>
                <TouchableOpacity style={styles.btnSecondary} onPress={handleReset}>
                  <Text style={styles.btnSecondaryText}>Play Again</Text>
                </TouchableOpacity>
                {status === 'won' ? (
                  <TouchableOpacity
                    style={styles.btnPrimary}
                    onPress={() => navigation?.replace('AnatomyWeek', { week: 4 })}
                  >
                    <Text style={styles.btnPrimaryText}>Next Week →</Text>
                  </TouchableOpacity>
                ) : null}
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
  hudTimer: { color: COLORS.astronomy, fontSize: 15, fontWeight: '900' },
  hudEnergy: { color: COLORS.gold, fontSize: 15, fontWeight: '900' },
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
  nativePanel: { width: '100%', maxWidth: 500, padding: SPACING.xl, gap: SPACING.lg },
  nativeSubtitle: { color: COLORS.textSecondary, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  nativeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  nativeRowInfo: { flex: 1, gap: 8 },
  nativeRowLabel: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  nativeTrack: { height: 14, backgroundColor: '#1E293B', borderRadius: RADII.pill, overflow: 'hidden' },
  nativeFill: { height: '100%', borderRadius: RADII.pill },
  nativePumpBtn: { paddingHorizontal: SPACING.lg, paddingVertical: 14, borderRadius: RADII.md },
  nativePumpText: { color: COLORS.textInverse, fontWeight: '900', fontSize: 13 },
  nativeRechargeBtn: {
    backgroundColor: COLORS.gold,
    paddingVertical: 14,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  nativeRechargeText: { color: COLORS.textInverse, fontSize: 15, fontWeight: '900' },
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
    padding: SPACING.xxl,
    maxWidth: 420,
    width: '100%',
    alignItems: 'center',
    gap: SPACING.md,
  },
  winCard: { borderColor: COLORS.success },
  loseCard: { borderColor: COLORS.danger },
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

export default AnatomySystemOperatorScreen;
