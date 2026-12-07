import type { AreaColorOption, OnboardingDraftArea } from './types';

export const AREA_COLORS: readonly AreaColorOption[] = [
  { id: 'blue', name: 'Blue', hex: '#2563EB', ink: '#FFFFFF', softBg: '#DBEAFE' },
  { id: 'green', name: 'Green', hex: '#16A34A', ink: '#FFFFFF', softBg: '#DCFCE7' },
  { id: 'yellow', name: 'Yellow', hex: '#EAB308', ink: '#111111', softBg: '#FEF9C3' },
  { id: 'purple', name: 'Purple', hex: '#9333EA', ink: '#FFFFFF', softBg: '#F3E8FF' },
  { id: 'red', name: 'Red', hex: '#E53935', ink: '#FFFFFF', softBg: '#FEE2E2' },
  { id: 'teal', name: 'Teal', hex: '#0D9488', ink: '#FFFFFF', softBg: '#CCFBF1' },
  { id: 'orange', name: 'Orange', hex: '#EA580C', ink: '#FFFFFF', softBg: '#FFEDD5' },
  { id: 'pink', name: 'Pink', hex: '#DB2777', ink: '#FFFFFF', softBg: '#FCE7F3' },
  { id: 'indigo', name: 'Indigo', hex: '#4F46E5', ink: '#FFFFFF', softBg: '#E0E7FF' },
  { id: 'slate', name: 'Slate', hex: '#475569', ink: '#FFFFFF', softBg: '#E2E8F0' },
] as const;

export const DEFAULT_AREA_COLOR = AREA_COLORS[0].hex;

export function getColorOption(hex: string): AreaColorOption {
  const normalized = hex.trim().toUpperCase();
  const found = AREA_COLORS.find((option) => option.hex.toUpperCase() === normalized);
  return found ?? AREA_COLORS[0];
}

export function createStarterDraftAreas(): OnboardingDraftArea[] {
  return [
    {
      id: 'area-work',
      name: 'Work',
      subtitle: 'job, business, side project',
      color: '#2563EB',
      enabled: true,
    },
    {
      id: 'area-health',
      name: 'Health',
      subtitle: 'training, sleep, food',
      color: '#16A34A',
      enabled: true,
    },
    {
      id: 'area-relationships',
      name: 'Relationships',
      subtitle: 'family, partner, friends',
      color: '#EAB308',
      enabled: true,
    },
    {
      id: 'area-personal',
      name: 'Personal',
      subtitle: 'your projects, growth',
      color: '#9333EA',
      enabled: true,
    },
    {
      id: 'area-learning',
      name: 'Learning',
      subtitle: 'skills, books, courses',
      color: '#E53935',
      enabled: true,
    },
  ];
}
