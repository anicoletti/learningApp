import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { COLORS, RADII, SPACING, SolMascot } from 'shared-ui';
import { getAvatarEmoji, type ProgressSnapshot, type PublicProfile } from 'core-logic';
import PinPadModal from '../components/PinPadModal';
import {
  ApiRequestError,
  loginAdminPin,
  selectProfile,
  setupAdminPin,
} from '../data/profileApi';

export interface ProfilePickerScreenProps {
  navigation: any;
  profiles: PublicProfile[];
  adminPinConfigured: boolean;
  adminToken: string | null;
  activeProfileId: string | null;
  serverOnline: boolean;
  loading: boolean;
  onRefreshProfiles: () => Promise<void>;
  onProfileSelected: (profile: PublicProfile, progress: ProgressSnapshot, token: string) => void;
  onAdminUnlocked: (token: string) => void;
  onContinueGuest: () => void;
}

export default function ProfilePickerScreen({
  navigation,
  profiles,
  adminPinConfigured,
  adminToken,
  activeProfileId,
  serverOnline,
  loading,
  onRefreshProfiles,
  onProfileSelected,
  onAdminUnlocked,
  onContinueGuest,
}: ProfilePickerScreenProps) {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;

  const [pinTarget, setPinTarget] = useState<PublicProfile | null>(null);
  const [pinBusy, setPinBusy] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const [showAdminSetupModal, setShowAdminSetupModal] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminBusy, setAdminBusy] = useState(false);

  const [statusError, setStatusError] = useState<string | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);

  const handleProfileTap = async (profile: PublicProfile) => {
    setStatusError(null);
    if (profile.hasPin) {
      setPinError(null);
      setPinTarget(profile);
      return;
    }

    setSelectingId(profile.id);
    try {
      const res = await selectProfile(profile.id);
      onProfileSelected(res.profile, res.progress, res.token);
      navigation.navigate('Home');
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Could not load profile.');
    } finally {
      setSelectingId(null);
    }
  };

  const handleLearnerPinSubmit = async (pin: string) => {
    if (!pinTarget) return;
    setPinBusy(true);
    setPinError(null);
    try {
      const res = await selectProfile(pinTarget.id, pin);
      setPinTarget(null);
      onProfileSelected(res.profile, res.progress, res.token);
      navigation.navigate('Home');
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        setPinError('Wrong PIN. Try again!');
      } else {
        setPinError(err instanceof Error ? err.message : 'Could not verify PIN.');
      }
    } finally {
      setPinBusy(false);
    }
  };

  const handleOpenManager = () => {
    setAdminError(null);
    if (!adminPinConfigured) {
      setShowAdminSetupModal(true);
      return;
    }
    if (adminToken) {
      navigation.navigate('ProfileManager');
      return;
    }
    setShowAdminLoginModal(true);
  };

  const handleAdminSetupSubmit = async (pin: string) => {
    setAdminBusy(true);
    setAdminError(null);
    try {
      const res = await setupAdminPin(pin);
      setShowAdminSetupModal(false);
      onAdminUnlocked(res.token);
      await onRefreshProfiles();
      navigation.navigate('ProfileManager');
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Could not save Parent PIN.');
    } finally {
      setAdminBusy(false);
    }
  };

  const handleAdminLoginSubmit = async (pin: string) => {
    setAdminBusy(true);
    setAdminError(null);
    try {
      const res = await loginAdminPin(pin);
      setShowAdminLoginModal(false);
      onAdminUnlocked(res.token);
      navigation.navigate('ProfileManager');
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        setAdminError('Incorrect Parent PIN. Please try again.');
      } else {
        setAdminError(err instanceof Error ? err.message : 'Could not unlock Parent Manager.');
      }
    } finally {
      setAdminBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <View style={styles.heroBox}>
          <SolMascot size={isMobile ? 'md' : 'lg'} variant="default" />
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroEyebrow}>FAMILY EXPLORER HUB</Text>
            <Text style={[styles.heroTitle, isMobile && styles.heroTitleMobile]}>
              Who&apos;s Exploring Today?
            </Text>
            <Text style={styles.heroSub}>
              Pick your avatar to track your own stars, streaks, and quiz scores across every device.
            </Text>
          </View>
        </View>

        {!serverOnline ? (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineTitle}>Sync Server Offline</Text>
            <Text style={styles.offlineBody}>
              Profiles could not reach the server right now. You can retry or continue in offline guest mode.
            </Text>
            <View style={styles.offlineActions}>
              <TouchableOpacity
                style={[styles.pillBtn, styles.pillBtnPrimary]}
                onPress={() => void onRefreshProfiles()}
              >
                <Text style={styles.pillBtnPrimaryText}>Retry Connection</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.pillBtn, styles.pillBtnGhost]}
                onPress={onContinueGuest}
              >
                <Text style={styles.pillBtnGhostText}>Continue as Guest</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {statusError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{statusError}</Text>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={COLORS.gold} />
            <Text style={styles.loadingText}>Loading explorers...</Text>
          </View>
        ) : serverOnline && !adminPinConfigured && profiles.length === 0 ? (
          <View style={styles.setupCard}>
            <Text style={styles.setupEmoji}>🚀</Text>
            <Text style={styles.setupTitle}>First-Time Family Setup</Text>
            <Text style={styles.setupBody}>
              Create a 4-digit Parent PIN to unlock the Parent Manager. Then you can add an explorer profile for each learner!
            </Text>
            <TouchableOpacity
              style={styles.setupButton}
              onPress={() => {
                setAdminError(null);
                setShowAdminSetupModal(true);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.setupButtonText}>Set Up Parent PIN →</Text>
            </TouchableOpacity>
          </View>
        ) : profiles.length === 0 ? (
          <View style={styles.setupCard}>
            <Text style={styles.setupEmoji}>✨</Text>
            <Text style={styles.setupTitle}>No Explorer Profiles Yet</Text>
            <Text style={styles.setupBody}>
              Open the Parent Manager to add your first learner profile. Every profile starts fresh at 0 stars!
            </Text>
            <TouchableOpacity
              style={styles.setupButton}
              onPress={handleOpenManager}
              activeOpacity={0.85}
            >
              <Text style={styles.setupButtonText}>Open Parent Manager</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.grid, isMobile && styles.gridMobile]}>
            {profiles.map((profile) => {
              const isActive = profile.id === activeProfileId;
              const isSelecting = profile.id === selectingId;
              return (
                <TouchableOpacity
                  key={profile.id}
                  style={[
                    styles.profileCard,
                    isMobile ? styles.profileCardMobile : styles.profileCardDesktop,
                    { borderColor: isActive ? profile.color : COLORS.borderSubtle },
                  ]}
                  onPress={() => void handleProfileTap(profile)}
                  disabled={!!selectingId}
                  activeOpacity={0.82}
                >
                  <View style={styles.cardTopBadges}>
                    {isActive ? (
                      <View style={[styles.activeTag, { backgroundColor: profile.color }]}>
                        <Text style={styles.activeTagText}>ACTIVE</Text>
                      </View>
                    ) : (
                      <View />
                    )}
                    {profile.hasPin ? (
                      <View style={styles.pinTag}>
                        <Text style={styles.pinTagText}>🔒 PIN</Text>
                      </View>
                    ) : null}
                  </View>

                  <View
                    style={[
                      styles.avatarCircle,
                      isMobile && styles.avatarCircleMobile,
                      {
                        borderColor: profile.color,
                        backgroundColor: 'rgba(11, 16, 38, 0.85)',
                      },
                    ]}
                  >
                    <Text style={[styles.avatarEmoji, isMobile && styles.avatarEmojiMobile]}>
                      {getAvatarEmoji(profile.avatar)}
                    </Text>
                  </View>

                  <Text style={styles.profileName} numberOfLines={1}>
                    {profile.name}
                  </Text>

                  <View style={styles.statRow}>
                    <View style={styles.miniStat}>
                      <Text style={styles.miniStatText}>⭐ {profile.totalStars}</Text>
                    </View>
                    <View style={styles.miniStat}>
                      <Text style={styles.miniStatText}>🔥 {profile.streakDays}d</Text>
                    </View>
                  </View>

                  {isSelecting ? (
                    <Text style={[styles.enteringText, { color: profile.color }]}>Opening...</Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={styles.actionsBar}>
          <TouchableOpacity
            style={[styles.footerBtn, styles.leaderboardBtn]}
            onPress={() => navigation.navigate('Leaderboard')}
            activeOpacity={0.85}
          >
            <Text style={styles.leaderboardBtnText}>🏆 Family Leaderboard</Text>
          </TouchableOpacity>

          {serverOnline ? (
            <TouchableOpacity
              style={[styles.footerBtn, styles.managerBtn]}
              onPress={handleOpenManager}
              activeOpacity={0.85}
            >
              <Text style={styles.managerBtnText}>
                {adminToken ? '⚙️ Parent Manager (Unlocked)' : '⚙️ Parent Manager'}
              </Text>
            </TouchableOpacity>
          ) : null}

          {activeProfileId ? (
            <TouchableOpacity
              style={[styles.footerBtn, styles.backHomeBtn]}
              onPress={() => navigation.navigate('Home')}
              activeOpacity={0.85}
            >
              <Text style={styles.backHomeBtnText}>Continue to Hub →</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>

      <PinPadModal
        visible={!!pinTarget}
        title={pinTarget ? `Enter ${pinTarget.name}'s PIN` : 'Enter PIN'}
        subtitle="Type your 4-digit explorer PIN to continue."
        accentColor={pinTarget?.color || COLORS.gold}
        busy={pinBusy}
        error={pinError}
        onSubmit={handleLearnerPinSubmit}
        onCancel={() => {
          setPinTarget(null);
          setPinError(null);
        }}
      />

      <PinPadModal
        visible={showAdminSetupModal}
        title="Create Parent PIN"
        subtitle="Choose a 4-digit PIN to protect adding, editing, resetting, and deleting profiles."
        confirmMode
        confirmTitle="Re-enter Parent PIN to confirm"
        accentColor={COLORS.purple}
        busy={adminBusy}
        error={adminError}
        onSubmit={handleAdminSetupSubmit}
        onCancel={() => {
          setShowAdminSetupModal(false);
          setAdminError(null);
        }}
      />

      <PinPadModal
        visible={showAdminLoginModal}
        title="Parent Manager PIN"
        subtitle="Enter your 4-digit Parent PIN to manage family explorers."
        accentColor={COLORS.purple}
        busy={adminBusy}
        error={adminError}
        onSubmit={handleAdminLoginSubmit}
        onCancel={() => {
          setShowAdminLoginModal(false);
          setAdminError(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  scrollBody: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl * 2,
    maxWidth: 1020,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.xl,
  },
  heroBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xl,
    gap: SPACING.lg,
    flexWrap: 'wrap',
  },
  heroTextWrap: {
    flex: 1,
    minWidth: 220,
    gap: 4,
  },
  heroEyebrow: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heroTitle: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '900',
  },
  heroTitleMobile: {
    fontSize: 22,
  },
  heroSub: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  offlineBanner: {
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.45)',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  offlineTitle: {
    color: COLORS.goldLight,
    fontSize: 16,
    fontWeight: '800',
  },
  offlineBody: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  offlineActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: 4,
  },
  pillBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  pillBtnPrimary: {
    backgroundColor: COLORS.gold,
  },
  pillBtnPrimaryText: {
    color: COLORS.textInverse,
    fontWeight: '800',
    fontSize: 13,
  },
  pillBtnGhost: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  pillBtnGhostText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  errorBanner: {
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    padding: SPACING.md,
  },
  errorBannerText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  loadingCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.xxl * 2,
    alignItems: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: '700',
  },
  setupCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(167, 139, 250, 0.5)',
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  setupEmoji: {
    fontSize: 48,
  },
  setupTitle: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  setupBody: {
    color: COLORS.textSecondary,
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 500,
    lineHeight: 22,
  },
  setupButton: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.purple,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: 14,
    borderRadius: RADII.pill,
  },
  setupButtonText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
  },
  gridMobile: {
    gap: SPACING.md,
  },
  profileCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  profileCardDesktop: {
    flexGrow: 1,
    flexBasis: 190,
    maxWidth: 235,
  },
  profileCardMobile: {
    width: '47.5%',
    flexGrow: 0,
    flexBasis: '47.5%',
    padding: SPACING.md,
  },
  cardTopBadges: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 22,
  },
  activeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  activeTagText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  pinTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: RADII.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  pinTagText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: '800',
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },
  avatarCircleMobile: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  avatarEmoji: {
    fontSize: 44,
  },
  avatarEmojiMobile: {
    fontSize: 34,
  },
  profileName: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  statRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  miniStat: {
    backgroundColor: 'rgba(11, 16, 38, 0.75)',
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  miniStatText: {
    color: COLORS.goldLight,
    fontSize: 12,
    fontWeight: '700',
  },
  enteringText: {
    fontSize: 12,
    fontWeight: '800',
  },
  actionsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'center',
  },
  footerBtn: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: 13,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  leaderboardBtn: {
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    borderColor: 'rgba(251, 191, 36, 0.5)',
  },
  leaderboardBtnText: {
    color: COLORS.goldLight,
    fontSize: 14,
    fontWeight: '800',
  },
  managerBtn: {
    backgroundColor: 'rgba(167, 139, 250, 0.14)',
    borderColor: 'rgba(167, 139, 250, 0.5)',
  },
  managerBtnText: {
    color: COLORS.purple,
    fontSize: 14,
    fontWeight: '800',
  },
  backHomeBtn: {
    backgroundColor: COLORS.astronomy,
    borderColor: COLORS.astronomy,
  },
  backHomeBtnText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: '900',
  },
});
