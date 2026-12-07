import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { AREA_COLORS, getColorOption } from '../../domain/colors';
import type { Result } from '../../domain/result';
import type { LifeArea } from '../../domain/types';
import {
  ColorSwatchPicker,
  EditorialCard,
  GhostButton,
  PrimaryButton,
  SecondaryButton,
  Text,
} from '../../ui/components';
import { radius, spacing, theme } from '../../ui/theme';

export function AreasManager({
  areas,
  onAddArea,
  onEditArea,
  onRemoveArea,
  onReplayOnboarding,
}: {
  areas: LifeArea[];
  onAddArea: (input: { name: string; color: string }) => Promise<Result<LifeArea>>;
  onEditArea: (id: string, input: { name: string; color: string }) => Promise<Result<LifeArea>>;
  onRemoveArea: (id: string) => Promise<Result<void>>;
  onReplayOnboarding: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState<string>(AREA_COLORS[0].hex);

  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<string>(() => {
    const used = new Set(areas.map((area) => area.color.toUpperCase()));
    return (
      AREA_COLORS.find((option) => !used.has(option.hex.toUpperCase()))?.hex ??
      AREA_COLORS[0].hex
    );
  });

  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  function startEditing(area: LifeArea) {
    setMessage('');
    setEditingId(area.id);
    setEditName(area.name);
    setEditColor(area.color);
  }

  async function saveEdit(id: string) {
    setBusy(true);
    setMessage('');
    const result = await onEditArea(id, { name: editName, color: editColor });
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setEditingId(null);
  }

  async function handleDelete(id: string) {
    setBusy(true);
    setMessage('');
    const result = await onRemoveArea(id);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    if (editingId === id) {
      setEditingId(null);
    }
  }

  async function handleCreate() {
    setBusy(true);
    setMessage('');
    const result = await onAddArea({ name: newName, color: newColor });
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setNewName('');
    const nextIdx = (areas.length + 1) % AREA_COLORS.length;
    setNewColor(AREA_COLORS[nextIdx].hex);
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.intro}>
          <Text style={styles.subtitle}>
            Name the parts of your life that matter right now and give each one a color.
          </Text>
        </View>

        {message ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorText}>{message}</Text>
          </View>
        ) : null}

        <View style={styles.list}>
          {areas.map((area) => {
            const colorInfo = getColorOption(area.color);
            const isEditing = editingId === area.id;

            if (isEditing) {
              return (
                <EditorialCard key={area.id} style={styles.editCard}>
                  <Text style={styles.fieldLabel}>Area name</Text>
                  <TextInput
                    value={editName}
                    onChangeText={(text) => {
                      setEditName(text);
                      setMessage('');
                    }}
                    maxLength={28}
                    placeholder="Area name"
                    placeholderTextColor={theme.inkMuted}
                    style={styles.input}
                    accessibilityLabel="Edit life area name"
                  />

                  <Text style={styles.fieldLabel}>Color</Text>
                  <ColorSwatchPicker
                    selectedHex={editColor}
                    onSelect={setEditColor}
                    labelPrefix="Change color to"
                  />

                  <View style={styles.editActions}>
                    <PrimaryButton
                      label="Save"
                      onPress={() => void saveEdit(area.id)}
                      disabled={busy}
                      style={styles.flex}
                    />
                    <SecondaryButton
                      label="Cancel"
                      onPress={() => {
                        setEditingId(null);
                        setMessage('');
                      }}
                      disabled={busy}
                    />
                  </View>

                  {areas.length > 1 ? (
                    <GhostButton
                      label="Remove area"
                      onPress={() => void handleDelete(area.id)}
                      disabled={busy}
                    />
                  ) : null}
                </EditorialCard>
              );
            }

            return (
              <View key={area.id} style={styles.areaRow}>
                <View style={styles.areaRowLeft}>
                  <View style={[styles.colorBadge, { backgroundColor: colorInfo.hex }]} />
                  <View>
                    <Text style={styles.areaName}>{area.name}</Text>
                    <Text style={styles.areaColorName}>{colorInfo.name}</Text>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${area.name}`}
                  onPress={() => startEditing(area)}
                  style={styles.editButton}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <EditorialCard style={styles.addCard}>
          <Text style={styles.sectionTitle}>Add a life area</Text>
          <TextInput
            value={newName}
            onChangeText={(text) => {
              setNewName(text);
              setMessage('');
            }}
            placeholder="e.g. Rest, Side project, Faith"
            placeholderTextColor={theme.inkMuted}
            maxLength={28}
            style={styles.input}
            accessibilityLabel="New life area name"
          />
          <ColorSwatchPicker
            selectedHex={newColor}
            onSelect={setNewColor}
            labelPrefix="New area color"
          />
          <PrimaryButton
            label="Add life area"
            onPress={() => void handleCreate()}
            disabled={busy || newName.trim().length === 0}
          />
        </EditorialCard>

        <EditorialCard style={styles.metaCard}>
          <Text style={styles.sectionTitle}>Setup & storage</Text>
          <Text style={styles.metaCopy}>
            Your life areas and colored days stay private on this device in local storage.
          </Text>
          <SecondaryButton label="Replay onboarding setup" onPress={onReplayOnboarding} />
        </EditorialCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  intro: {
    gap: spacing.xs,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.inkSecondary,
  },
  errorBanner: {
    backgroundColor: theme.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: {
    color: theme.danger,
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    gap: spacing.sm,
  },
  areaRow: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  areaRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  colorBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
  },
  areaName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.ink,
  },
  areaColorName: {
    fontSize: 12,
    color: theme.inkMuted,
  },
  editButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.ink,
  },
  editCard: {
    gap: spacing.md,
    backgroundColor: theme.white,
    borderColor: theme.ink,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: theme.inkMuted,
  },
  input: {
    minHeight: 48,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    color: theme.ink,
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  addCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.ink,
  },
  metaCard: {
    gap: spacing.md,
  },
  metaCopy: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.inkSecondary,
  },
});
