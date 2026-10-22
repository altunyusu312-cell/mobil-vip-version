import React, { createContext, useContext, useState, useEffect } from 'react';
import { NewsItem } from '../data/news';

type AppContextType = {
  isDark: boolean;
  toggleTheme: () => void;
  savedNews: string[];
  toggleSave: (id: string) => void;
  isSaved: (id: string) => boolean;
};

const AppContext = createContext<AppContextType>({
  isDark: false,
  toggleTheme: () => {},
  savedNews: [],
  toggleSave: () => {},
  isSaved: () => false,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [savedNews, setSavedNews] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('pulse_saved');
      if (stored) setSavedNews(JSON.parse(stored));
      const theme = localStorage.getItem('pulse_theme');
      if (theme === 'dark') setIsDark(true);
    } catch {}
  }, []);

  const toggleTheme = () => {
    setIsDark(prev => {
      try { localStorage.setItem('pulse_theme', !prev ? 'dark' : 'light'); } catch {}
      return !prev;
    });
  };

  const toggleSave = (id: string) => {
    setSavedNews(prev => {
      const next = prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id];
      try { localStorage.setItem('pulse_saved', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const isSaved = (id: string) => savedNews.includes(id);

  return (
    <AppContext.Provider value={{ isDark, toggleTheme, savedNews, toggleSave, isSaved }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
