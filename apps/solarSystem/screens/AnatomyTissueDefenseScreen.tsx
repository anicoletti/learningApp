import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Text, Platform, TouchableOpacity } from 'react-native';
import Phaser from 'phaser';
import { COLORS, RADII, SPACING } from 'shared-ui';
import { useProgressStore } from 'core-logic';

interface EnemyArc extends Phaser.GameObjects.Arc {
  hp: number;
  body: Phaser.Physics.Arcade.Body;
}

interface TowerObject extends Phaser.GameObjects.Shape {
  towerType: 'epi' | 'muscle';
  hp?: number;
  lastFired?: number;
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

  // Native fallback state (6-column grid: top row, path row, bottom row)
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

  // Web Phaser game loop
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    let currentAtp = 60;
    let currentDefeated = 0;
    let currentHealth = MAX_HEALTH;
    let ended = false;

    class DefenseScene extends Phaser.Scene {
      pathY = 260;
      enemies!: Phaser.Physics.Arcade.Group;
      bullets!: Phaser.Physics.Arcade.Group;
      towers!: Phaser.Physics.Arcade.Group;
      spawnTimer!: Phaser.Time.TimerEvent;

      constructor() {
        super('DefenseScene');
      }

      create() {
        this.add
          .text(400, 32, 'Tap off the path to place Muscle Shooters (20 ATP), or on the path for Epithelial Walls (10 ATP).', {
            fontSize: '14px',
            color: '#C7D2FE',
          })
          .setOrigin(0.5);

        // Tissue blood-vessel path
        this.add.rectangle(400, this.pathY, 760, 74, 0x1e293b).setStrokeStyle(2, 0x38bdf8, 0.35);
        this.add
          .text(60, this.pathY - 56, 'PATHOGENS →', { fontSize: '12px', color: '#4ADE80', fontStyle: 'bold' });

        // Body Core at right edge
        this.add.rectangle(770, this.pathY, 44, 150, 0xff6b6b, 0.9).setStrokeStyle(3, 0xffffff);
        this.add
          .text(770, this.pathY - 96, 'BODY\nCORE', {
            fontSize: '12px',
            color: '#FF6B6B',
            fontStyle: 'bold',
            align: 'center',
          })
          .setOrigin(0.5);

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

        // Spawn first pathogen early so action begins promptly
        this.spawnEnemy();
      }

      spawnEnemy() {
        if (ended) return;
        const enemy = this.add.circle(20, this.pathY, 16, 0x4ade80) as unknown as EnemyArc;
        enemy.setStrokeStyle(2, 0x0b1026);
        this.physics.add.existing(enemy);
        enemy.body.setVelocityX(68 + currentDefeated * 2);
        enemy.hp = 30;
        this.enemies.add(enemy);
      }

      placeTower(pointer: Phaser.Input.Pointer) {
        if (ended) return;
        if (pointer.x > 730 || pointer.y < 60 || pointer.y > 480) return;

        const isPath = Math.abs(pointer.y - this.pathY) < 42;
        const choice = selectedTowerRef.current;

        if (choice === 'epi' && isPath && currentAtp >= 10) {
          currentAtp -= 10;
          setAtp(currentAtp);
          const wall = this.add.rectangle(pointer.x, this.pathY, 22, 68, 0x38bdf8) as unknown as TowerObject;
          wall.setStrokeStyle(2, 0xffffff);
          this.physics.add.existing(wall, true);
          wall.hp = 90;
          wall.towerType = 'epi';
          this.towers.add(wall);
        } else if (choice === 'muscle' && !isPath && currentAtp >= 20) {
          currentAtp -= 20;
          setAtp(currentAtp);
          const tower = this.add.circle(pointer.x, pointer.y, 20, 0xff6b6b) as unknown as TowerObject;
          tower.setStrokeStyle(2, 0xffffff);
          this.physics.add.existing(tower, true);
          tower.towerType = 'muscle';
          tower.lastFired = 0;
          this.towers.add(tower);
        }
      }

      hitEnemy(bullet: Phaser.GameObjects.GameObject, enemyObj: Phaser.GameObjects.GameObject) {
        if (ended) return;
        const enemy = enemyObj as EnemyArc;
        bullet.destroy();
        enemy.hp -= 15;
        if (enemy.hp <= 0) {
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
          if (tower.hp <= 0) tower.destroy();
        }
      }

      update(time: number) {
        if (ended) return;

        // Destroy offscreen bullets
        this.bullets.getChildren().slice().forEach((child) => {
          const b = child as Phaser.GameObjects.Arc;
          if (b.x < -20 || b.x > 820 || b.y < -20 || b.y > 540) {
            b.destroy();
          }
        });

        // Check pathogens reaching Body Core
        this.enemies.getChildren().slice().forEach((child) => {
          const e = child as EnemyArc;
          if (e.x >= 752) {
            e.destroy();
            currentHealth = Math.max(0, currentHealth - 1);
            setHealth(currentHealth);
            if (currentHealth <= 0) {
              ended = true;
              this.spawnTimer.paused = true;
              setStatus('lost');
            }
          }
        });

        // Muscle towers auto-fire
        this.towers.getChildren().forEach((child) => {
          const tower = child as TowerObject;
          if (tower.towerType === 'muscle' && time > (tower.lastFired ?? 0)) {
            let target: EnemyArc | null = null;
            let minDist = 230;
            this.enemies.getChildren().forEach((enemyChild) => {
              const enemy = enemyChild as EnemyArc;
              const dist = Phaser.Math.Distance.Between(tower.x, tower.y, enemy.x, enemy.y);
              if (dist < minDist) {
                minDist = dist;
                target = enemy;
              }
            });
            if (target) {
              const bullet = this.add.circle(tower.x, tower.y, 6, 0xfbbf24);
              this.physics.add.existing(bullet);
              this.physics.moveToObject(bullet, target, 330);
              this.bullets.add(bullet);
              tower.lastFired = time + 750;
            }
          }
        });
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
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

  // Native Android interactive 6-column grid loop
  useEffect(() => {
    if (Platform.OS === 'web' || status !== 'playing') return;

    const interval = setInterval(() => {
      tickRef.current += 1;
      const tick = tickRef.current;

      setNativeEnemies((prevEnemies) => {
        let nextEnemies = prevEnemies.map((e) => ({ ...e }));

        // Muscle towers shoot enemies within 1 column
        const muscleCols = nativeMuscles.map((k) => Number(k.split('-')[1]));
        let killedNow = 0;

        muscleCols.forEach((col) => {
          const idx = nextEnemies.findIndex((e) => Math.abs(e.col - col) <= 1 && e.hp > 0);
          if (idx !== -1) {
            nextEnemies[idx].hp -= 1;
            if (nextEnemies[idx].hp <= 0) {
              killedNow += 1;
            }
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

        // Advance enemies every 3 ticks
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

        // Spawn a new pathogen every 5 ticks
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
      <View style={styles.hudBar}>
        <View style={styles.statsRow}>
          <Text style={styles.atpBadge}>⚡ ATP: {atp}</Text>
          <Text style={styles.statText}>
            🦠 Defeated: {defeated}/{WIN_DEFEATED}
          </Text>
          <Text style={styles.statText}>
            ❤️ Health: {health}/{MAX_HEALTH}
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
            <Text style={styles.towerPillText}>🛡️ Epithelial Wall (10)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>↺ Reset</Text>
          </TouchableOpacity>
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
                : 'Tap a middle lane tile to build an Epithelial wall (10 ATP).'}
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
  hudBar: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    gap: SPACING.sm,
  },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.lg },
  atpBadge: { color: COLORS.gold, fontSize: 15, fontWeight: '900' },
  statText: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },
  toolsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.sm },
  towerPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  musclePill: { backgroundColor: 'rgba(255, 107, 107, 0.25)' },
  epiPill: { backgroundColor: 'rgba(56, 189, 248, 0.25)' },
  towerSelected: { borderColor: '#FFFFFF' },
  towerPillText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
  resetBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginLeft: 'auto',
  },
  resetBtnText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '700' },
  canvasContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  nativeArena: {
    width: '100%',
    maxWidth: 520,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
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
  pathCell: { backgroundColor: '#1E293B', borderColor: 'rgba(56, 189, 248, 0.4)' },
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
