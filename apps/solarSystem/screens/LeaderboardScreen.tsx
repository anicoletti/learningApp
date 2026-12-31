import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import {
  getAvatarEmoji,
  sortLeaderboardEntries,
  type LeaderboardEntry,
  type LeaderboardSubject,
  type PublicProfile,
} from 'core-logic';
import { fetchLeaderboard } from '../data/profileApi';

export interface LeaderboardScreenProps {
  navigation: any;
  activeProfileId: string | null;
  profiles: PublicProfile[];
  serverOnline: boolean;
}

const SUBJECT_TABS: Array<{ key: LeaderboardSubject; label: string; short: string; color: string }> = [
  { key: 'all', label: 'Overall', short: 'All', color: COLORS.gold },
  { key: 'astronomy', label: 'Astronomy', short: 'Space', color: COLORS.astronomy },
  { key: 'anatomy', label: 'Anatomy', short: 'Body', color: COLORS.anatomy },
  { key: 'chemistry', label: 'Chemistry', short: 'Chem', color: COLORS.chemistry },
];

function getMedal(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
}

export default function LeaderboardScreen({
  navigation,
  activeProfileId,
  profiles,
  serverOnline,
}: LeaderboardScreenProps) {
  const { width } = useWindowDimensions();
  const isNarrow = width < 520;

  const [subject, setSubject] = useState<LeaderboardSubject>('all');
  const [entries, setEntries] = useState<LeaderboardEntry[]>(() =>
    sortLeaderboardEntries(profiles, 'all')
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRankings = async (targetSubject: LeaderboardSubject) => {
    if (!serverOnline) {
      setEntries(sortLeaderboardEntries(profiles, targetSubject));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchLeaderboard(targetSubject);
      setEntries(res.entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not refresh leaderboard.');
      setEntries(sortLeaderboardEntries(profiles, targetSubject));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRankings(subject);
  }, [subject, serverOnline]);

  const activeTab = SUBJECT_TABS.find((t) => t.key === subject) || SUBJECT_TABS[0];
  const podium = entries.slice(0, 3);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={styles.tabsBar}>
            {SUBJECT_TABS.map((tab) => {
              const selected = tab.key === subject;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tabBtn,
                    selected && { backgroundColor: tab.color },
                  ]}
                  onPress={() => setSubject(tab.key)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.tabText,
                      isNarrow && styles.tabTextNarrow,
                      selected && styles.tabTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {isNarrow ? tab.short : tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={() => void loadRankings(subject)}
            activeOpacity={0.8}
          >
            <Text style={styles.refreshBtnText}>↻ Refresh</Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {loading && entries.length === 0 ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator size="large" color={activeTab.color} />
            <Text style={styles.emptySub}>Loading rankings...</Text>
          </View>
        ) : entries.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🏆</Text>
            <Text style={styles.emptyTitle}>No Explorers Ranked Yet</Text>
            <Text style={styles.emptySub}>
              Add learner profiles in Parent Manager to start climbing the family leaderboard!
            </Text>
            <TouchableOpacity
              style={styles.ctaBtn}
              onPress={() => navigation.navigate('ProfilePicker')}
            >
              <Text style={styles.ctaBtnText}>Go to Profiles</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Podium highlight for Top 3 */}
            <View style={styles.podiumRow}>
              {podium.map((entry) => {
                const isYou = entry.id === activeProfileId;
                return (
                  <View
                    key={entry.id}
                    style={[
                      styles.podiumCard,
                      entry.rank === 1 && styles.podiumCardFirst,
                      { borderColor: entry.rank === 1 ? COLORS.gold : entry.color },
                    ]}
                  >
                    <Text style={styles.medalText}>{getMedal(entry.rank)}</Text>
                    <View style={[styles.podiumAvatar, { borderColor: entry.color }]}>
                      <Text style={styles.podiumEmoji}>{getAvatarEmoji(entry.avatar)}</Text>
                    </View>
                    <Text style={styles.podiumName} numberOfLines={1}>
                      {entry.name}
                    </Text>
                    {isYou ? <Text style={styles.youBadge}>YOU</Text> : null}
                    <Text style={[styles.podiumStars, { color: activeTab.color }]}>
                      ⭐ {entry.subjectStars}
                    </Text>
                    <Text style={styles.podiumStreak}>🔥 {entry.streakDays}d streak</Text>
                  </View>
                );
              })}
            </View>

            {/* Full Rankings List */}
            <View style={styles.listCard}>
              <Text style={[styles.sectionHeading, { color: activeTab.color }]}>
                {activeTab.label.toUpperCase()} RANKINGS
              </Text>
              {entries.map((entry) => {
                const isYou = entry.id === activeProfileId;
                return (
                  <View
                    key={entry.id}
                    style={[
                      styles.rankRow,
                      isYou && styles.rankRowActive,
                    ]}
                  >
                    <Text style={styles.rankNumber}>{getMedal(entry.rank)}</Text>
                    <View style={[styles.rowAvatar, { borderColor: entry.color }]}>
                      <Text style={styles.rowEmoji}>{getAvatarEmoji(entry.avatar)}</Text>
                    </View>
                    <View style={styles.rowNameWrap}>
                      <View style={styles.rowNameLine}>
                        <Text style={styles.rowName} numberOfLines={1}>
                          {entry.name}
                        </Text>
                        {isYou ? (
                          <View style={styles.rowYouPill}>
                            <Text style={styles.rowYouText}>You</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.rowMeta}>
                        🔥 {entry.streakDays}d streak
                        {subject !== 'all' ? ` • Total ${entry.totalStars} ★` : ''}
                      </Text>
                    </View>
                    <View style={styles.rowScorePill}>
                      <Text style={[styles.rowScoreText, { color: activeTab.color }]}>
                        ⭐ {entry.subjectStars}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  scrollBody: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl * 2,
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tabsBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 4,
    gap: 4,
    flex: 1,
    minWidth: 240,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  tabTextNarrow: {
    fontSize: 12,
  },
  tabTextActive: {
    color: COLORS.textInverse,
  },
  refreshBtn: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
  },
  refreshBtnText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  errorBanner: {
    backgroundColor: 'rgba(248, 113, 113, 0.14)',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    padding: SPACING.md,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xxl * 2,
    alignItems: 'center',
    gap: SPACING.md,
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 21, fontWeight: '900' },
  emptySub: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', maxWidth: 420 },
  ctaBtn: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  ctaBtnText: { color: COLORS.textInverse, fontSize: 14, fontWeight: '800' },
  podiumRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'center',
  },
  podiumCard: {
    flexGrow: 1,
    flexBasis: 165,
    maxWidth: 260,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 6,
  },
  podiumCardFirst: {
    backgroundColor: 'rgba(251, 191, 36, 0.08)',
  },
  medalText: {
    fontSize: 28,
  },
  podiumAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    backgroundColor: 'rgba(11, 16, 38, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumEmoji: {
    fontSize: 34,
  },
  podiumName: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  youBadge: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  podiumStars: {
    fontSize: 18,
    fontWeight: '900',
  },
  podiumStreak: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  listCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  rankRowActive: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(251, 191, 36, 0.08)',
  },
  rankNumber: {
    width: 34,
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '900',
  },
  rowAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    backgroundColor: 'rgba(11, 16, 38, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowEmoji: {
    fontSize: 22,
  },
  rowNameWrap: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  rowNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowName: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    flexShrink: 1,
  },
  rowYouPill: {
    backgroundColor: COLORS.gold,
    borderRadius: RADII.pill,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  rowYouText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '900',
  },
  rowMeta: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  rowScorePill: {
    backgroundColor: 'rgba(11, 16, 38, 0.75)',
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  rowScoreText: {
    fontSize: 14,
    fontWeight: '900',
  },
});
