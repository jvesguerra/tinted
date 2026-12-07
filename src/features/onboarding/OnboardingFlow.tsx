import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AREA_COLORS, createStarterDraftAreas, getColorOption } from '../../domain/colors';
import { normalizeAreaName, validateAreaName } from '../../domain/analytics';
import type { LifeArea, OnboardingDraftArea } from '../../domain/types';
import type { SaveOnboardingAreaInput } from '../../data/repository';
import type { Result } from '../../domain/result';
import {
  ColorSwatchPicker,
  EditorialCard,
  GhostButton,
  PrimaryButton,
  Text,
} from '../../ui/components';
import { radius, spacing, theme } from '../../ui/theme';

const SAMPLE_WEEK_COLUMNS: { day: string; colors: string[] }[] = [
  { day: 'M', colors: ['#16A34A', '#2563EB', '#2563EB', '#2563EB', '#9333EA'] },
  { day: 'T', colors: ['#2563EB', '#2563EB', '#2563EB', '#E53935'] },
  { day: 'W', colors: ['#16A34A', '#2563EB', '#2563EB', '#9333EA', '#9333EA'] },
  { day: 'T', colors: ['#2563EB', '#2563EB', '#2563EB', '#E53935'] },
  { day: 'F', colors: ['#16A34A', '#2563EB', '#2563EB', '#9333EA'] },
  { day: 'S', colors: ['#16A34A', '#9333EA', '#E53935'] },
  { day: 'S', colors: ['#9333EA', '#9333EA'] },
];

function buildInitialDrafts(existingAreas: LifeArea[]): OnboardingDraftArea[] {
  if (existingAreas.length === 0) {
    return createStarterDraftAreas();
  }
  return existingAreas.map((area) => ({
    id: area.id,
    name: area.name,
    subtitle: '',
    color: area.color,
    enabled: true,
  }));
}

export function OnboardingFlow({
  existingAreas,
  onComplete,
  onCancel,
}: {
  existingAreas: LifeArea[];
  onComplete: (areas: SaveOnboardingAreaInput[]) => Promise<Result<LifeArea[]>>;
  onCancel?: () => void;
}) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [drafts, setDrafts] = useState<OnboardingDraftArea[]>(() =>
    buildInitialDrafts(existingAreas),
  );
  const [newAreaName, setNewAreaName] = useState('');
  const [expandedColorId, setExpandedColorId] = useState<string | null>(
    () => buildInitialDrafts(existingAreas)[0]?.id ?? null,
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const enabledDrafts = useMemo(
    () => drafts.filter((draft) => draft.enabled && normalizeAreaName(draft.name).length > 0),
    [drafts],
  );

  function toggleDraft(id: string) {
    setErrorMessage('');
    setDrafts((current) =>
      current.map((draft) => (draft.id === id ? { ...draft, enabled: !draft.enabled } : draft)),
    );
  }

  function renameDraft(id: string, name: string) {
    setErrorMessage('');
    setDrafts((current) =>
      current.map((draft) => (draft.id === id ? { ...draft, name } : draft)),
    );
  }

  function recolorDraft(id: string, color: string) {
    setErrorMessage('');
    setDrafts((current) =>
      current.map((draft) => (draft.id === id ? { ...draft, color } : draft)),
    );
  }

  function handleAddCustomArea() {
    const clean = normalizeAreaName(newAreaName);
    const validationError = validateAreaName(
      clean,
      drafts.map((draft) => draft.name),
    );
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const usedColors = new Set(drafts.map((draft) => draft.color.toUpperCase()));
    const nextColor =
      AREA_COLORS.find((option) => !usedColors.has(option.hex.toUpperCase()))?.hex ??
      AREA_COLORS[drafts.length % AREA_COLORS.length].hex;

    const id = `area-custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setDrafts((current) => [
      ...current,
      { id, name: clean, subtitle: 'custom life area', color: nextColor, enabled: true },
    ]);
    setNewAreaName('');
    setErrorMessage('');
  }

  function goToColorStep() {
    if (enabledDrafts.length === 0) {
      setErrorMessage('Keep or add at least one life area to continue.');
      return;
    }
    const seen = new Set<string>();
    for (const draft of enabledDrafts) {
      const normalized = normalizeAreaName(draft.name).toLowerCase();
      if (seen.has(normalized)) {
        setErrorMessage(`"${normalizeAreaName(draft.name)}" is listed more than once.`);
        return;
      }
      seen.add(normalized);
    }
    setErrorMessage('');
    setExpandedColorId(enabledDrafts[0]?.id ?? null);
    setStep(2);
  }

  async function submitAreas(sourceDrafts: OnboardingDraftArea[]) {
    setSaving(true);
    setErrorMessage('');
    const result = await onComplete(
      sourceDrafts.map((draft) => ({
        id: draft.id,
        name: normalizeAreaName(draft.name),
        color: draft.color,
      })),
    );
    setSaving(false);
    if (!result.ok) {
      setErrorMessage(result.message);
    }
  }

  async function handleQuickStart() {
    const starters = existingAreas.length > 0 ? drafts.filter((d) => d.enabled) : createStarterDraftAreas();
    await submitAreas(starters);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            {step > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={() => {
                  setErrorMessage('');
                  setStep((current) => (current === 2 ? 1 : 0));
                }}
                style={styles.backButton}
              >
                <Text style={styles.backButtonText}>← Back</Text>
              </Pressable>
            ) : onCancel ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close onboarding"
                onPress={onCancel}
                style={styles.backButton}
              >
                <Text style={styles.backButtonText}>Close</Text>
              </Pressable>
            ) : (
              <Text style={styles.brandMark}>color your day.</Text>
            )}
          </View>

          <View style={styles.progressRow} accessibilityLabel={`Step ${step + 1} of 3`}>
            {[0, 1, 2].map((index) => (
              <View
                key={index}
                style={[
                  styles.progressSegment,
                  index <= step && styles.progressSegmentActive,
                ]}
              />
            ))}
          </View>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {step === 0 ? (
            <View style={styles.stepSection}>
              <Text style={styles.kicker}>A 2-STEP SETUP</Text>
              <Text style={styles.heroTitle}>
                Color your day.{'\n'}See what actually matters.
              </Text>
              <Text style={styles.lead}>
                Your days feel full, yet the things that matter get pushed to someday. Give each
                life area a color and paint your day in seconds.
              </Text>

              <EditorialCard style={styles.previewCard}>
                <Text style={styles.previewCardLabel}>ONE GLANCE AT YOUR WEEK</Text>
                <View style={styles.sampleWeekGrid}>
                  {SAMPLE_WEEK_COLUMNS.map((col, idx) => (
                    <View key={`${col.day}-${idx}`} style={styles.sampleWeekCol}>
                      <View style={styles.sampleStack}>
                        {col.colors.map((hex, blockIdx) => (
                          <View
                            key={blockIdx}
                            style={[styles.sampleBlock, { backgroundColor: hex }]}
                          />
                        ))}
                      </View>
                      <Text style={styles.sampleDayLabel}>{col.day}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.highlightBox}>
                  <View style={styles.missingDot} />
                  <Text style={styles.highlightText}>
                    A missing color is an area you haven&apos;t made room for yet.
                  </Text>
                </View>
              </EditorialCard>

              <View style={styles.stepPreviewList}>
                <View style={styles.stepPreviewItem}>
                  <Text style={styles.stepPreviewNum}>01</Text>
                  <Text style={styles.stepPreviewLabel}>Name your life areas</Text>
                </View>
                <View style={styles.stepPreviewItem}>
                  <Text style={styles.stepPreviewNum}>02</Text>
                  <Text style={styles.stepPreviewLabel}>Give each area a color</Text>
                </View>
              </View>
            </View>
          ) : null}

          {step === 1 ? (
            <View style={styles.stepSection}>
              <Text style={styles.stepNumber}>01</Text>
              <Text style={styles.stepTitle}>Name your life areas.</Text>
              <Text style={styles.lead}>
                You can&apos;t protect your time until you know what it&apos;s for. Pick the parts
                of life that matter right now.
              </Text>

              <View style={styles.areaList}>
                {drafts.map((draft) => {
                  const colorInfo = getColorOption(draft.color);
                  return (
                    <View
                      key={draft.id}
                      style={[
                        styles.draftRow,
                        !draft.enabled && styles.draftRowDisabled,
                      ]}
                    >
                      <Pressable
                        accessibilityRole="checkbox"
                        accessibilityLabel={`Include ${draft.name || 'life area'}`}
                        accessibilityState={{ checked: draft.enabled }}
                        onPress={() => toggleDraft(draft.id)}
                        style={styles.checkboxHit}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            draft.enabled && {
                              backgroundColor: colorInfo.hex,
                              borderColor: colorInfo.hex,
                            },
                          ]}
                        >
                          {draft.enabled ? (
                            <Text style={[styles.checkboxMark, { color: colorInfo.ink }]}>✓</Text>
                          ) : null}
                        </View>
                      </Pressable>

                      <View style={styles.draftTextWrap}>
                        <TextInput
                          value={draft.name}
                          onChangeText={(text) => renameDraft(draft.id, text)}
                          placeholder="Area name"
                          placeholderTextColor={theme.inkMuted}
                          maxLength={28}
                          style={[
                            styles.draftInput,
                            !draft.enabled && styles.draftInputDisabled,
                          ]}
                          accessibilityLabel={`Rename ${draft.name || 'life area'}`}
                        />
                        {draft.subtitle ? (
                          <Text style={styles.draftSubtitle}>{draft.subtitle}</Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>

              <View style={styles.addRow}>
                <TextInput
                  value={newAreaName}
                  onChangeText={(text) => {
                    setNewAreaName(text);
                    setErrorMessage('');
                  }}
                  onSubmitEditing={handleAddCustomArea}
                  placeholder="Add another area (e.g. Rest, Family)"
                  placeholderTextColor={theme.inkMuted}
                  maxLength={28}
                  returnKeyType="done"
                  style={styles.addInput}
                  accessibilityLabel="New life area name"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add life area"
                  onPress={handleAddCustomArea}
                  style={({ pressed }) => [
                    styles.addButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {step === 2 ? (
            <View style={styles.stepSection}>
              <Text style={styles.stepNumber}>02</Text>
              <Text style={styles.stepTitle}>Give each area a color.</Text>
              <Text style={styles.lead}>
                Tap an area below to customize its color. One glance will show where your day goes.
              </Text>

              <EditorialCard style={styles.palettePreviewCard}>
                <Text style={styles.previewCardLabel}>YOUR DAY PALETTE</Text>
                <View style={styles.paletteBar}>
                  {enabledDrafts.map((draft) => {
                    const colorInfo = getColorOption(draft.color);
                    return (
                      <View
                        key={draft.id}
                        style={[styles.paletteSegment, { backgroundColor: colorInfo.hex }]}
                      />
                    );
                  })}
                </View>
                <View style={styles.paletteLegend}>
                  {enabledDrafts.map((draft) => (
                    <View key={draft.id} style={styles.legendChip}>
                      <View style={[styles.legendDot, { backgroundColor: draft.color }]} />
                      <Text style={styles.legendLabel}>{normalizeAreaName(draft.name)}</Text>
                    </View>
                  ))}
                </View>
              </EditorialCard>

              <View style={styles.colorCardList}>
                {enabledDrafts.map((draft) => {
                  const colorInfo = getColorOption(draft.color);
                  const expanded = expandedColorId === draft.id;
                  return (
                    <View key={draft.id} style={styles.colorCard}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Customize color for ${draft.name}, currently ${colorInfo.name}`}
                        onPress={() =>
                          setExpandedColorId((current) => (current === draft.id ? null : draft.id))
                        }
                        style={styles.colorCardHeader}
                      >
                        <Text style={styles.colorCardName}>{normalizeAreaName(draft.name)}</Text>
                        <View style={styles.colorBadgeRow}>
                          <Text style={styles.colorNameLabel}>{colorInfo.name.toUpperCase()}</Text>
                          <View
                            style={[styles.colorSquare, { backgroundColor: colorInfo.hex }]}
                          />
                        </View>
                      </Pressable>

                      {expanded ? (
                        <View style={styles.swatchContainer}>
                          <ColorSwatchPicker
                            selectedHex={draft.color}
                            onSelect={(hex) => recolorDraft(draft.id, hex)}
                            labelPrefix={`Set ${draft.name} color to`}
                          />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null}

          {errorMessage ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.footer}>
          {step === 0 ? (
            <>
              <PrimaryButton label="Set up my life areas" onPress={() => setStep(1)} />
              <GhostButton
                label="Skip with starter areas"
                onPress={handleQuickStart}
                disabled={saving}
              />
            </>
          ) : null}

          {step === 1 ? (
            <PrimaryButton label="Next: pick colors" onPress={goToColorStep} />
          ) : null}

          {step === 2 ? (
            <PrimaryButton
              label={saving ? 'Saving...' : 'Start coloring my day'}
              onPress={() => submitAreas(enabledDrafts)}
              disabled={saving}
            />
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  topBarLeft: {
    minHeight: 40,
    justifyContent: 'center',
  },
  brandMark: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: theme.ink,
  },
  backButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingRight: spacing.md,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.inkSecondary,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
  },
  progressSegment: {
    width: 24,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: theme.border,
  },
  progressSegmentActive: {
    backgroundColor: theme.ink,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  stepSection: {
    gap: spacing.lg,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: theme.inkMuted,
  },
  heroTitle: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -1.1,
    color: theme.ink,
  },
  stepNumber: {
    fontSize: 40,
    lineHeight: 42,
    fontWeight: '800',
    letterSpacing: -1.2,
    color: theme.accent,
  },
  stepTitle: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.9,
    color: theme.ink,
    marginTop: -spacing.sm,
  },
  lead: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.inkSecondary,
  },
  previewCard: {
    gap: spacing.md,
  },
  previewCardLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: theme.inkMuted,
  },
  sampleWeekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 8,
    paddingVertical: spacing.sm,
  },
  sampleWeekCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  sampleStack: {
    width: '100%',
    gap: 4,
    justifyContent: 'flex-end',
    minHeight: 88,
  },
  sampleBlock: {
    width: '100%',
    height: 14,
    borderRadius: 4,
  },
  sampleDayLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.inkMuted,
  },
  highlightBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  missingDot: {
    width: 12,
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: '#EAB308',
    borderWidth: 1.5,
    borderColor: theme.white,
  },
  highlightText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: theme.ink,
  },
  stepPreviewList: {
    gap: spacing.sm,
  },
  stepPreviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  stepPreviewNum: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.accent,
    width: 26,
  },
  stepPreviewLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.ink,
  },
  areaList: {
    gap: spacing.sm,
  },
  draftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  draftRowDisabled: {
    opacity: 0.55,
  },
  checkboxHit: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: theme.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.white,
  },
  checkboxMark: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 15,
  },
  draftTextWrap: {
    flex: 1,
    gap: 2,
  },
  draftInput: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.ink,
    paddingVertical: 2,
  },
  draftInputDisabled: {
    textDecorationLine: 'line-through',
    color: theme.inkMuted,
  },
  draftSubtitle: {
    fontSize: 12,
    color: theme.inkMuted,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  addInput: {
    flex: 1,
    minHeight: 48,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: theme.ink,
  },
  addButton: {
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: theme.ink,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: theme.white,
    fontSize: 14,
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  palettePreviewCard: {
    gap: spacing.md,
  },
  paletteBar: {
    flexDirection: 'row',
    height: 16,
    borderRadius: radius.pill,
    overflow: 'hidden',
    gap: 3,
  },
  paletteSegment: {
    flex: 1,
    borderRadius: 3,
  },
  paletteLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  legendLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.inkSecondary,
  },
  colorCardList: {
    gap: spacing.sm,
  },
  colorCard: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  colorCardHeader: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  colorCardName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.ink,
  },
  colorBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  colorNameLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: theme.inkMuted,
  },
  colorSquare: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  swatchContainer: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
    backgroundColor: theme.white,
    padding: spacing.md,
  },
  errorBanner: {
    marginTop: spacing.md,
    backgroundColor: theme.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: {
    color: theme.danger,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    backgroundColor: theme.bg,
  },
});
