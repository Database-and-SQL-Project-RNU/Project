/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AssessPage } from './components/AssessPage';
import { AuthModal } from './components/AuthModal';
import { Header } from './components/Header';
import { LabsPage } from './components/LabsPage';
import { LearnPage } from './components/LearnPage';
import { LessonPlanPage } from './components/LessonPlanPage';
import { OverviewPage } from './components/OverviewPage';
import { PlaygroundPage } from './components/PlaygroundPage';
import { CourseProvider } from './store/useCourseStore';
import type { AppRoute } from './types/course';

function CourseShell() {
  const [route, setRoute] = useState<AppRoute>('overview');
  const [subTab, setSubTab] = useState<string | undefined>(undefined);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  const handleNavigate = (nextRoute: AppRoute, nextSubTab?: string) => {
    setRoute(nextRoute);
    setSubTab(nextSubTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeRoute={route}
        onNavigate={(r) => handleNavigate(r)}
        onOpenAuth={handleOpenAuth}
      />

      <main className="flex-1">
        {route === 'overview' && (
          <OverviewPage onNavigate={handleNavigate} onOpenAuth={handleOpenAuth} />
        )}
        {route === 'learn' && <LearnPage initialSubTab={subTab} onNavigate={handleNavigate} />}
        {route === 'labs' && <LabsPage initialSubTab={subTab} onNavigate={handleNavigate} />}
        {route === 'assess' && <AssessPage initialSubTab={subTab} onNavigate={handleNavigate} />}
        {route === 'playground' && <PlaygroundPage />}
        {route === 'lesson-plan' && <LessonPlanPage onNavigate={handleNavigate} />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-slate-500">
          <span>
            Complex Objects and Object-Oriented Databases · 90-Minute Interactive Module
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="hover:text-indigo-900 cursor-pointer"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('playground')}
              className="hover:text-indigo-900 cursor-pointer"
            >
              SQL Playground
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('lesson-plan')}
              className="hover:text-indigo-900 cursor-pointer"
            >
              Lesson Plan
            </button>
            <button
              type="button"
              onClick={() => handleOpenAuth('login')}
              className="hover:text-indigo-900 cursor-pointer"
            >
              Account Sync
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <CourseProvider>
      <CourseShell />
    </CourseProvider>
  );
}
