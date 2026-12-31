import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';
import {
  AVATAR_PRESETS,
  PROFILE_COLORS,
  getAvatarEmoji,
  isValidPin,
  isValidProfileName,
  type ProgressSnapshot,
  type PublicProfile,
} from 'core-logic';
import { PinPadContent } from '../components/PinPadModal';
import {
  ApiRequestError,
  changeAdminPin,
  createLearnerProfile,
  deleteLearnerProfile,
  loginAdminPin,
  logoutAdmin,
  resetLearnerProgress,
  setupAdminPin,
  updateLearnerProfile,
} from '../data/profileApi';

type PinEditMode = 'keep' | 'set' | 'remove';

export interface ProfileManagerScreenProps {
  navigation: any;
  profiles: PublicProfile[];
  adminToken: string | null;
  adminPinConfigured: boolean;
  activeProfileId: string | null;
  onAdminUnlocked: (token: string) => void;
  onAdminLocked: () => void;
  onProfilesChanged: () => Promise<void>;
  onActiveProfileReset: (profile: PublicProfile, progress: ProgressSnapshot) => void;
  onActiveProfileDeleted: () => void;
  onActiveProfileUpdated: (profile: PublicProfile) => void;
}

export default function ProfileManagerScreen({
  navigation,
  profiles,
  adminToken,
  adminPinConfigured,
  activeProfileId,
  onAdminUnlocked,
  onAdminLocked,
  onProfilesChanged,
  onActiveProfileReset,
  onActiveProfileDeleted,
  onActiveProfileUpdated,
}: ProfileManagerScreenProps) {
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Add / Edit learner form state
  const [editingProfile, setEditingProfile] = useState<PublicProfile | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState('');
  const [formAvatar, setFormAvatar] = useState<string>(AVATAR_PRESETS[0].id);
  const [formColor, setFormColor] = useState<string>(PROFILE_COLORS[0]);
  const [pinMode, setPinMode] = useState<PinEditMode>('remove');
  const [formPin, setFormPin] = useState('');
  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Confirmation state per row
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);

  // Parent PIN change state
  const [showChangePin, setShowChangePin] = useState(false);
  const [currentParentPin, setCurrentParentPin] = useState('');
  const [newParentPin, setNewParentPin] = useState('');
  const [confirmParentPin, setConfirmParentPin] = useState('');
  const [pinChangeBusy, setPinChangeBusy] = useState(false);
  const [pinChangeError, setPinChangeError] = useState<string | null>(null);

  const openAddForm = () => {
    setEditingProfile(null);
    setFormName('');
    setFormAvatar(AVATAR_PRESETS[profiles.length % AVATAR_PRESETS.length].id);
    setFormColor(PROFILE_COLORS[profiles.length % PROFILE_COLORS.length]);
    setPinMode('remove');
    setFormPin('');
    setFormError(null);
    setFeedback(null);
    setShowForm(true);
  };

  const openEditForm = (profile: PublicProfile) => {
    setEditingProfile(profile);
    setFormName(profile.name);
    setFormAvatar(profile.avatar);
    setFormColor(profile.color);
    setPinMode(profile.hasPin ? 'keep' : 'remove');
    setFormPin('');
    setFormError(null);
    setFeedback(null);
    setShowForm(true);
  };

  const handleUnlock = async (pin: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = adminPinConfigured ? await loginAdminPin(pin) : await setupAdminPin(pin);
      onAdminUnlocked(res.token);
      await onProfilesChanged();
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        setAuthError('Incorrect Parent PIN. Please try again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Unable to unlock Parent Manager.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveForm = async () => {
    if (!adminToken) return;
    setFormError(null);
    setFeedback(null);

    const trimmed = formName.trim();
    if (!isValidProfileName(trimmed)) {
      setFormError('Please enter a name between 1 and 32 characters.');
      return;
    }

    if (pinMode === 'set' && !isValidPin(formPin)) {
      setFormError('Learner PIN must be exactly 4 digits.');
      return;
    }

    setFormBusy(true);
    try {
      if (!editingProfile) {
        await createLearnerProfile(adminToken, {
          name: trimmed,
          avatar: formAvatar,
          color: formColor,
          pin: pinMode === 'set' ? formPin : null,
        });
        setFeedback(`Added explorer "${trimmed}"!`);
      } else {
        const pinPayload =
          pinMode === 'keep' ? undefined : pinMode === 'remove' ? null : formPin;
        const res = await updateLearnerProfile(adminToken, editingProfile.id, {
          name: trimmed,
          avatar: formAvatar,
          color: formColor,
          pin: pinPayload,
        });
        if (editingProfile.id === activeProfileId) {
          onActiveProfileUpdated(res.profile);
        }
        setFeedback(`Updated explorer "${trimmed}"!`);
      }
      setShowForm(false);
      setEditingProfile(null);
      await onProfilesChanged();
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        onAdminLocked();
        setAuthError('Your Parent session expired. Please unlock again.');
      } else {
        setFormError(err instanceof Error ? err.message : 'Could not save explorer profile.');
      }
    } finally {
      setFormBusy(false);
    }
  };

  const handleReset = async (profile: PublicProfile) => {
    if (!adminToken) return;
    setRowBusyId(profile.id);
    setFeedback(null);
    try {
      const res = await resetLearnerProgress(adminToken, profile.id);
      if (profile.id === activeProfileId) {
        onActiveProfileReset(res.profile, res.progress);
      }
      setConfirmResetId(null);
      setFeedback(`Reset "${profile.name}" back to 0 stars.`);
      await onProfilesChanged();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not reset progress.');
    } finally {
      setRowBusyId(null);
    }
  };

  const handleDelete = async (profile: PublicProfile) => {
    if (!adminToken) return;
    setRowBusyId(profile.id);
    setFeedback(null);
    try {
      await deleteLearnerProfile(adminToken, profile.id);
      if (profile.id === activeProfileId) {
        onActiveProfileDeleted();
      }
      setConfirmDeleteId(null);
      setFeedback(`Removed explorer "${profile.name}".`);
      await onProfilesChanged();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not delete profile.');
    } finally {
      setRowBusyId(null);
    }
  };

  const handleChangeParentPin = async () => {
    if (!adminToken) return;
    setPinChangeError(null);
    setFeedback(null);

    if (!isValidPin(currentParentPin)) {
      setPinChangeError('Enter your current 4-digit Parent PIN.');
      return;
    }
    if (!isValidPin(newParentPin)) {
      setPinChangeError('New Parent PIN must be exactly 4 digits.');
      return;
    }
    if (newParentPin !== confirmParentPin) {
      setPinChangeError('New PIN and confirmation do not match.');
      return;
    }

    setPinChangeBusy(true);
    try {
      await changeAdminPin(adminToken, currentParentPin, newParentPin);
      setCurrentParentPin('');
      setNewParentPin('');
      setConfirmParentPin('');
      setShowChangePin(false);
      setFeedback('Parent PIN updated successfully!');
    } catch (err) {
      setPinChangeError(err instanceof Error ? err.message : 'Could not change Parent PIN.');
    } finally {
      setPinChangeBusy(false);
    }
  };

  const handleLockManager = async () => {
    if (adminToken) {
      try {
        await logoutAdmin(adminToken);
      } catch {
        // Ignore network error on logout
      }
    }
    onAdminLocked();
    navigation.navigate('ProfilePicker');
  };

  if (!adminToken) {
    return (
      <View style={styles.lockedContainer}>
        <PinPadContent
          title={adminPinConfigured ? 'Unlock Parent Manager' : 'Create Parent PIN'}
          subtitle={
            adminPinConfigured
              ? 'Enter your 4-digit Parent PIN to add, edit, reset, or delete explorer profiles.'
              : 'Set up a 4-digit Parent PIN to protect user management.'
          }
          confirmMode={!adminPinConfigured}
          confirmTitle="Confirm your 4-digit Parent PIN"
          accentColor={COLORS.purple}
          busy={authBusy}
          error={authError}
          onSubmit={handleUnlock}
          onCancel={() => navigation.goBack()}
          cancelLabel="Back"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <View style={styles.topActionRow}>
          <View>
            <Text style={styles.sectionEyebrow}>PARENT &amp; ADMIN CONTROLS</Text>
            <Text style={styles.pageHeading}>Manage Explorers ({profiles.length})</Text>
          </View>
          <View style={styles.topButtons}>
            <TouchableOpacity style={styles.addBtn} onPress={openAddForm} activeOpacity={0.85}>
              <Text style={styles.addBtnText}>+ Add Explorer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.lockBtn}
              onPress={() => void handleLockManager()}
              activeOpacity={0.85}
            >
              <Text style={styles.lockBtnText}>🔒 Lock</Text>
            </TouchableOpacity>
          </View>
        </View>

        {feedback ? (
          <View style={styles.feedbackBanner}>
            <Text style={styles.feedbackText}>✓ {feedback}</Text>
          </View>
        ) : null}

        {formError && !showForm ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{formError}</Text>
          </View>
        ) : null}

        {/* Add / Edit Form */}
        {showForm ? (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {editingProfile ? `Edit ${editingProfile.name}` : 'Add New Explorer'}
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>DISPLAY NAME</Text>
              <TextInput
                style={styles.textInput}
                value={formName}
                onChangeText={setFormName}
                placeholder="e.g. Alex, Maya, Sam"
                placeholderTextColor={COLORS.textMuted}
                maxLength={32}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>CHOOSE AVATAR</Text>
              <View style={styles.avatarGrid}>
                {AVATAR_PRESETS.map((preset) => {
                  const selected = preset.id === formAvatar;
                  return (
                    <TouchableOpacity
                      key={preset.id}
                      style={[
                        styles.avatarChoice,
                        selected && { borderColor: formColor, backgroundColor: 'rgba(255,255,255,0.12)' },
                      ]}
                      onPress={() => setFormAvatar(preset.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.avatarChoiceEmoji}>{preset.emoji}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>BADGE COLOR</Text>
              <View style={styles.colorRow}>
                {PROFILE_COLORS.map((hex) => {
                  const selected = hex === formColor;
                  return (
                    <TouchableOpacity
                      key={hex}
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: hex },
                        selected && styles.colorSwatchSelected,
                      ]}
                      onPress={() => setFormColor(hex)}
                      activeOpacity={0.8}
                    />
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>LEARNER 4-DIGIT PIN (OPTIONAL)</Text>
              <View style={styles.modeRow}>
                {editingProfile?.hasPin ? (
                  <>
                    <TouchableOpacity
                      style={[styles.modePill, pinMode === 'keep' && styles.modePillActive]}
                      onPress={() => {
                        setPinMode('keep');
                        setFormPin('');
                      }}
                    >
                      <Text style={[styles.modePillText, pinMode === 'keep' && styles.modePillTextActive]}>
                        Keep Current PIN
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modePill, pinMode === 'set' && styles.modePillActive]}
                      onPress={() => setPinMode('set')}
                    >
                      <Text style={[styles.modePillText, pinMode === 'set' && styles.modePillTextActive]}>
                        Change PIN
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modePill, pinMode === 'remove' && styles.modePillActive]}
                      onPress={() => {
                        setPinMode('remove');
                        setFormPin('');
                      }}
                    >
                      <Text style={[styles.modePillText, pinMode === 'remove' && styles.modePillTextActive]}>
                        Remove PIN
                      </Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      style={[styles.modePill, pinMode === 'remove' && styles.modePillActive]}
                      onPress={() => {
                        setPinMode('remove');
                        setFormPin('');
                      }}
                    >
                      <Text style={[styles.modePillText, pinMode === 'remove' && styles.modePillTextActive]}>
                        No PIN (Fast Tap)
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modePill, pinMode === 'set' && styles.modePillActive]}
                      onPress={() => setPinMode('set')}
                    >
                      <Text style={[styles.modePillText, pinMode === 'set' && styles.modePillTextActive]}>
                        Require 4-digit PIN
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>

              {pinMode === 'set' ? (
                <TextInput
                  style={[styles.textInput, styles.pinInput]}
                  value={formPin}
                  onChangeText={(txt) => setFormPin(txt.replace(/\D/g, '').slice(0, 4))}
                  placeholder="0000"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={4}
                />
              ) : null}
            </View>

            {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

            <View style={styles.formButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setShowForm(false);
                  setFormError(null);
                }}
                disabled={formBusy}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: formColor }]}
                onPress={() => void handleSaveForm()}
                disabled={formBusy}
              >
                <Text style={styles.saveBtnText}>
                  {formBusy ? 'Saving...' : editingProfile ? 'Save Changes' : 'Create Explorer'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Explorer Profiles List */}
        <View style={styles.listCard}>
          {profiles.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No learners added yet</Text>
              <Text style={styles.emptySub}>Tap &quot;+ Add Explorer&quot; above to create your first profile.</Text>
            </View>
          ) : (
            profiles.map((profile) => {
              const isResetting = confirmResetId === profile.id;
              const isDeleting = confirmDeleteId === profile.id;
              const isBusy = rowBusyId === profile.id;
              return (
                <View key={profile.id} style={styles.profileRow}>
                  <View style={styles.rowMain}>
                    <View style={[styles.rowAvatar, { borderColor: profile.color }]}>
                      <Text style={styles.rowEmoji}>{getAvatarEmoji(profile.avatar)}</Text>
                    </View>
                    <View style={styles.rowInfo}>
                      <View style={styles.rowTitleLine}>
                        <Text style={styles.rowName}>{profile.name}</Text>
                        {profile.id === activeProfileId ? (
                          <View style={[styles.tag, { backgroundColor: profile.color }]}>
                            <Text style={styles.tagDarkText}>ACTIVE</Text>
                          </View>
                        ) : null}
                        <View style={styles.tagOutline}>
                          <Text style={styles.tagLightText}>
                            {profile.hasPin ? '🔒 PIN' : 'Open'}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.rowStats}>
                        ⭐ {profile.totalStars} total • 🪐 {profile.astronomyStars} • 🫀{' '}
                        {profile.anatomyStars} • 🧪 {profile.chemistryStars} • 🔥{' '}
                        {profile.streakDays}d
                      </Text>
                    </View>
                  </View>

                  <View style={styles.rowActions}>
                    {isResetting ? (
                      <>
                        <TouchableOpacity
                          style={styles.warnConfirmBtn}
                          disabled={isBusy}
                          onPress={() => void handleReset(profile)}
                        >
                          <Text style={styles.warnConfirmText}>
                            {isBusy ? 'Resetting...' : 'Confirm Reset'}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.smallBtn}
                          onPress={() => setConfirmResetId(null)}
                        >
                          <Text style={styles.smallBtnText}>Cancel</Text>
                        </TouchableOpacity>
                      </>
                    ) : isDeleting ? (
                      <>
                        <TouchableOpacity
                          style={styles.dangerConfirmBtn}
                          disabled={isBusy}
                          onPress={() => void handleDelete(profile)}
                        >
                          <Text style={styles.dangerConfirmText}>
                            {isBusy ? 'Deleting...' : 'Confirm Delete'}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.smallBtn}
                          onPress={() => setConfirmDeleteId(null)}
                        >
                          <Text style={styles.smallBtnText}>Cancel</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <>
                        <TouchableOpacity
                          style={styles.smallBtn}
                          onPress={() => openEditForm(profile)}
                        >
                          <Text style={styles.smallBtnText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.smallWarnBtn}
                          onPress={() => {
                            setConfirmDeleteId(null);
                            setConfirmResetId(profile.id);
                          }}
                        >
                          <Text style={styles.smallWarnText}>Reset Stars</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.smallDangerBtn}
                          onPress={() => {
                            setConfirmResetId(null);
                            setConfirmDeleteId(profile.id);
                          }}
                        >
                          <Text style={styles.smallDangerText}>Delete</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Parent Security Card */}
        <View style={styles.securityCard}>
          <View style={styles.securityHeader}>
            <View>
              <Text style={styles.securityTitle}>Parent Security</Text>
              <Text style={styles.securitySub}>
                Update the 4-digit Parent PIN that guards this Manager.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() => {
                setShowChangePin((v) => !v);
                setPinChangeError(null);
              }}
            >
              <Text style={styles.smallBtnText}>
                {showChangePin ? 'Close' : 'Change Parent PIN'}
              </Text>
            </TouchableOpacity>
          </View>

          {showChangePin ? (
            <View style={styles.pinChangeGrid}>
              <TextInput
                style={[styles.textInput, styles.pinInput]}
                value={currentParentPin}
                onChangeText={(txt) => setCurrentParentPin(txt.replace(/\D/g, '').slice(0, 4))}
                placeholder="Current PIN"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="numeric"
                secureTextEntry
                maxLength={4}
              />
              <TextInput
                style={[styles.textInput, styles.pinInput]}
                value={newParentPin}
                onChangeText={(txt) => setNewParentPin(txt.replace(/\D/g, '').slice(0, 4))}
                placeholder="New 4-digit PIN"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="numeric"
                secureTextEntry
                maxLength={4}
              />
              <TextInput
                style={[styles.textInput, styles.pinInput]}
                value={confirmParentPin}
                onChangeText={(txt) => setConfirmParentPin(txt.replace(/\D/g, '').slice(0, 4))}
                placeholder="Confirm New PIN"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="numeric"
                secureTextEntry
                maxLength={4}
              />
              <TouchableOpacity
                style={styles.savePinBtn}
                disabled={pinChangeBusy}
                onPress={() => void handleChangeParentPin()}
              >
                <Text style={styles.savePinBtnText}>
                  {pinChangeBusy ? 'Updating...' : 'Save Parent PIN'}
                </Text>
              </TouchableOpacity>
              {pinChangeError ? <Text style={styles.errorText}>{pinChangeError}</Text> : null}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  lockedContainer: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  scrollBody: {
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl * 2,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    gap: SPACING.xl,
  },
  topActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  sectionEyebrow: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  pageHeading: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: '900',
  },
  topButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  addBtn: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  addBtnText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: '900',
  },
  lockBtn: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  lockBtnText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  feedbackBanner: {
    backgroundColor: 'rgba(74, 222, 128, 0.14)',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.success,
    padding: SPACING.md,
  },
  feedbackText: {
    color: COLORS.success,
    fontSize: 14,
    fontWeight: '700',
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
  formCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.purple,
    padding: SPACING.xl,
    gap: SPACING.lg,
  },
  formTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '900',
  },
  fieldGroup: {
    gap: SPACING.sm,
  },
  fieldLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  textInput: {
    backgroundColor: COLORS.bgPrimary,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  pinInput: {
    maxWidth: 180,
    letterSpacing: 4,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  avatarChoice: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarChoiceEmoji: {
    fontSize: 26,
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorSwatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.12 }],
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modePill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgPrimary,
  },
  modePillActive: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.purple,
  },
  modePillText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  modePillTextActive: {
    color: COLORS.textPrimary,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
  },
  cancelBtn: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  cancelBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  saveBtn: {
    paddingHorizontal: SPACING.xxl,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  saveBtnText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: '900',
  },
  listCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  emptyBox: {
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800' },
  emptySub: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center' },
  profileRow: {
    backgroundColor: COLORS.bgSurfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  rowMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  rowAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2.5,
    backgroundColor: COLORS.bgPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowEmoji: { fontSize: 26 },
  rowInfo: { flex: 1, minWidth: 0, gap: 4 },
  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  rowName: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  tag: { borderRadius: RADII.pill, paddingHorizontal: 7, paddingVertical: 2 },
  tagDarkText: { color: COLORS.textInverse, fontSize: 10, fontWeight: '900' },
  tagOutline: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  tagLightText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  rowStats: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  rowActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  smallBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  smallBtnText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
  smallWarnBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.5)',
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
  },
  smallWarnText: { color: COLORS.goldLight, fontSize: 12, fontWeight: '700' },
  warnConfirmBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.gold,
  },
  warnConfirmText: { color: COLORS.textInverse, fontSize: 12, fontWeight: '900' },
  smallDangerBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.5)',
    backgroundColor: 'rgba(248, 113, 113, 0.1)',
  },
  smallDangerText: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },
  dangerConfirmBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.danger,
  },
  dangerConfirmText: { color: COLORS.textInverse, fontSize: 12, fontWeight: '900' },
  securityCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  securityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  securityTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
  securitySub: { color: COLORS.textSecondary, fontSize: 13 },
  pinChangeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  savePinBtn: {
    backgroundColor: COLORS.purple,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  savePinBtnText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '800' },
});
