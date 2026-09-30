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
  headingFont: string;
  bodyFont: string;
  labelFont: string;
}

const appearances: Record<Appearance, AppearanceTokens> = {
  day: {
    background: '#FAF7F2',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFDFC',
    text: '#243E63',
    textMuted: '#596B7E',
    accent: '#E88D67',
    accentText: '#FFFFFF',
    secondaryAccent: '#89B4A1',
    border: '#EFEAE1',
    chip: '#DDE9F5',
    headingFont: 'PlusJakartaSans_700Bold',
    bodyFont: 'NunitoSans_400Regular',
    labelFont: 'PlusJakartaSans_600SemiBold',
  },
  night: {
    background: '#0A0F1D',
    surface: '#070A14',
    surfaceRaised: '#111A2B',
    text: '#E2E8F0',
    textMuted: '#B8C5D7',
    accent: '#F3C969',
    accentText: '#15213A',
    secondaryAccent: '#52658C',
    border: '#27334B',
    chip: '#19263E',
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
