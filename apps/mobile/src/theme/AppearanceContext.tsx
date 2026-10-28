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
  focus: string;
  lilac: string;
  lilacText: string;
  error: string;
}

const appearances: Record<Appearance, AppearanceTokens> = {
  day: {
    background: '#FFF8EB',
    surface: '#FFFCF5',
    surfaceRaised: '#FFFFFF',
    text: '#344B42',
    textMuted: '#5E695B',
    accent: '#42634C',
    accentText: '#FFFFFF',
    secondaryAccent: '#E7EBCF',
    border: '#D5D9C9',
    chip: '#E7EBCF',
    glow: '#42634C',
    headingFont: 'Fredoka_500Medium',
    bodyFont: 'NunitoSans_400Regular',
    labelFont: 'NunitoSans_700Bold',
    focus: '#634C71',
    lilac: '#E9DDF0',
    lilacText: '#634C71',
    error: '#A04439',
  },
  night: {
    background: '#19223C',
    surface: '#24314B',
    surfaceRaised: '#24314B',
    text: '#FFF1D4',
    textMuted: '#C5CADB',
    accent: '#F0D49E',
    accentText: '#303248',
    secondaryAccent: '#303A55',
    border: '#4B5671',
    chip: '#303A55',
    glow: '#F0D49E',
    headingFont: 'Fredoka_500Medium',
    bodyFont: 'NunitoSans_400Regular',
    labelFont: 'NunitoSans_700Bold',
    focus: '#EADCF4',
    lilac: '#443B5B',
    lilacText: '#EADCF4',
    error: '#FFB4A8',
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
