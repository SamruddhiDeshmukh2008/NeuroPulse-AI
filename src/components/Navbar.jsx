import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Brain,
  Sun,
  Moon,
  Menu,
  X,
  LayoutDashboard,
  FileText,
  Calendar,
  TrendingUp,
  Bell,
  Settings,
  Shield,
  LogOut,
  LogIn,
  UserPlus,
  Wind,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analyze', label: 'Analyse', icon: FileText },
  { to: '/calm', label: 'Calm Zone', icon: Wind },
  { to: '/log', label: 'Daily Log', icon: Calendar },
  { to: '/trends', label: 'Trends', icon: TrendingUp },
  { to: '/growth', label: 'Growth', icon: Sparkles },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400'
        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-gray-100 dark:hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[var(--color-bg)]/80 backdrop-blur-xl border-b border-[var(--color-border)]">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group" aria-label="NeuroPulse Lite home">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-shadow">
              <Brain size={20} className="text-white" />
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:block">NeuroPulse</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {isAuthenticated &&
              navLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={linkClass}>
                  <link.icon size={16} />
                  {link.label}
                </NavLink>
              ))}
            {isAuthenticated && isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                <Shield size={16} />
                Admin
              </NavLink>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-gray-100 dark:hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all"
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {isAuthenticated ? (
              <div className="hidden lg:flex items-center gap-2">
                <span className="text-sm text-[var(--color-text-secondary)] px-2">
                  {user?.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
                >
                  <LogIn size={16} />
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm px-4 py-2">
                  <span className="flex items-center gap-1.5">
                    <UserPlus size={16} />
                    Register
                  </span>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2.5 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-gray-100 dark:hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="lg:hidden pb-4 animate-slide-down">
            <div className="space-y-1 pt-2">
              {isAuthenticated ? (
                <>
                  {navLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={linkClass}
                      onClick={() => setMobileOpen(false)}
                    >
                      <link.icon size={16} />
                      {link.label}
                    </NavLink>
                  ))}
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      className={linkClass}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Shield size={16} />
                      Admin
                    </NavLink>
                  )}
                  <div className="border-t border-[var(--color-border)] my-2 pt-2">
                    <p className="px-3 py-1 text-xs text-[var(--color-text-secondary)]">
                      Signed in as {user?.name}
                    </p>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className={linkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    <LogIn size={16} />
                    Login
                  </NavLink>
                  <NavLink
                    to="/register"
                    className={linkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    <UserPlus size={16} />
                    Register
                  </NavLink>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
