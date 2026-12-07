import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text as RNText,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { AREA_COLORS } from '../domain/colors';
import { radius, spacing, theme } from './theme';

export function Text({ style, ...props }: TextProps) {
  return <RNText {...props} style={[styles.baseText, style]} />;
}

export function PrimaryButton({
  label,
  disabled,
  style,
  ...props
}: PressableProps & { label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...props}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      <Text style={styles.primaryButtonLabel}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  disabled,
  style,
  ...props
}: PressableProps & { label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...props}
      style={({ pressed }) => [
        styles.secondaryButton,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      <Text style={styles.secondaryButtonLabel}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({
  label,
  disabled,
  style,
  ...props
}: PressableProps & { label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...props}
      style={({ pressed }) => [
        styles.ghostButton,
        pressed && !disabled && styles.ghostPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      <Text style={styles.ghostButtonLabel}>{label}</Text>
    </Pressable>
  );
}

export function ColorSwatchPicker({
  selectedHex,
  onSelect,
  labelPrefix = 'Choose color',
}: {
  selectedHex: string;
  onSelect: (hex: string) => void;
  labelPrefix?: string;
}) {
  const normalizedSelected = selectedHex.toUpperCase();
  return (
    <View style={styles.swatchGrid}>
      {AREA_COLORS.map((option) => {
        const selected = option.hex.toUpperCase() === normalizedSelected;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityLabel={`${labelPrefix} ${option.name}`}
            accessibilityState={{ selected }}
            onPress={() => onSelect(option.hex)}
            style={({ pressed }) => [
              styles.swatchTouchTarget,
              pressed && styles.swatchPressed,
            ]}
          >
            <View
              style={[
                styles.swatchRing,
                selected && { borderColor: theme.ink, borderWidth: 2.5 },
              ]}
            >
              <View style={[styles.swatchDot, { backgroundColor: option.hex }]}>
                {selected ? (
                  <Text style={[styles.swatchCheck, { color: option.ink }]}>✓</Text>
                ) : null}
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function EditorialCard({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  baseText: {
    color: theme.ink,
    fontSize: 15,
    lineHeight: 22,
  },
  primaryButton: {
    minHeight: 52,
    borderRadius: radius.pill,
    backgroundColor: theme.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  primaryButtonLabel: {
    color: theme.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  secondaryButton: {
    minHeight: 48,
    borderRadius: radius.pill,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  secondaryButtonLabel: {
    color: theme.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  ghostButton: {
    minHeight: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ghostButtonLabel: {
    color: theme.inkSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  ghostPressed: {
    backgroundColor: theme.surface,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  swatchTouchTarget: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchPressed: {
    opacity: 0.75,
  },
  swatchRing: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  swatchDot: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchCheck: {
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 16,
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.border,
    padding: spacing.lg,
  },
});
