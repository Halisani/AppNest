import { createContext, useContext, useState, useEffect } from 'react';

// Theme configurations
const themes = {
  dark: {
    name: 'Dark',
    colors: {
      bg900: '#030305',
      bg800: '#07070a',
      bg700: '#0b0b10',
      bg600: '#101016',
      bg500: '#14141c',
      primary: '#6d28d9',
      blue: '#1d4ed8',
      cyan: '#0e7490',
      green: '#047857',
      text: '#ffffff',
      textMuted: 'rgba(255, 255, 255, 0.5)',
      glass: 'rgba(255, 255, 255, 0.03)',
      glassBorder: 'rgba(255, 255, 255, 0.06)',
      glassHover: 'rgba(255, 255, 255, 0.05)',
    },
    gradients: {
      mesh: `
        radial-gradient(ellipse at 20% 30%, rgba(109, 40, 217, 0.08) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 70%, rgba(29, 78, 216, 0.08) 0%, transparent 50%),
        radial-gradient(ellipse at 40% 80%, rgba(14, 116, 144, 0.06) 0%, transparent 50%),
        linear-gradient(135deg, #030305 0%, #07070a 50%, #0b0b10 100%)
      `,
      button: 'linear-gradient(135deg, #6d28d9 0%, #0e7490 100%)',
    }
  },
  oled: {
    name: 'OLED Black',
    colors: {
      bg900: '#000000',
      bg800: '#010101',
      bg700: '#020202',
      bg600: '#030303',
      bg500: '#050505',
      primary: '#7c3aed',
      blue: '#2563eb',
      cyan: '#06b6d4',
      green: '#10b981',
      text: '#ffffff',
      textMuted: 'rgba(255, 255, 255, 0.4)',
      glass: 'rgba(255, 255, 255, 0.02)',
      glassBorder: 'rgba(255, 255, 255, 0.04)',
      glassHover: 'rgba(255, 255, 255, 0.04)',
    },
    gradients: {
      mesh: `
        radial-gradient(ellipse at 20% 30%, rgba(124, 58, 237, 0.06) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 70%, rgba(37, 99, 235, 0.06) 0%, transparent 50%),
        radial-gradient(ellipse at 40% 80%, rgba(6, 182, 212, 0.04) 0%, transparent 50%),
        linear-gradient(135deg, #000000 0%, #010101 50%, #000000 100%)
      `,
      button: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
    }
  }
};

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [themeName, setThemeName] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('appnest-theme') || 'dark';
    }
    return 'dark';
  });

  const theme = themes[themeName] || themes.dark;

  useEffect(() => {
    localStorage.setItem('appnest-theme', themeName);
    
    // Apply CSS variables
    const root = document.documentElement;
    root.style.setProperty('--bg-900', theme.colors.bg900);
    root.style.setProperty('--bg-800', theme.colors.bg800);
    root.style.setProperty('--bg-700', theme.colors.bg700);
    root.style.setProperty('--bg-600', theme.colors.bg600);
    root.style.setProperty('--bg-500', theme.colors.bg500);
    root.style.setProperty('--primary', theme.colors.primary);
    root.style.setProperty('--blue', theme.colors.blue);
    root.style.setProperty('--cyan', theme.colors.cyan);
    root.style.setProperty('--green', theme.colors.green);
    root.style.setProperty('--text', theme.colors.text);
    root.style.setProperty('--text-muted', theme.colors.textMuted);
    root.style.setProperty('--glass', theme.colors.glass);
    root.style.setProperty('--glass-border', theme.colors.glassBorder);
    root.style.setProperty('--glass-hover', theme.colors.glassHover);
    root.style.setProperty('--mesh-gradient', theme.gradients.mesh);
    root.style.setProperty('--button-gradient', theme.gradients.button);
    
    // Update body background
    document.body.style.background = theme.gradients.mesh;
  }, [themeName, theme]);

  const toggleTheme = () => {
    setThemeName(prev => prev === 'dark' ? 'oled' : 'dark');
  };

  const setTheme = (name) => {
    if (themes[name]) {
      setThemeName(name);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, themeName, toggleTheme, setTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
