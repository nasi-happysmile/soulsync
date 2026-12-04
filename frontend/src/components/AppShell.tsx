import React, { useEffect } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  Home,
  LogOut,
  PlusCircle,
  Sparkles,
  User,
  Bell,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSoulSync } from '../context/SoulSyncContext';
import { BrandMark } from './BrandMark';

interface AppShellProps {
  children: React.ReactNode;
  showMoodCta?: boolean;
  showLogoutInSidebar?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  showMoodCta = false,
  showLogoutInSidebar = false,
}) => {
  const { state, isHydrating, unreadNudgeCount, logout, showToast } = useSoulSync();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isHydrating && !state.isAuthenticated) {
      navigate('/auth?mode=login', { replace: true });
    }
  }, [isHydrating, state.isAuthenticated, navigate]);

  if (isHydrating || !state.isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-6">
        <div className="px-6 py-4 rounded-xl neo-card font-body text-body-md text-on-surface-variant">
          Loading your Soul Sync space...
        </div>
      </div>
    );
  }

  const initials = getInitials(state.user.fullName);

  const navItems = [
    { to: '/dashboard', label: 'Home', icon: Home },
    { to: '/checkin/physical', label: 'Check-in', icon: PlusCircle },
    { to: '/analysis', label: 'Insights', icon: Sparkles },
    { to: '/weekly-report', label: 'Weekly Report', icon: BarChart3 },
    { to: '/timeline', label: 'Timeline', icon: Compass },
    { to: '/journal', label: 'Journal', icon: BookOpen },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const mobileNavItems = [
    { to: '/dashboard', label: 'Home', icon: Home },
    { to: '/checkin/physical', label: 'Check-in', icon: PlusCircle },
    { to: '/analysis', label: 'Insights', icon: Sparkles },
    { to: '/weekly-report', label: 'Report', icon: BarChart3 },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of your personal space.', 'lavender');
    navigate('/');
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row p-3 sm:p-4 lg:p-6 gap-4 lg:gap-6 pb-24 lg:pb-6">
      {/* Mobile / Tablet Top Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 rounded-xl neo-card no-print">
        <BrandMark to="/dashboard" size="sm" />
        <div className="flex items-center gap-2">
          <Link
            to="/notifications"
            aria-label="Daily wellness notifications"
            className="relative p-2.5 rounded-full neo-btn text-on-surface"
          >
            <Bell className="w-4 h-4 text-primary" />
            {unreadNudgeCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-coral" />
            )}
          </Link>
          <Link
            to="/profile"
            aria-label="Profile"
            className="w-9 h-9 rounded-full neo-mint flex items-center justify-center shrink-0"
          >
            <span className="font-title text-label-sm text-mint">{initials}</span>
          </Link>
        </div>
      </div>

      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 rounded-xl neo-card p-6 flex-col justify-between sticky top-6 h-[calc(100vh-3rem)]">
        <div className="flex flex-col gap-7">
          <BrandMark to="/dashboard" size="sm" />

          <nav aria-label="Primary navigation" className="flex flex-col gap-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  isActive
                    ? 'flex items-center gap-3 px-4 py-3 rounded-lg neo-lavender text-primary font-label text-label-lg'
                    : 'flex items-center gap-3 px-4 py-3 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-label text-label-lg transition-colors'
                }
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          {showMoodCta && (
            <Link
              to="/checkin/mood"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full neo-btn-primary text-on-primary font-label text-label-sm"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Mood Check-in</span>
            </Link>
          )}

          {showLogoutInSidebar ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full neo-coral text-on-error-container font-label text-label-sm hover:opacity-95"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Log Out</span>
            </button>
          ) : (
            <Link
              to="/profile"
              className="p-3 rounded-lg neo-inset flex items-center gap-3 hover:opacity-95 transition-opacity"
            >
              <div className="w-9 h-9 rounded-full neo-mint flex items-center justify-center shrink-0">
                <span className="font-title text-title-md text-mint">{initials}</span>
              </div>
              <div className="min-w-0">
                <p className="font-label text-label-sm text-on-surface truncate">
                  {state.user.fullName}
                </p>
                <p className="font-body text-label-sm text-on-surface-variant truncate">
                  {state.user.occupation}
                </p>
              </div>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-1 sm:p-2 lg:p-4 flex flex-col gap-6 max-w-6xl min-w-0">
        {children}
      </main>

      {/* Mobile / Tablet Persistent Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 py-2 bg-surface/95 backdrop-blur-md border-t border-outline-variant flex items-center justify-around no-print"
      >
        {mobileNavItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl font-label text-label-sm ${
                isActive ? 'neo-lavender text-primary' : 'text-on-surface-variant'
              }`
            }
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px]">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
