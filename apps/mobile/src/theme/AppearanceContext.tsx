import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Appearance = 'day' | 'night';

export interface AppearanceTokens {
  background: string;
  surface: string;
  surfaceRaised: string;
  text: string;
  textMuted: string;
  accent: string;
  accentText: string;
  secondaryAccent: string;
  border: string;
  chip: string;
  glow: string;
  headingFont: string;
  bodyFont: string;
  labelFont: string;
}

const appearances: Record<Appearance, AppearanceTokens> = {
  day: {
    background: '#FAF7F2',
    surface: 'rgba(255, 255, 255, 0.94)',
    surfaceRaised: 'rgba(255, 253, 250, 0.96)',
    text: '#243E63',
    textMuted: '#596B7E',
    accent: '#E88D67',
    accentText: '#FFFFFF',
    secondaryAccent: '#89B4A1',
    border: 'rgba(120, 78, 58, 0.16)',
    chip: '#DDE9F5',
    glow: '#B95F39',
    headingFont: 'PlusJakartaSans_700Bold',
    bodyFont: 'NunitoSans_400Regular',
    labelFont: 'PlusJakartaSans_600SemiBold',
  },
  night: {
    background: '#0A0F1D',
    surface: 'rgba(7, 10, 20, 0.92)',
    surfaceRaised: 'rgba(17, 26, 43, 0.94)',
    text: '#E2E8F0',
    textMuted: '#B8C5D7',
    accent: '#F3C969',
    accentText: '#15213A',
    secondaryAccent: '#52658C',
    border: 'rgba(169, 188, 220, 0.24)',
    chip: '#19263E',
    glow: '#F3C969',
    headingFont: 'PlusJakartaSans_700Bold',
    bodyFont: 'NunitoSans_400Regular',
    labelFont: 'PlusJakartaSans_600SemiBold',
  },
};

interface AppearanceContextValue {
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
  tokens: AppearanceTokens;
}

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>('day');
  const value = useMemo(
    () => ({ appearance, setAppearance, tokens: appearances[appearance] }),
    [appearance],
  );

  return (
    <AppearanceContext.Provider value={value}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error('useAppearance must be used within AppearanceProvider');
  }
  return context;
}
