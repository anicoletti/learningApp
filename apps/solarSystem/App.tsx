import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  COLORS,
  RADII,
  TopBar,
  StatBadge,
  ScreenName,
  RouteParams,
  createInitialNavState,
  pushRoute,
  popRoute,
  replaceRoute,
  canGoBack,
  getScreenMeta,
  getBackLabel,
} from 'shared-ui';
import {
  useProgressStore,
  registerProgressSyncHandler,
  getAvatarEmoji,
  getTotalStars,
  getAstronomyStars,
  getAnatomyStars,
  getChemistryStars,
  createDefaultProgress,
  type ProgressSnapshot,
  type PublicProfile,
} from 'core-logic';

import { planets } from './data/planets';
import {
  clearPendingSync,
  fetchProfileProgress,
  fetchProfiles,
  flushPendingSync,
  loadSavedProfileSession,
  queueProgressSync,
  saveProfileSession,
} from './data/profileApi';
import HomeScreen from './screens/HomeScreen';
import ProfilePickerScreen from './screens/ProfilePickerScreen';
import LeaderboardScreen from './screens/LeaderboardScreen';
import ProfileManagerScreen from './screens/ProfileManagerScreen';
import PlanetDetailScreen from './screens/PlanetDetailScreen';
import Level1Screen from './screens/Level1Screen';
import Level2FunFactsScreen from './screens/Level2FunFactsScreen';
import Level3OrbitalMechanicsScreen from './screens/Level3OrbitalMechanicsScreen';
import Level4BuildPlanetScreen from './screens/Level4BuildPlanetScreen';
import NightSkyScreen from './screens/NightSkyScreen';
import QuizScreen from './screens/QuizScreen';
import Level1GameScreen from './screens/Level1GameScreen';
import SpaceHubScreen from './screens/SpaceHubScreen';
import AnatomyHubScreen from './screens/AnatomyHubScreen';
import AnatomyWeek1Screen from './screens/AnatomyWeek1Screen';
import AnatomyWeek2Screen from './screens/AnatomyWeek2Screen';
import AnatomyGenericScreen from './screens/AnatomyGenericScreen';
import AnatomyArcadeScreen from './screens/AnatomyArcadeScreen';
import ChemistryHubScreen from './screens/ChemistryHubScreen';
import ChemistryLevel1Screen from './screens/ChemistryLevel1Screen';
import ChemistryLevel2Screen from './screens/ChemistryLevel2Screen';
import ChemistryLevel3Screen from './screens/ChemistryLevel3Screen';
import ChemistryLevel4Screen from './screens/ChemistryLevel4Screen';

const AnatomyTissueDefenseScreen = React.lazy(() => import('./screens/AnatomyTissueDefenseScreen'));
const AnatomySkeletonAssemblyScreen = React.lazy(() => import('./screens/AnatomySkeletonAssemblyScreen'));
const AnatomySystemOperatorScreen = React.lazy(() => import('./screens/AnatomySystemOperatorScreen'));
const AnatomyActionPotentialScreen = React.lazy(() => import('./screens/AnatomyActionPotentialScreen'));

const SolarSystem3DScreen = React.lazy(() => import('./screens/SolarSystem3DScreen'));
const SolarSystem2DScreen = React.lazy(() => import('./screens/SolarSystem2DScreen'));

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    ::-webkit-scrollbar { height: 10px; width: 10px; }
    ::-webkit-scrollbar-track { background: rgba(0,0,0,0.3); border-radius: 5px; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.3); border-radius: 5px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.5); }
    html, body, #root { width: 100%; height: 100%; overflow: hidden; }
  `;
  document.head.append(style);
}

export interface AppNavigation {
  navigate: (screenName: ScreenName, params?: RouteParams) => void;
  goBack: () => void;
  replace: (screenName: ScreenName, params?: RouteParams) => void;
}

const NON_ACTIVITY_SCREENS = new Set<ScreenName>([
  'Home',
  'SpaceHub',
  'AnatomyHub',
  'ChemistryHub',
  'ProfilePicker',
  'Leaderboard',
  'ProfileManager',
]);

export default function App() {
  const { width } = useWindowDimensions();
  const isNarrow = width < 520;
  const [navState, setNavState] = useState(() => createInitialNavState('ProfilePicker'));
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [adminPinConfigured, setAdminPinConfigured] = useState(false);
  const [serverOnline, setServerOnline] = useState(true);
  const [profilesLoading, setProfilesLoading] = useState(true);
  const [activeProfile, setActiveProfile] = useState<PublicProfile | null>(null);
  const [profileToken, setProfileToken] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const profileTokenRef = useRef<string | null>(null);
  profileTokenRef.current = profileToken;

  const progress = useProgressStore();
  const totalStars = getTotalStars(progress);
  const astronomyStars = getAstronomyStars(progress);
  const anatomyStars = getAnatomyStars(progress);
  const chemistryStars = getChemistryStars(progress);

  const refreshProfiles = useCallback(async () => {
    setProfilesLoading(true);
    try {
      const res = await fetchProfiles();
      setServerOnline(true);
      setAdminPinConfigured(res.adminPinConfigured);
      setProfiles(res.profiles);
      setActiveProfile((prev) => {
        if (!prev) return null;
        return res.profiles.find((p) => p.id === prev.id) || null;
      });
    } catch {
      setServerOnline(false);
    } finally {
      setProfilesLoading(false);
    }
  }, []);

  // Register debounced cloud sync handler for the active profile
  useEffect(() => {
    registerProgressSyncHandler((profileId, snapshot) => {
      const token = profileTokenRef.current;
      if (!token) return;
      queueProgressSync(
        profileId,
        token,
        snapshot,
        (res) => {
          setActiveProfile(res.profile);
          setProfiles((prev) =>
            prev.map((p) => (p.id === res.profile.id ? res.profile : p))
          );
        }
      );
    });
    return () => {
      registerProgressSyncHandler(null);
    };
  }, []);

  // Bootstrap profiles & restore saved profile session if valid
  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      setProfilesLoading(true);
      try {
        const res = await fetchProfiles();
        if (cancelled) return;
        setServerOnline(true);
        setAdminPinConfigured(res.adminPinConfigured);
        setProfiles(res.profiles);

        const saved = loadSavedProfileSession();
        if (saved && res.profiles.some((p) => p.id === saved.profileId)) {
          try {
            const loaded = await fetchProfileProgress(saved.profileId, saved.profileToken);
            if (cancelled) return;
            setActiveProfile(loaded.profile);
            setProfileToken(saved.profileToken);
            useProgressStore.getState().setActiveProfile(loaded.profile.id, loaded.progress);
            setNavState(createInitialNavState('Home'));
          } catch {
            saveProfileSession(null);
            if (!cancelled) {
              setNavState(createInitialNavState('ProfilePicker'));
            }
          }
        } else {
          if (saved) saveProfileSession(null);
          setNavState(createInitialNavState('ProfilePicker'));
        }
      } catch {
        if (cancelled) return;
        setServerOnline(false);
        setNavState(createInitialNavState('Home'));
      } finally {
        if (!cancelled) {
          setProfilesLoading(false);
        }
      }
    };
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleProfileSelected = (
    profile: PublicProfile,
    snapshot: ProgressSnapshot,
    token: string
  ) => {
    void flushPendingSync();
    setActiveProfile(profile);
    setProfileToken(token);
    saveProfileSession({ profileId: profile.id, profileToken: token });
    setProfiles((prev) => prev.map((p) => (p.id === profile.id ? profile : p)));
    useProgressStore.getState().setActiveProfile(profile.id, snapshot);
  };

  const handleActiveProfileReset = (profile: PublicProfile, snapshot: ProgressSnapshot) => {
    clearPendingSync();
    setActiveProfile(profile);
    setProfiles((prev) => prev.map((p) => (p.id === profile.id ? profile : p)));
    useProgressStore.getState().hydrateProgress(snapshot);
  };

  const handleActiveProfileDeleted = () => {
    clearPendingSync();
    setActiveProfile(null);
    setProfileToken(null);
    saveProfileSession(null);
    useProgressStore.getState().setActiveProfile(null, createDefaultProgress());
  };

  const handleActiveProfileUpdated = (profile: PublicProfile) => {
    setActiveProfile(profile);
    setProfiles((prev) => prev.map((p) => (p.id === profile.id ? profile : p)));
  };

  const navigate = (screenName: ScreenName, params: RouteParams = {}) => {
    setNavState((prev) => pushRoute(prev, screenName, params));
  };

  const goBack = () => {
    setNavState((prev) => popRoute(prev));
  };

  const replace = (screenName: ScreenName, params: RouteParams = {}) => {
    setNavState((prev) => replaceRoute(prev, screenName, params));
  };

  const navigation: AppNavigation = { navigate, goBack, replace };
  const currentScreen = navState.current.screen;
  const routeParams = navState.current.params;
  const screenMeta = getScreenMeta(currentScreen, routeParams);

  let topBarTitle = screenMeta.title;
  if (currentScreen === 'PlanetDetail' && typeof routeParams.planetId === 'string') {
    const matched = planets.find((p) => p.id === routeParams.planetId);
    if (matched) {
      topBarTitle = matched.name;
    }
  } else if (currentScreen === 'Quiz' && typeof routeParams.planetId === 'string') {
    const matched = planets.find((p) => p.id === routeParams.planetId);
    if (matched) {
      topBarTitle = `${matched.name} Quiz`;
    }
  }

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title =
        currentScreen === 'Home' ? "Sol's Science Hub" : `${topBarTitle} - Sol's Science Hub`;
    }
  }, [currentScreen, topBarTitle]);

  useEffect(() => {
    if (!NON_ACTIVITY_SCREENS.has(currentScreen)) {
      progress.setLastActivity({
        screen: currentScreen,
        params: routeParams,
        label: topBarTitle,
      });
    }
  }, [currentScreen, JSON.stringify(routeParams)]);

  const renderProfileChip = () => {
    const emoji = activeProfile ? getAvatarEmoji(activeProfile.avatar) : '👤';
    const borderColor = activeProfile ? activeProfile.color : COLORS.borderStrong;
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Switch or manage explorer profiles"
        style={[
          styles.profileChip,
          isNarrow && styles.profileChipCompact,
          { borderColor },
        ]}
        onPress={() => navigate('ProfilePicker')}
        activeOpacity={0.82}
      >
        <Text style={styles.profileChipEmoji}>{emoji}</Text>
        {!isNarrow ? (
          <Text style={styles.profileChipName} numberOfLines={1}>
            {activeProfile ? activeProfile.name : 'Profiles'}
          </Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  const renderTopBarRight = () => {
    const streak = Math.max(1, progress.streakDays);
    if (currentScreen === 'Home') {
      return (
        <View style={styles.badgeRow}>
          <StatBadge
            icon="⭐"
            label={isNarrow ? `${totalStars}` : `${totalStars} Stars`}
            tone="gold"
            compact={isNarrow}
          />
          {!isNarrow ? (
            <StatBadge
              icon="🔥"
              label={`${streak} Day Streak`}
              tone="neutral"
              compact={false}
            />
          ) : null}
          {renderProfileChip()}
        </View>
      );
    }
    if (
      currentScreen === 'SpaceHub' ||
      currentScreen === 'PlanetDetail' ||
      currentScreen === 'Level1' ||
      currentScreen === 'Level2FunFacts' ||
      currentScreen === 'Level3OrbitalMechanics' ||
      currentScreen === 'Level4BuildPlanet' ||
      currentScreen === 'NightSkyView'
    ) {
      return (
        <StatBadge
          icon="⭐"
          label={isNarrow ? `${astronomyStars}` : `${astronomyStars} Stars`}
          tone="gold"
          compact={isNarrow}
        />
      );
    }
    if (currentScreen === 'AnatomyHub') {
      return (
        <StatBadge
          icon="⭐"
          label={
            isNarrow
              ? `${progress.completedAnatomyWeeks.length}/12`
              : `${progress.completedAnatomyWeeks.length}/12 • ${anatomyStars} Stars`
          }
          tone="gold"
          compact={isNarrow}
        />
      );
    }
    if (
      currentScreen === 'ChemistryHub' ||
      currentScreen === 'ChemistryLevel1' ||
      currentScreen === 'ChemistryLevel2' ||
      currentScreen === 'ChemistryLevel3' ||
      currentScreen === 'ChemistryLevel4'
    ) {
      return (
        <StatBadge
          icon="⭐"
          label={isNarrow ? `${chemistryStars}` : `${chemistryStars} Stars`}
          tone="gold"
          compact={isNarrow}
        />
      );
    }
    return null;
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'ProfilePicker':
        return (
          <ProfilePickerScreen
            navigation={navigation}
            profiles={profiles}
            adminPinConfigured={adminPinConfigured}
            adminToken={adminToken}
            activeProfileId={activeProfile?.id ?? null}
            serverOnline={serverOnline}
            loading={profilesLoading}
            onRefreshProfiles={refreshProfiles}
            onProfileSelected={handleProfileSelected}
            onAdminUnlocked={setAdminToken}
            onContinueGuest={() => navigate('Home')}
          />
        );
      case 'Leaderboard':
        return (
          <LeaderboardScreen
            navigation={navigation}
            activeProfileId={activeProfile?.id ?? null}
            profiles={profiles}
            serverOnline={serverOnline}
          />
        );
      case 'ProfileManager':
        return (
          <ProfileManagerScreen
            navigation={navigation}
            profiles={profiles}
            adminToken={adminToken}
            adminPinConfigured={adminPinConfigured}
            activeProfileId={activeProfile?.id ?? null}
            onAdminUnlocked={(token) => setAdminToken(token)}
            onAdminLocked={() => setAdminToken(null)}
            onProfilesChanged={refreshProfiles}
            onActiveProfileReset={handleActiveProfileReset}
            onActiveProfileDeleted={handleActiveProfileDeleted}
            onActiveProfileUpdated={handleActiveProfileUpdated}
          />
        );
      case 'Level1Game':
        return <Level1GameScreen navigation={navigation} />;
      case 'Quiz':
        return <QuizScreen navigation={navigation} routeParams={routeParams} />;
      case 'Level1':
        return <Level1Screen navigation={navigation} />;
      case 'Level2FunFacts':
        return <Level2FunFactsScreen navigation={navigation} />;
      case 'Level3OrbitalMechanics':
        return <Level3OrbitalMechanicsScreen navigation={navigation} />;
      case 'Level4BuildPlanet':
        return <Level4BuildPlanetScreen navigation={navigation} />;
      case 'NightSkyView':
        return <NightSkyScreen navigation={navigation} />;
      case 'PlanetDetail':
        return <PlanetDetailScreen navigation={navigation} routeParams={routeParams} />;
      case 'SpaceHub':
        return <SpaceHubScreen navigation={navigation} />;
      case 'AnatomyHub':
        return <AnatomyHubScreen navigation={navigation} />;
      case 'AnatomyWeek1':
        return <AnatomyWeek1Screen navigation={navigation} />;
      case 'AnatomyWeek2':
        return <AnatomyWeek2Screen navigation={navigation} />;
      case 'AnatomyWeek':
        return (
          <AnatomyGenericScreen
            key={String(routeParams?.week ?? '3')}
            navigation={navigation}
            routeParams={routeParams}
          />
        );
      case 'AnatomyArcade':
        return (
          <AnatomyArcadeScreen
            key={String(routeParams?.week ?? '5')}
            navigation={navigation}
            routeParams={routeParams}
          />
        );
      case 'ChemistryHub':
        return <ChemistryHubScreen navigation={navigation} />;
      case 'ChemistryLevel1':
        return <ChemistryLevel1Screen navigation={navigation} />;
      case 'ChemistryLevel2':
        return <ChemistryLevel2Screen navigation={navigation} />;
      case 'ChemistryLevel3':
        return <ChemistryLevel3Screen navigation={navigation} />;
      case 'ChemistryLevel4':
        return <ChemistryLevel4Screen navigation={navigation} />;
      case 'AnatomyTissueDefense':
        return <AnatomyTissueDefenseScreen navigation={navigation} />;
      case 'AnatomySkeletonAssembly':
        return <AnatomySkeletonAssemblyScreen navigation={navigation} />;
      case 'AnatomySystemOperator':
        return <AnatomySystemOperatorScreen navigation={navigation} />;
      case 'AnatomyActionPotential':
        return <AnatomyActionPotentialScreen navigation={navigation} />;
      case 'SolarSystem3D':
        return <SolarSystem3DScreen navigation={navigation} />;
      case 'SolarSystem2D':
        return <SolarSystem2DScreen navigation={navigation} />;
      case 'Home':
      default:
        return (
          <HomeScreen
            navigation={navigation}
            activeProfile={activeProfile}
            serverOnline={serverOnline}
          />
        );
    }
  };

  const showBack =
    currentScreen === 'ProfilePicker'
      ? !!activeProfile || !serverOnline
      : canGoBack(navState);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <TopBar
        title={topBarTitle}
        showBrandLogo={currentScreen === 'Home'}
        onBack={showBack ? goBack : undefined}
        backLabel={getBackLabel(navState)}
        accentColor={screenMeta.accent}
        rightSlot={renderTopBarRight()}
      />
      <View style={styles.screenBody}>
        <React.Suspense
          fallback={
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          }
        >
          {renderScreen()}
        </React.Suspense>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  screenBody: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(19, 27, 54, 0.92)',
    borderWidth: 1.5,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 6,
    maxWidth: 140,
  },
  profileChipCompact: {
    width: 32,
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 0,
    paddingVertical: 0,
    justifyContent: 'center',
  },
  profileChipEmoji: {
    fontSize: 15,
  },
  profileChipName: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    flexShrink: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bgPrimary,
  },
  loadingText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});
