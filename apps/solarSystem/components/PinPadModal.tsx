import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, RADII, SPACING } from 'shared-ui';

export interface PinPadContentProps {
  title: string;
  subtitle?: string;
  confirmMode?: boolean;
  confirmTitle?: string;
  accentColor?: string;
  busy?: boolean;
  error?: string | null;
  submitLabel?: string;
  onSubmit: (pin: string) => void | Promise<void>;
  onCancel?: () => void;
  cancelLabel?: string;
}

const KEY_ROWS: string[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['CLR', '0', 'DEL'],
];

export function PinPadContent({
  title,
  subtitle,
  confirmMode = false,
  confirmTitle = 'Confirm your 4-digit PIN',
  accentColor = COLORS.gold,
  busy = false,
  error = null,
  onSubmit,
  onCancel,
  cancelLabel = 'Cancel',
}: PinPadContentProps) {
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [digits, setDigits] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setStep('enter');
    setFirstPin('');
    setDigits('');
    setLocalError(null);
  }, [title, confirmMode]);

  useEffect(() => {
    if (error) {
      setDigits('');
    }
  }, [error]);

  const handleComplete = (completed: string) => {
    if (confirmMode && step === 'enter') {
      setFirstPin(completed);
      setDigits('');
      setLocalError(null);
      setStep('confirm');
      return;
    }
    if (confirmMode && step === 'confirm') {
      if (completed !== firstPin) {
        setLocalError('PINs did not match. Please try again.');
        setStep('enter');
        setFirstPin('');
        setDigits('');
        return;
      }
    }
    setLocalError(null);
    void onSubmit(completed);
  };

  const handleDigit = (d: string) => {
    if (busy || digits.length >= 4) return;
    setLocalError(null);
    const next = digits + d;
    setDigits(next);
    if (next.length === 4) {
      setTimeout(() => handleComplete(next), 90);
    }
  };

  const handleBackspace = () => {
    if (busy || digits.length === 0) return;
    setLocalError(null);
    setDigits((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (busy) return;
    setLocalError(null);
    setDigits('');
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (busy) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape' && onCancel) {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const shownError = localError || error;
  const displayTitle = confirmMode && step === 'confirm' ? confirmTitle : title;

  return (
    <View style={styles.card}>
      <Text style={[styles.lockGlyph, { color: accentColor }]}>🔒</Text>
      <Text style={styles.title}>{displayTitle}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      <View style={styles.dotsRow}>
        {[0, 1, 2, 3].map((i) => {
          const filled = i < digits.length;
          return (
            <View
              key={i}
              style={[
                styles.dot,
                filled && { backgroundColor: accentColor, borderColor: accentColor },
              ]}
            />
          );
        })}
      </View>

      {shownError ? <Text style={styles.errorText}>{shownError}</Text> : <View style={styles.errorSpacer} />}

      <View style={styles.keypad}>
        {KEY_ROWS.map((row, rIdx) => (
          <View key={rIdx} style={styles.keyRow}>
            {row.map((key) => {
              const isAction = key === 'CLR' || key === 'DEL';
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.keyBtn, isAction && styles.keyBtnAction]}
                  disabled={busy}
                  activeOpacity={0.75}
                  onPress={() => {
                    if (key === 'CLR') handleClear();
                    else if (key === 'DEL') handleBackspace();
                    else handleDigit(key);
                  }}
                >
                  <Text style={[styles.keyText, isAction && styles.keyTextAction]}>
                    {key === 'DEL' ? '⌫' : key}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {busy ? <Text style={styles.busyText}>Checking PIN...</Text> : null}

      {onCancel ? (
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} disabled={busy}>
          <Text style={styles.cancelText}>{cancelLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export interface PinPadModalProps extends PinPadContentProps {
  visible: boolean;
}

export default function PinPadModal({ visible, ...rest }: PinPadModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={rest.onCancel}>
      <View style={styles.backdrop}>
        <PinPadContent {...rest} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 10, 26, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  lockGlyph: {
    fontSize: 30,
    marginBottom: 2,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    backgroundColor: 'transparent',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    minHeight: 20,
  },
  errorSpacer: {
    minHeight: 20,
  },
  keypad: {
    width: '100%',
    gap: 10,
    marginTop: SPACING.xs,
  },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  keyBtn: {
    width: 76,
    height: 58,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyBtnAction: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  keyText: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  keyTextAction: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  busyText: {
    color: COLORS.astronomy,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  cancelBtn: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  cancelText: {
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
});
