import { useTheme } from '../ThemeContext.jsx'

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">◆</span>
        <span>Sales Analytics Dashboard</span>
      </div>
      <div className="navbar-right">
        <span className="navbar-subtitle">Live dashboard</span>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>
    </header>
  )
}
