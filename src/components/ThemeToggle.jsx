import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';

export default function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');
  const label = light ? 'Switch to dark theme' : 'Switch to light theme';
  function toggle() {
    const next = light ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    setLight(!light);
    try { localStorage.setItem('ffh-theme', next); } catch { /* Session-only preference */ }
  }
  return <button type="button" className="theme-switch" aria-label={label} title={label} onClick={toggle}>
    {light ? <Moon size={18}/> : <Sun size={18}/>}
  </button>;
}
