import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'cb-theme';

export function readStoredTheme(): Theme {
  return 'light';
}

export function applyTheme(_theme: Theme) {
  document.documentElement.setAttribute('data-theme', 'light');
  localStorage.setItem(STORAGE_KEY, 'light');
}

export function useTheme() {
  const [theme] = useState<Theme>('light');

  useEffect(() => {
    applyTheme('light');
  }, []);

  const setTheme = useCallback((_next: Theme) => {
    applyTheme('light');
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme('light');
  }, []);

  return { theme, setTheme, toggleTheme };
}