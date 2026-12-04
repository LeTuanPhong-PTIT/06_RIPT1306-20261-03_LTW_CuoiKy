import { createContext, useContext, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const HOLLOW_ZERO_FONTS = [
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
  { id: 'DM Sans', label: 'DM Sans' },
  { id: 'Outfit', label: 'Outfit' },
  { id: 'Manrope', label: 'Manrope' },
  { id: 'Be Vietnam Pro', label: 'Be Vietnam Pro' },
];

export const ACCENT_COLORS = [
  { id: 'blue', label: 'Xanh dương', swatch: '#2563eb' },
  { id: 'slate', label: 'Đen than', swatch: '#18181b' },
  { id: 'emerald', label: 'Xanh lục', swatch: '#059669' },
  { id: 'indigo', label: 'Tím chàm', swatch: '#4f46e5' },
  { id: 'amber', label: 'Hổ phách', swatch: '#d97706' },
];

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useLocalStorage('online_exam_theme', 'light');
  const [fontFamily, setFontFamily] = useLocalStorage('online_exam_font', 'Plus Jakarta Sans');
  const [accentColor, setAccentColor] = useLocalStorage('online_exam_accent', 'blue');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentColor);
  }, [accentColor]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--font-family',
      `'${fontFamily}', system-ui, -apple-system, sans-serif`
    );
  }, [fontFamily]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, fontFamily, setFontFamily, accentColor, setAccentColor }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
