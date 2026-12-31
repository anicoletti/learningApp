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
  color: number;
  hex: string;
  icon: string;
}

const SURVIVE_SECONDS = 30;
const PUMP_COST = 8;
const PUMP_GAIN = 18;
const ENERGY_REGEN_PER_SEC = 12;

const INITIAL_SYSTEMS: SystemConfig[] = [
  { key: 'cardiac', val: 100, decayPerSec: 6.5, label: 'Heart Rate (Cardiac)', color: 0xff6b6b, hex: '#FF6B6B', icon: '❤️' },
  { key: 'smooth', val: 100, decayPerSec: 4.5, label: 'Digestion (Smooth)', color: 0x4ade80, hex: '#4ADE80', icon: '🍽️' },
  { key: 'skeletal', val: 100, decayPerSec: 7.5, label: 'Movement (Skeletal)', color: 0x38bdf8, hex: '#38BDF8', icon: '🏃' },
];

const AnatomySystemOperatorScreen = ({ navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);

  const [runKey, setRunKey] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(SURVIVE_SECONDS);
  const [energy, setEnergy] = useState(100);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  // Native fallback state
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

  // Web Phaser game loop
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    class OperatorScene extends Phaser.Scene {
      systems: Record<string, SystemConfig> = {};
      bars: Record<string, Phaser.GameObjects.Rectangle> = {};
      energyVal = 100;
      energyBar!: Phaser.GameObjects.Rectangle;
      elapsedSec = 0;
      lastReportedSec = SURVIVE_SECONDS;
      ended = false;

      constructor() {
        super('OperatorScene');
      }

      create() {
        this.add
          .text(400, 34, 'Keep all 3 muscles above 0% for 30 seconds! Pumping costs 8 Energy.', {
            fontSize: '15px',
            color: '#C7D2FE',
          })
          .setOrigin(0.5);

        this.systems = {};
        this.bars = {};
        this.energyVal = 100;
        this.elapsedSec = 0;
        this.lastReportedSec = SURVIVE_SECONDS;
        this.ended = false;

        let startY = 105;
        INITIAL_SYSTEMS.forEach((cfg) => {
          this.systems[cfg.key] = { ...cfg };

          this.add.text(55, startY, `${cfg.label}`, { fontSize: '19px', color: '#FFFFFF', fontStyle: 'bold' });
          this.add.rectangle(55, startY + 32, 330, 26, 0x1e293b).setOrigin(0, 0).setStrokeStyle(1, 0x475569);
          const fill = this.add.rectangle(55, startY + 32, 330, 26, cfg.color).setOrigin(0, 0);
          this.bars[cfg.key] = fill;

          const btn = this.add.circle(465, startY + 42, 34, cfg.color).setInteractive({ useHandCursor: true });
          btn.setStrokeStyle(3, 0xffffff);
          this.add.text(465, startY + 42, 'PUMP', { fontSize: '13px', color: '#0B1026', fontStyle: 'bold' }).setOrigin(0.5);

          btn.on('pointerdown', () => {
            if (this.ended || this.energyVal < PUMP_COST) return;
            this.energyVal = Math.max(0, this.energyVal - PUMP_COST);
            this.systems[cfg.key].val = Math.min(100, this.systems[cfg.key].val + PUMP_GAIN);
            setEnergy(Math.round(this.energyVal));
            this.tweens.add({ targets: btn, scale: 1.16, duration: 60, yoyo: true });
          });

          startY += 120;
        });

        // Energy bar + Recharge button on the right
        this.add
          .text(655, 100, 'ENERGY', { fontSize: '16px', color: '#FBBF24', fontStyle: 'bold' })
          .setOrigin(0.5);
        this.add.rectangle(655, 126, 36, 220, 0x1e293b).setOrigin(0.5, 0).setStrokeStyle(1, 0x475569);
        this.energyBar = this.add.rectangle(655, 346, 32, 216, 0xfbbf24).setOrigin(0.5, 1);

        const rechargeBtn = this.add
          .rectangle(655, 398, 175, 52, 0xfbbf24)
          .setInteractive({ useHandCursor: true });
        rechargeBtn.setStrokeStyle(2, 0xffffff);
        this.add
          .text(655, 398, 'RECHARGE (+25)', { fontSize: '15px', color: '#0B1026', fontStyle: 'bold' })
          .setOrigin(0.5);

        rechargeBtn.on('pointerdown', () => {
          if (this.ended) return;
          this.energyVal = Math.min(100, this.energyVal + 25);
          setEnergy(Math.round(this.energyVal));
          this.tweens.add({ targets: rechargeBtn, scale: 1.08, duration: 60, yoyo: true });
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
        this.energyBar.height = Math.max(2, (this.energyVal / 100) * 216);

        let anyDead = false;
        Object.keys(this.systems).forEach((key) => {
          const sys = this.systems[key];
          sys.val = Math.max(0, sys.val - sys.decayPerSec * dt);
          if (sys.val <= 0) anyDead = true;
          this.bars[key].width = (sys.val / 100) * 330;
        });

        if (anyDead) {
          this.ended = true;
          setStatus('lost');
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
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

  // Native Android 100ms loop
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
      <View style={styles.hudBar}>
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
                      <View style={[styles.nativeFill, { width: `${val}%`, backgroundColor: sys.hex }]} />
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
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.lg },
  hudTimer: { color: COLORS.astronomy, fontSize: 15, fontWeight: '900' },
  hudEnergy: { color: COLORS.gold, fontSize: 15, fontWeight: '900' },
  resetBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  resetBtnText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  canvasContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  nativePanel: {
    width: '100%',
    maxWidth: 500,
    padding: SPACING.xl,
    gap: SPACING.lg,
  },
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
