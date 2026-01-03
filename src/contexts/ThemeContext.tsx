import React, {createContext, useContext, useState, useEffect, useMemo} from 'react';
import {useColorScheme, Appearance} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark' | 'system';

interface Theme {
  mode: 'light' | 'dark';
  colors: {
    // Backgrounds
    background: string;
    surface: string;
    surfaceSecondary: string;
    card: string;

    // Text
    text: string;
    textSecondary: string;
    textTertiary: string;
    textInverse: string;

    // Brand
    primary: string;
    primaryLight: string;

    // Status
    success: string;
    warning: string;
    error: string;
    errorBackground: string;

    // Borders
    border: string;
    borderLight: string;

    // Misc
    shadow: string;
    overlay: string;
    skeleton: string;
  };
}

const lightTheme: Theme = {
  mode: 'light',
  colors: {
    background: '#ffffff',
    surface: '#f8f9fa',
    surfaceSecondary: '#f0f0f0',
    card: '#ffffff',

    text: '#000000',
    textSecondary: '#666666',
    textTertiary: '#999999',
    textInverse: '#ffffff',

    primary: '#007AFF',
    primaryLight: '#e8f4ff',

    success: '#34c759',
    warning: '#ff9500',
    error: '#ff3b30',
    errorBackground: '#fff0f0',

    border: '#e0e0e0',
    borderLight: '#f0f0f0',

    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.5)',
    skeleton: '#e0e0e0',
  },
};

const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    background: '#000000',
    surface: '#1c1c1e',
    surfaceSecondary: '#2c2c2e',
    card: '#1c1c1e',

    text: '#ffffff',
    textSecondary: '#ebebf5',
    textTertiary: '#8e8e93',
    textInverse: '#000000',

    primary: '#0a84ff',
    primaryLight: '#1a3a5c',

    success: '#30d158',
    warning: '#ff9f0a',
    error: '#ff453a',
    errorBackground: '#3a1a1a',

    border: '#38383a',
    borderLight: '#2c2c2e',

    shadow: '#000000',
    overlay: 'rgba(0, 0, 0, 0.7)',
    skeleton: '#38383a',
  },
};

interface ThemeContextType {
  theme: Theme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@locosm/theme_mode';

export function ThemeProvider({children}: {children: React.ReactNode}) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved theme preference
  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then(saved => {
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setThemeModeState(saved);
      }
      setIsLoaded(true);
    });
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({colorScheme}) => {
      if (themeMode === 'system') {
        // Force re-render when system theme changes
        setThemeModeState('system');
      }
    });

    return () => subscription.remove();
  }, [themeMode]);

  const setThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  };

  const resolvedMode = useMemo(() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark' ? 'dark' : 'light';
    }
    return themeMode;
  }, [themeMode, systemColorScheme]);

  const theme = resolvedMode === 'dark' ? darkTheme : lightTheme;
  const isDark = resolvedMode === 'dark';

  const value = useMemo(
    () => ({
      theme,
      themeMode,
      setThemeMode,
      isDark,
    }),
    [theme, themeMode, isDark],
  );

  // Don't render until theme is loaded to prevent flash
  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Hook for creating themed styles
export function useThemedStyles<T>(
  styleFactory: (theme: Theme) => T,
): T {
  const {theme} = useTheme();
  return useMemo(() => styleFactory(theme), [theme, styleFactory]);
}

export {lightTheme, darkTheme};
export type {Theme, ThemeMode};
