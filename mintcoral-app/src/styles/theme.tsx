import React, { createContext, useContext, useMemo, useState } from 'react';
import { Appearance } from 'react-native';
import tokens from './tokens.json';

export type AppTheme = {
  colors: {
    background: string;
    surface: string;
    text: string;
    primary: string;
    secondary: string;
    accent: string;
    error: string;
    success: string;
    border: string;
  };
  spacing: (n: number) => number;
  radius: number;
  typography: typeof tokens.typography;
  visual: typeof tokens.visual;
};

const lightTheme: AppTheme = {
  colors: {
    background: tokens.palette.PaleMint,
    surface: tokens.palette.white,
    text: tokens.palette.black,
    primary: tokens.palette.Velvet,
    secondary: tokens.palette.Lilac,
    accent: tokens.palette.MintAqua,
    error: tokens.palette.Terracotta,
    success: tokens.palette.MintAqua,
    border: 'rgba(71,58,90,0.12)'
  },
  spacing: (n: number) => n * tokens.layout.baseUnitPx,
  radius: tokens.layout.borderRadiusPx,
  typography: tokens.typography,
  visual: tokens.visual
};

const darkTheme: AppTheme = {
  ...lightTheme,
  colors: {
    ...lightTheme.colors,
    background: '#1C1A21',
    surface: '#252233',
    text: '#F3F4F6',
    border: 'rgba(255,255,255,0.12)'
  }
};

const ThemeContext = createContext<{ theme: AppTheme; mode: 'light'|'dark'; toggle: () => void }|null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const system = Appearance.getColorScheme();
  const [mode, setMode] = useState<'light'|'dark'>(system ?? 'light');
  const theme = useMemo(() => (mode === 'dark' ? darkTheme : lightTheme), [mode]);
  const toggle = () => setMode(m => (m === 'dark' ? 'light' : 'dark'));
  return <ThemeContext.Provider value={{ theme, mode, toggle }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}; 