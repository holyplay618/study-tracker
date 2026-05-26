import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

/**
 * DarkModeToggle – a button to toggle Tailwind's class‑based dark mode.
 * Stores the preference in localStorage under the key "darkMode".
 * On mount it respects stored preference; if none, it follows the system
 * color‑scheme media query.
 */
const DarkModeToggle = () => {
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem('darkMode');
    if (stored !== null) {
      return stored === 'true';
    }
    // Fallback to system preference when no explicit setting exists
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Apply or remove the "dark" class on the root element whenever the state changes
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    // Persist the choice for future sessions
    localStorage.setItem('darkMode', isDark);
  }, [isDark]);

  const toggle = () => setIsDark((prev) => !prev);

  return (
    <button
      onClick={toggle}
      className="p-2 bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl transition-all"
      aria-label="Toggle dark mode"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
};

export default DarkModeToggle;
