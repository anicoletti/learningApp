import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Platform, TouchableOpacity } from 'react-native';
import Phaser from 'phaser';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';

interface EnemyContainer extends Phaser.GameObjects.Container {
  hp: number;
  speed: number;
  body: Phaser.Physics.Arcade.Body;
}

interface TowerObject extends Phaser.GameObjects.Shape {
  towerType: 'epi' | 'muscle';
  hp?: number;
  lastFired?: number;
  visual?: Phaser.GameObjects.Graphics;
}

interface NativeEnemy {
  id: number;
  col: number;
  hp: number;
}

const WIN_DEFEATED = 12;
const MAX_HEALTH = 5;
const GRID_COLS = 6;

const AnatomyTissueDefenseScreen = ({ navigation }: { navigation?: any }) => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const selectedTowerRef = useRef<'muscle' | 'epi'>('muscle');
  const recordAnatomyWeek = useProgressStore((s) => s.recordAnatomyWeek);

  const [runKey, setRunKey] = useState(0);
  const [atp, setAtp] = useState(60);
  const [defeated, setDefeated] = useState(0);
  const [health, setHealth] = useState(MAX_HEALTH);
  const [selectedTower, setSelectedTower] = useState<'muscle' | 'epi'>('muscle');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const [nativeMuscles, setNativeMuscles] = useState<string[]>([]);
  const [nativeWalls, setNativeWalls] = useState<Record<number, number>>({});
  const [nativeEnemies, setNativeEnemies] = useState<NativeEnemy[]>([]);
  const tickRef = useRef(0);
  const nextEnemyIdRef = useRef(1);

  useEffect(() => {
    selectedTowerRef.current = selectedTower;
  }, [selectedTower]);

  const handleReset = () => {
    setAtp(60);
    setDefeated(0);
    setHealth(MAX_HEALTH);
    setSelectedTower('muscle');
    setStatus('playing');
    setNativeMuscles([]);
    setNativeWalls({});
    setNativeEnemies([]);
    tickRef.current = 0;
    setRunKey((k) => k + 1);
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    let currentAtp = 60;
    let currentDefeated = 0;
    let currentHealth = MAX_HEALTH;
    let ended = false;

    class DefenseScene extends Phaser.Scene {
      pathY = 264;
      enemies!: Phaser.Physics.Arcade.Group;
      bullets!: Phaser.Physics.Arcade.Group;
      towers!: Phaser.Physics.Arcade.Group;
      spawnTimer!: Phaser.Time.TimerEvent;
      plasmaDots: Phaser.GameObjects.Arc[] = [];

      constructor() {
        super('DefenseScene');
      }

      create() {
        // Outer bio-lab frame
        const bg = this.add.graphics();
        bg.fillStyle(0x0f1a38, 1);
        bg.fillRoundedRect(14, 14, 832, 492, 20);
        bg.lineStyle(2, 0x38bdf8, 0.3);
        bg.strokeRoundedRect(14, 14, 832, 492, 20);

        // Faint bio grid
        const grid = this.add.graphics();
        grid.lineStyle(1, 0x38bdf8, 0.06);
        for (let gx = 46; gx < 840; gx += 40) {
          grid.beginPath();
          grid.moveTo(gx, 52);
          grid.lineTo(gx, 496);
          grid.strokePath();
        }
        for (let gy = 52; gy < 500; gy += 40) {
          grid.beginPath();
          grid.moveTo(22, gy);
          grid.lineTo(838, gy);
          grid.strokePath();
        }

        this.add
          .text(430, 38, 'Click off the vessel to place Muscle Turrets (20 ATP), or inside the vessel for Epithelial Walls (10 ATP)', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '13px',
            color: '#C7D2FE',
          })
          .setOrigin(0.5);

        // Layered blood-vessel walls
        const vessel = this.add.graphics();
        vessel.fillStyle(0x450a1a, 0.85);
        vessel.fillRoundedRect(24, this.pathY - 52, 770, 104, 24);
        vessel.fillStyle(0x7f1d1d, 0.45);
        vessel.fillRoundedRect(24, this.pathY - 40, 770, 80, 16);
        vessel.lineStyle(3, 0xff6b6b, 0.55);
        vessel.strokeRoundedRect(24, this.pathY - 46, 770, 92, 20);

        // Flowing plasma particles
        for (let i = 0; i < 14; i++) {
          const dot = this.add.circle(40 + i * 56, this.pathY + ((i % 3) - 1) * 20, 4, 0xfca5a5, 0.25);
          this.plasmaDots.push(dot);
        }

        this.add.text(42, this.pathY - 68, 'PATHOGENS ENTERING →', {
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '11px',
          color: '#4ADE80',
          fontStyle: 'bold',
        });

        // Pulsing Body Core Shield Cell at right edge
        const coreGlow = this.add.circle(802, this.pathY, 54, 0x38bdf8, 0.14);
        this.tweens.add({ targets: coreGlow, scale: 1.15, alpha: 0.28, duration: 950, yoyo: true, repeat: -1 });
        const core = this.add.circle(802, this.pathY, 34, 0xff6b6b, 0.92).setStrokeStyle(4, 0xfde68a);
        this.add.circle(802, this.pathY, 18, 0xffffff, 0.35);
        this.add
          .text(802, this.pathY - 72, 'BODY CORE', {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '11px',
            color: '#FDE68A',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);
        core.setDepth(5);

        this.enemies = this.physics.add.group();
        this.bullets = this.physics.add.group();
        this.towers = this.physics.add.group();

        this.spawnTimer = this.time.addEvent({
          delay: 1900,
          callback: this.spawnEnemy,
          callbackScope: this,
          loop: true,
        });

        this.input.on('pointerdown', this.placeTower, this);
        this.physics.add.overlap(this.bullets, this.enemies, this.hitEnemy as any, undefined, this);
        this.physics.add.collider(this.enemies, this.towers, this.hitTower as any, undefined, this);

        this.spawnEnemy();
      }

      spawnEnemy() {
        if (ended) return;
        const c = this.add.container(36, this.pathY + Phaser.Math.Between(-16, 16)) as EnemyContainer;
        const g = this.add.graphics();
        g.fillStyle(0x22c55e, 1);
        g.fillCircle(0, 0, 15);
        g.lineStyle(2, 0x052e16);
        g.strokeCircle(0, 0, 15);
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          g.lineStyle(3, 0x4ade80);
          g.beginPath();
          g.moveTo(Math.cos(ang) * 14, Math.sin(ang) * 14);
          g.lineTo(Math.cos(ang) * 20, Math.sin(ang) * 20);
          g.strokePath();
        }
        g.fillStyle(0x052e16);
        g.fillCircle(-5, -3, 2.5);
        g.fillCircle(5, -3, 2.5);
        c.add(g);
        c.setSize(32, 32);
        this.physics.add.existing(c);
        c.hp = 30;
        c.speed = 72 + currentDefeated * 2.2;
        this.tweens.add({ targets: c, angle: 360, duration: 4800, repeat: -1 });
        this.enemies.add(c);
        c.body.setCircle(16, -16, -16);
        c.body.setVelocityX(c.speed);
      }

      placeTower(pointer: Phaser.Input.Pointer) {
        if (ended) return;
        if (pointer.x < 40 || pointer.x > 755 || pointer.y < 68 || pointer.y > 475) return;

        const isPath = Math.abs(pointer.y - this.pathY) < 48;
        const choice = selectedTowerRef.current;

        if (choice === 'epi' && isPath && currentAtp >= 10) {
          currentAtp -= 10;
          setAtp(currentAtp);
          const wall = this.add.rectangle(pointer.x, this.pathY, 26, 76, 0x38bdf8, 0.3) as unknown as TowerObject;
          wall.setStrokeStyle(3, 0x7dd3fc);
          this.physics.add.existing(wall, true);
          wall.hp = 90;
          wall.towerType = 'epi';
          const hex = this.add.graphics();
          hex.fillStyle(0x0284c7, 0.78);
          hex.fillRoundedRect(pointer.x - 11, this.pathY - 36, 22, 22, 6);
          hex.fillRoundedRect(pointer.x - 11, this.pathY - 11, 22, 22, 6);
          hex.fillRoundedRect(pointer.x - 11, this.pathY + 14, 22, 22, 6);
          wall.visual = hex;
          this.towers.add(wall);
        } else if (choice === 'muscle' && !isPath && currentAtp >= 20) {
          currentAtp -= 20;
          setAtp(currentAtp);
          // Subtle targeting range ring
          this.add.circle(pointer.x, pointer.y, 170, 0xff6b6b, 0.04).setStrokeStyle(1, 0xff6b6b, 0.16);
          const tower = this.add.circle(pointer.x, pointer.y, 20, 0xe11d48) as unknown as TowerObject;
          tower.setStrokeStyle(3, 0xfda4af);
          this.physics.add.existing(tower, true);
          tower.towerType = 'muscle';
          tower.lastFired = 0;
          const stripe = this.add.graphics();
          stripe.lineStyle(2.5, 0xfecdd3, 0.85);
          stripe.beginPath();
          stripe.moveTo(pointer.x - 11, pointer.y - 6);
          stripe.lineTo(pointer.x + 11, pointer.y - 6);
          stripe.moveTo(pointer.x - 12, pointer.y);
          stripe.lineTo(pointer.x + 12, pointer.y);
          stripe.moveTo(pointer.x - 11, pointer.y + 6);
          stripe.lineTo(pointer.x + 11, pointer.y + 6);
          stripe.strokePath();
          tower.visual = stripe;
          this.towers.add(tower);
        }
      }

      hitEnemy(bullet: Phaser.GameObjects.GameObject, enemyObj: Phaser.GameObjects.GameObject) {
        if (ended) return;
        const enemy = enemyObj as EnemyContainer;
        bullet.destroy();
        enemy.hp -= 15;
        if (enemy.hp <= 0) {
          const pop = this.add.circle(enemy.x, enemy.y, 18, 0x4ade80, 0.6);
          this.tweens.add({ targets: pop, scale: 2.1, alpha: 0, duration: 220, onComplete: () => pop.destroy() });
          enemy.destroy();
          currentAtp += 10;
          currentDefeated += 1;
          setAtp(currentAtp);
          setDefeated(currentDefeated);
          if (currentDefeated >= WIN_DEFEATED) {
            ended = true;
            this.spawnTimer.paused = true;
            setStatus('won');
            recordAnatomyWeek(1, 3);
          }
        }
      }

      hitTower(_enemy: Phaser.GameObjects.GameObject, towerObj: Phaser.GameObjects.GameObject) {
        const tower = towerObj as TowerObject;
        if (tower.towerType === 'epi' && tower.hp !== undefined) {
          tower.hp -= 1.2;
          if (tower.hp <= 0) {
            tower.visual?.destroy();
            tower.destroy();
          }
        }
      }

      update(time: number, delta: number) {
        if (ended) return;

        const dt = delta / 1000;
        this.plasmaDots.forEach((dot) => {
          dot.x += dt * 42;
          if (dot.x > 780) dot.x = 34;
        });

        this.bullets.getChildren().slice().forEach((child) => {
          const b = child as Phaser.GameObjects.Arc;
          if (b.x < -20 || b.x > 880 || b.y < -20 || b.y > 540) b.destroy();
        });

        this.enemies.getChildren().slice().forEach((child) => {
          const e = child as EnemyContainer;
          if (e.x >= 775) {
            e.destroy();
            currentHealth = Math.max(0, currentHealth - 1);
            setHealth(currentHealth);
            this.cameras.main.shake(120, 0.008);
            if (currentHealth <= 0) {
              ended = true;
              this.spawnTimer.paused = true;
              setStatus('lost');
            }
            return;
          }
          if (e.body && Math.abs(e.body.velocity.x) < e.speed * 0.45 && !e.body.touching.right) {
            e.body.setVelocityX(e.speed);
          }
        });

        this.towers.getChildren().forEach((child) => {
          const tower = child as TowerObject;
          if (tower.towerType === 'muscle' && time > (tower.lastFired ?? 0)) {
            let target: EnemyContainer | null = null;
            let minDist = 230;
            this.enemies.getChildren().forEach((enemyChild) => {
              const enemy = enemyChild as EnemyContainer;
              const dist = Phaser.Math.Distance.Between(tower.x, tower.y, enemy.x, enemy.y);
              if (dist < minDist) {
                minDist = dist;
                target = enemy;
              }
            });
            if (target) {
              const bullet = this.add.circle(tower.x, tower.y, 6, 0xfbbf24).setStrokeStyle(2, 0xffffff);
              this.physics.add.existing(bullet);
              this.bullets.add(bullet);
              this.physics.moveToObject(bullet, target, 340);
              tower.lastFired = time + 720;
            }
          }
        });
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 860,
      height: 520,
      parent: 'phaser-tissue-container',
      backgroundColor: COLORS.bgPrimary,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: { default: 'arcade', arcade: { debug: false } },
      scene: DefenseScene,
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

    const interval = setInterval(() => {
      tickRef.current += 1;
      const tick = tickRef.current;

      setNativeEnemies((prevEnemies) => {
        let nextEnemies = prevEnemies.map((e) => ({ ...e }));
        const muscleCols = nativeMuscles.map((k) => Number(k.split('-')[1]));
        let killedNow = 0;

        muscleCols.forEach((col) => {
          const idx = nextEnemies.findIndex((e) => Math.abs(e.col - col) <= 1 && e.hp > 0);
          if (idx !== -1) {
            nextEnemies[idx].hp -= 1;
            if (nextEnemies[idx].hp <= 0) killedNow += 1;
          }
        });

        nextEnemies = nextEnemies.filter((e) => e.hp > 0);
        if (killedNow > 0) {
          setAtp((a) => a + killedNow * 10);
          setDefeated((d) => {
            const updated = d + killedNow;
            if (updated >= WIN_DEFEATED) {
              setStatus('won');
              recordAnatomyWeek(1, 3);
            }
            return updated;
          });
        }

        if (tick % 3 === 0) {
          let leaks = 0;
          const nextWalls = { ...nativeWalls };
          let wallChanged = false;
          nextEnemies = nextEnemies.filter((e) => {
            const nextCol = e.col + 1;
            if (nextWalls[nextCol] && nextWalls[nextCol] > 0) {
              nextWalls[nextCol] -= 1;
              wallChanged = true;
              if (nextWalls[nextCol] <= 0) delete nextWalls[nextCol];
              return true;
            }
            e.col = nextCol;
            if (e.col >= GRID_COLS) {
              leaks += 1;
              return false;
            }
            return true;
          });
          if (wallChanged) setNativeWalls(nextWalls);
          if (leaks > 0) {
            setHealth((h) => {
              const nh = Math.max(0, h - leaks);
              if (nh <= 0) setStatus('lost');
              return nh;
            });
          }
        }

        if (tick % 5 === 1) {
          nextEnemies.push({ id: nextEnemyIdRef.current++, col: 0, hp: 3 });
        }
        return nextEnemies;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [status, nativeMuscles, nativeWalls, recordAnatomyWeek]);

  const placeNativeMuscle = (row: 'top' | 'bot', col: number) => {
    const key = `${row}-${col}`;
    if (status !== 'playing' || selectedTower !== 'muscle' || atp < 20 || nativeMuscles.includes(key)) return;
    setAtp((a) => a - 20);
    setNativeMuscles((prev) => [...prev, key]);
  };

  const placeNativeWall = (col: number) => {
    if (status !== 'playing' || selectedTower !== 'epi' || atp < 10 || (nativeWalls[col] ?? 0) > 0) return;
    setAtp((a) => a - 10);
    setNativeWalls((prev) => ({ ...prev, [col]: 4 }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.hudOuter}>
        <View style={styles.hudCard}>
          <View style={styles.statsRow}>
            <Text style={styles.atpBadge}>⚡ ATP: {atp}</Text>
            <Text style={styles.statText}>
              🦠 {defeated}/{WIN_DEFEATED}
            </Text>
            <Text style={styles.statText}>
              ❤️ {health}/{MAX_HEALTH}
            </Text>
          </View>
          <View style={styles.toolsRow}>
            <TouchableOpacity
              style={[styles.towerPill, styles.musclePill, selectedTower === 'muscle' && styles.towerSelected]}
              onPress={() => setSelectedTower('muscle')}
            >
              <Text style={styles.towerPillText}>💪 Muscle (20)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.towerPill, styles.epiPill, selectedTower === 'epi' && styles.towerSelected]}
              onPress={() => setSelectedTower('epi')}
            >
              <Text style={styles.towerPillText}>🛡️ Epithelial (10)</Text>
            </TouchableOpacity>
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
            id="phaser-tissue-container"
            style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          />
        ) : (
          <View style={styles.nativeArena}>
            <Text style={styles.nativeHint}>
              {selectedTower === 'muscle'
                ? 'Tap a top or bottom tile to place a Muscle shooter (20 ATP).'
                : 'Tap a vessel tile to build an Epithelial wall (10 ATP).'}
            </Text>
            <View style={styles.gridRow}>
              {Array.from({ length: GRID_COLS }).map((_, col) => {
                const key = `top-${col}`;
                const hasMuscle = nativeMuscles.includes(key);
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.gridCell, hasMuscle && styles.muscleCell]}
                    onPress={() => placeNativeMuscle('top', col)}
                  >
                    <Text style={styles.cellGlyph}>{hasMuscle ? '💪' : '+'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.gridRow}>
              {Array.from({ length: GRID_COLS }).map((_, col) => {
                const wallHp = nativeWalls[col] ?? 0;
                const count = nativeEnemies.filter((e) => e.col === col).length;
                return (
                  <TouchableOpacity
                    key={`mid-${col}`}
                    style={[styles.gridCell, styles.pathCell, wallHp > 0 && styles.wallCell]}
                    onPress={() => placeNativeWall(col)}
                  >
                    <Text style={styles.cellGlyph}>
                      {count > 0 ? `🦠${count > 1 ? count : ''}` : wallHp > 0 ? '🛡️' : '→'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.gridRow}>
              {Array.from({ length: GRID_COLS }).map((_, col) => {
                const key = `bot-${col}`;
                const hasMuscle = nativeMuscles.includes(key);
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.gridCell, hasMuscle && styles.muscleCell]}
                    onPress={() => placeNativeMuscle('bot', col)}
                  >
                    <Text style={styles.cellGlyph}>{hasMuscle ? '💪' : '+'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {status !== 'playing' ? (
          <View style={styles.overlay}>
            <View style={[styles.overlayCard, status === 'won' ? styles.winCard : styles.loseCard]}>
              <Text style={styles.overlayStars}>{status === 'won' ? '★★★' : '🛡️'}</Text>
              <Text style={styles.overlayTitle}>
                {status === 'won' ? 'Body Core Defended!' : 'Pathogens Broke Through'}
              </Text>
              <Text style={styles.overlayDesc}>
                {status === 'won'
                  ? `You defeated ${WIN_DEFEATED} pathogens using Muscle and Epithelial tissues!`
                  : `You defeated ${defeated}/${WIN_DEFEATED} pathogens. Place walls early and try again!`}
              </Text>
              <View style={styles.overlayBtns}>
                <TouchableOpacity style={styles.btnSecondary} onPress={handleReset}>
                  <Text style={styles.btnSecondaryText}>Play Again</Text>
                </TouchableOpacity>
                {status === 'won' ? (
                  <TouchableOpacity
                    style={styles.btnPrimary}
                    onPress={() => navigation?.replace('AnatomyWeek2')}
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
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.md },
  atpBadge: { color: COLORS.gold, fontSize: 14, fontWeight: '900' },
  statText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  toolsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.xs + 2 },
  towerPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  musclePill: { backgroundColor: 'rgba(255, 107, 107, 0.25)' },
  epiPill: { backgroundColor: 'rgba(56, 189, 248, 0.25)' },
  towerSelected: { borderColor: '#FFFFFF' },
  towerPillText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
  resetBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  resetBtnText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  canvasContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  nativeArena: { width: '100%', maxWidth: 520, padding: SPACING.lg, gap: SPACING.md },
  nativeHint: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  gridRow: { flexDirection: 'row', gap: 6 },
  gridCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pathCell: { backgroundColor: '#450A1A', borderColor: 'rgba(255, 107, 107, 0.45)' },
  muscleCell: { backgroundColor: 'rgba(255, 107, 107, 0.35)', borderColor: COLORS.anatomy },
  wallCell: { backgroundColor: 'rgba(56, 189, 248, 0.4)', borderColor: COLORS.astronomy },
  cellGlyph: { fontSize: 20, color: COLORS.textMuted },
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

export default AnatomyTissueDefenseScreen;
