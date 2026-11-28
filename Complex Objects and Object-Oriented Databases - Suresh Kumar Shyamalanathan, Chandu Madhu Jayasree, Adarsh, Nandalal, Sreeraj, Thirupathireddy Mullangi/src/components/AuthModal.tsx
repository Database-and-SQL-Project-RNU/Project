import { CheckCircle2, Cloud, LogOut, UserCheck, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useCourseStore } from '../store/useCourseStore';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
}

export function AuthModal({ open, initialMode = 'login', onClose }: AuthModalProps) {
  const { authUser, syncStatus, lastSyncedAt, overallPercent, gradeBreakdown, signUp, logIn, logOut } =
    useCourseStore();

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const result =
      mode === 'signup'
        ? await signUp(name, email, password)
        : await logIn(email, password);

    setSubmitting(false);
    if (!result.ok) {
      setErrorMsg(result.error || 'Authentication failed.');
      return;
    }

    setPassword('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-indigo-800" />
            <h2 id="auth-modal-title" className="text-sm font-bold text-slate-900">
              {authUser ? 'Account & Cross-Device Sync' : 'Save & Sync Progress Across PCs'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
            aria-label="Close account modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {authUser ? (
          <div className="p-6 space-y-5">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-950">
                  <UserCheck className="h-4 w-4 text-indigo-700" />
                  {authUser.name}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {syncStatus === 'syncing'
                    ? 'Saving...'
                    : syncStatus === 'error'
                    ? 'Retry pending'
                    : 'Synced'}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-mono">{authUser.email}</p>
              {lastSyncedAt && (
                <p className="text-[11px] text-slate-500">
                  Last cloud save: {new Date(lastSyncedAt).toLocaleTimeString()}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">Course Progress</p>
                <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">{overallPercent}%</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-slate-500">Weighted Grade</p>
                <p className="mt-1 text-lg font-bold text-indigo-900 tabular-nums">
                  {gradeBreakdown.total}/100
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              Open this course from any other PC or browser and sign in with{' '}
              <strong className="font-semibold text-slate-800">{authUser.email}</strong> to resume right where you left off.
            </p>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  logOut();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-lift rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
              >
                Continue Learning
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-indigo-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                }}
                className={`rounded-md py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-indigo-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign Up
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              {mode === 'signup'
                ? 'Create a learner account so your verified segments, Lab 1 SQL milestones, quiz score, and deliverable carry over to any PC.'
                : 'Log in with your email and password to load your saved progress on this computer.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Suresh Kumar"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700/15"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700/15"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700/15"
                />
              </div>

              {errorMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-lift w-full rounded-lg bg-indigo-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? mode === 'signup'
                    ? 'Creating Account...'
                    : 'Signing In...'
                  : mode === 'signup'
                  ? 'Create Account & Sync Progress'
                  : 'Log In & Load Progress'}
              </button>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
}
