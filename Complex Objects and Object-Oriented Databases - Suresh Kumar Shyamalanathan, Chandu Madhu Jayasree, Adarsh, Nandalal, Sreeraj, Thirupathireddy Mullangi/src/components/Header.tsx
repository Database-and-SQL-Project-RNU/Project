import { LogIn, Menu, UserCheck, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useCourseStore } from '../store/useCourseStore';
import type { AppRoute } from '../types/course';

interface HeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenAuth: (mode?: 'login' | 'signup') => void;
}

const NAV_ITEMS: { id: AppRoute; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'learn', label: 'Learn' },
  { id: 'labs', label: 'Labs' },
  { id: 'playground', label: 'Playground' },
  { id: 'assess', label: 'Assess' },
];

export function Header({ activeRoute, onNavigate, onOpenAuth }: HeaderProps) {
  const { authUser } = useCourseStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const displayName = authUser ? authUser.name.split(' ')[0] : '';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="text-left text-lg font-bold tracking-tight text-indigo-950 whitespace-nowrap shrink-0 hover:text-indigo-700 transition-colors duration-150 cursor-pointer"
        >
          ObjectDB Studio
        </button>

        {/* Zone 2: 5 concise single-line text nav links with animated active indicator */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-indigo-950 font-semibold'
                    : 'hover:text-indigo-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-indigo-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Sign In / Synced Account) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="btn-lift hidden sm:inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {authUser ? (
              <>
                <UserCheck className="h-3.5 w-3.5 text-amber-300" />
                <span>{displayName} · Synced</span>
              </>
            ) : (
              <>
                <LogIn className="h-3.5 w-3.5 text-amber-300" />
                <span>Log In / Sign Up</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex md:hidden items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  activeRoute === item.id
                    ? 'bg-indigo-50 text-indigo-950 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('lesson-plan')}
              className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                activeRoute === 'lesson-plan'
                  ? 'bg-indigo-50 text-indigo-950 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Lesson Plan
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('login');
              }}
              className="mt-2 w-full rounded-lg bg-indigo-900 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-800 transition-colors cursor-pointer"
            >
              {authUser ? `${displayName} · Account Sync` : 'Log In / Sign Up'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
