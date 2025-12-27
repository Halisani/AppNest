import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, Monitor } from 'lucide-react';

const ThemeSwitcher = ({ className = '' }) => {
  const { themeName, setTheme, themes } = useTheme();

  return (
    <div className={`flex items-center gap-1 glass rounded-xl p-1 ${className}`}>
      <button
        onClick={() => setTheme('dark')}
        data-testid="theme-dark-btn"
        className={`p-2 rounded-lg transition-all tap-target ${
          themeName === 'dark' 
            ? 'bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-cyan' 
            : 'text-white/50 hover:text-white hover:bg-white/5'
        }`}
        title="Dark Theme"
      >
        <Moon className="w-4 h-4" />
      </button>
      <button
        onClick={() => setTheme('oled')}
        data-testid="theme-oled-btn"
        className={`p-2 rounded-lg transition-all tap-target ${
          themeName === 'oled' 
            ? 'bg-gradient-to-r from-neon-purple to-neon-cyan text-white shadow-glow-cyan' 
            : 'text-white/50 hover:text-white hover:bg-white/5'
        }`}
        title="OLED Black Theme"
      >
        <Monitor className="w-4 h-4" />
      </button>
    </div>
  );
};

export default ThemeSwitcher;
