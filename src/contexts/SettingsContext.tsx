import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'light' | 'dark';

export interface Settings {
  theme: Theme;
  primaryColor: string;
  fontSize: number;
  fontStyle: string;
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  primaryColor: '#10b981', // emerald-500
  fontSize: 16,
  fontStyle: 'Inter',
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  resetSettings: () => void;
  restorePreviousSettings: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('prop_trader_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [previousSettings, setPreviousSettings] = useState<Settings | null>(null);

  useEffect(() => {
    localStorage.setItem('prop_trader_settings', JSON.stringify(settings));
    applySettings(settings);
  }, [settings]);

  const applySettings = (s: Settings) => {
    const root = document.documentElement;
    
    // Theme
    if (s.theme === 'light') {
      root.classList.add('light');
      root.style.setProperty('--color-brand-dark', '#f8fafc');
      root.style.setProperty('--color-brand-surface', '#ffffff');
      root.style.setProperty('--color-brand-border', '#e2e8f0');
      root.style.setProperty('--text-main', '#0f172a');
    } else {
      root.classList.remove('light');
      root.style.setProperty('--color-brand-dark', '#0A0A0A');
      root.style.setProperty('--color-brand-surface', '#141414');
      root.style.setProperty('--color-brand-border', '#262626');
      root.style.setProperty('--text-main', '#ffffff');
    }

    // Primary Color
    root.style.setProperty('--color-brand-primary', s.primaryColor);
    
    // Font Size
    root.style.fontSize = `${s.fontSize}px`;
    
    // Font Style
    root.style.setProperty('--font-family-main', s.fontStyle);
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    setPreviousSettings(settings);
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const resetSettings = () => {
    setPreviousSettings(settings);
    setSettings(DEFAULT_SETTINGS);
  };

  const restorePreviousSettings = () => {
    if (previousSettings) {
      setSettings(previousSettings);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings, restorePreviousSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};
