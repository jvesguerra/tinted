export interface LifeArea {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface DayBlock {
  dateKey: string;
  hour: number;
  areaId: string;
  updatedAt: string;
}

export interface OnboardingDraftArea {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  enabled: boolean;
}

export interface AreaColorOption {
  id: string;
  name: string;
  hex: string;
  ink: '#FFFFFF' | '#111111';
  softBg: string;
}
