import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`navbar-icon-btn theme-toggle-btn ${className}`.trim()}
      aria-label={isDark ? 'Switch to normal mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to normal mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default ThemeToggle;
