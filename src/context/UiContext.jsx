import React, { createContext, useContext, useMemo, useState } from 'react';
import { getString } from '../i18n/strings';

const UiContext = createContext(null);

const readStoredValue = (key, fallback) => {
  if (typeof window === 'undefined') return fallback;
  return window.localStorage.getItem(key) || fallback;
};

export const UiProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => readStoredValue('temple_language', 'en'));
  const [mode, setMode] = useState(() => readStoredValue('temple_theme', 'dark'));

  const toggleLanguage = () => {
    setLanguage((current) => {
      const next = current === 'en' ? 'kn' : 'en';
      window.localStorage.setItem('temple_language', next);
      return next;
    });
  };

  const toggleMode = () => {
    setMode((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      window.localStorage.setItem('temple_theme', next);
      return next;
    });
  };

  const t = (path) => getString(language, path);

  const value = useMemo(
    () => ({ language, setLanguage, toggleLanguage, mode, setMode, toggleMode, t }),
    [language, mode]
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
};

export const useUi = () => {
  const context = useContext(UiContext);
  if (!context) {
    throw new Error('useUi must be used inside UiProvider');
  }
  return context;
};
