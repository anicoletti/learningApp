import {
  type ProgressSnapshot,
  getAstronomyStars,
  getAnatomyStars,
  getChemistryStars,
  getTotalStars,
  sanitizeProgressSnapshot,
} from './progress.ts';

export { sanitizeProgressSnapshot };

export interface AvatarPreset {
  id: string;
  emoji: string;
  label: string;
}

export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  { id: 'astronaut', emoji: '🧑‍🚀', label: 'Astronaut' },
  { id: 'rocket', emoji: '🚀', label: 'Rocket' },
  { id: 'planet', emoji: '🪐', label: 'Planet' },
  { id: 'dino', emoji: '🦕', label: 'Dino' },
  { id: 'robot', emoji: '🤖', label: 'Robot' },
  { id: 'fox', emoji: '🦊', label: 'Fox' },
  { id: 'owl', emoji: '🦉', label: 'Owl' },
  { id: 'cat', emoji: '🐱', label: 'Cat' },
  { id: 'star', emoji: '⭐', label: 'Star' },
  { id: 'microscope', emoji: '🔬', label: 'Microscope' },
  { id: 'flask', emoji: '🧪', label: 'Flask' },
  { id: 'comet', emoji: '☄️', label: 'Comet' },
];

export const PROFILE_COLORS = [
  '#38BDF8',
  '#FBBF24',
  '#F472B6',
  '#34D399',
  '#A78BFA',
  '#FB923C',
  '#F87171',
  '#2DD4BF',
] as const;

export interface PublicProfile {
  id: string;
  name: string;
  avatar: string;
  color: string;
  hasPin: boolean;
  astronomyStars: number;
  anatomyStars: number;
  chemistryStars: number;
  totalStars: number;
  streakDays: number;
  createdAt: string;
  updatedAt: string;
}

export type LeaderboardSubject = 'all' | 'astronomy' | 'anatomy' | 'chemistry';

export interface LeaderboardEntry extends PublicProfile {
  rank: number;
  subjectStars: number;
}

export function isValidPin(pin: string): boolean {
  return typeof pin === 'string' && /^\d{4}$/.test(pin);
}

export function isValidProfileName(name: string): boolean {
  if (typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= 32;
}

export function getAvatarEmoji(avatarId: string): string {
  const match = AVATAR_PRESETS.find((preset) => preset.id === avatarId);
  return match ? match.emoji : AVATAR_PRESETS[0].emoji;
}

export function computeProgressStats(snapshot: ProgressSnapshot): {
  astronomyStars: number;
  anatomyStars: number;
  chemistryStars: number;
  totalStars: number;
  streakDays: number;
} {
  const streakDays =
    typeof snapshot.streakDays === 'number' && Number.isFinite(snapshot.streakDays)
      ? Math.max(0, Math.floor(snapshot.streakDays))
      : 0;

  return {
    astronomyStars: getAstronomyStars(snapshot),
    anatomyStars: getAnatomyStars(snapshot),
    chemistryStars: getChemistryStars(snapshot),
    totalStars: getTotalStars(snapshot),
    streakDays,
  };
}

function getSubjectStars(profile: PublicProfile, subject: LeaderboardSubject): number {
  switch (subject) {
    case 'astronomy':
      return profile.astronomyStars;
    case 'anatomy':
      return profile.anatomyStars;
    case 'chemistry':
      return profile.chemistryStars;
    case 'all':
    default:
      return profile.totalStars;
  }
}

export function sortLeaderboardEntries(
  profiles: PublicProfile[],
  subject: LeaderboardSubject
): LeaderboardEntry[] {
  const withSubject = profiles.map((profile) => ({
    profile,
    subjectStars: getSubjectStars(profile, subject),
  }));

  withSubject.sort((a, b) => {
    if (b.subjectStars !== a.subjectStars) {
      return b.subjectStars - a.subjectStars;
    }
    if (b.profile.totalStars !== a.profile.totalStars) {
      return b.profile.totalStars - a.profile.totalStars;
    }
    if (b.profile.streakDays !== a.profile.streakDays) {
      return b.profile.streakDays - a.profile.streakDays;
    }
    return a.profile.name.toLowerCase().localeCompare(b.profile.name.toLowerCase());
  });

  const ranked: LeaderboardEntry[] = [];
  for (let i = 0; i < withSubject.length; i += 1) {
    const item = withSubject[i];
    const prev = ranked[i - 1];
    const rank = prev && prev.subjectStars === item.subjectStars ? prev.rank : i + 1;
    ranked.push({
      ...item.profile,
      rank,
      subjectStars: item.subjectStars,
    });
  }

  return ranked;
}
