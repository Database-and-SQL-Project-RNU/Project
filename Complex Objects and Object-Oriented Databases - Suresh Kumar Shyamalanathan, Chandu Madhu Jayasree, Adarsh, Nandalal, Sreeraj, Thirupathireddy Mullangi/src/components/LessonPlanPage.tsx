import { ChevronLeft, ChevronRight, Lock, Maximize2, Minimize2, Pause, Play, RotateCcw, Unlock } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { COURSE_META, LESSON_SEGMENTS } from '../data/courseData';
import { useCourseStore } from '../store/useCourseStore';
import type { AppRoute } from '../types/course';

interface LessonPlanPageProps {
  onNavigate: (route: AppRoute, subTab?: string) => void;
}

export function LessonPlanPage({ onNavigate }: LessonPlanPageProps) {
  const { state, toggleUnlockAll } = useCourseStore();
  const [activeIdx, setActiveIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(LESSON_SEGMENTS[0].durationMinutes * 60);
  const [running, setRunning] = useState(false);
  const [projectorMode, setProjectorMode] = useState(false);

  const segment = LESSON_SEGMENTS[activeIdx];

  const selectSegment = (idx: number) => {
    const clamped = Math.max(0, Math.min(LESSON_SEGMENTS.length - 1, idx));
    setActiveIdx(clamped);
    setSecondsLeft(LESSON_SEGMENTS[clamped].durationMinutes * 60);
    setRunning(false);
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setRunning((r) => !r);
      } else if (e.key === 'ArrowRight') {
        selectSegment(activeIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        selectSegment(activeIdx - 1);
      } else if (e.key.toLowerCase() === 'p') {
        setProjectorMode((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className={projectorMode ? 'fixed inset-0 z-50 overflow-y-auto bg-slate-50 p-6 sm:p-10' : 'mx-auto max-w-6xl px-6 py-10 space-y-8'}>
      <div className={projectorMode ? 'mx-auto max-w-5xl space-y-6' : 'space-y-8'}>
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-semibold text-indigo-800">
              Live 90-Minute Lesson Plan · Keys: Space (Play/Pause) · ← / → (Segments) · P (Projector)
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {COURSE_META.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleUnlockAll}
              className="btn-lift inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-700 cursor-pointer"
            >
              {state.unlockedAllStages ? (
                <>
                  <Unlock className="h-3.5 w-3.5 text-indigo-700" />
                  <span>All Stages Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                  <span>Unlock All Stages</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setProjectorMode((p) => !p)}
              className="btn-lift inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
            >
              {projectorMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{projectorMode ? 'Exit Projector' : 'Projector View'}</span>
            </button>
          </div>
        </div>

        {/* Segment Timer + Slide Canvas */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Segment List */}
          {!projectorMode && (
            <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs font-semibold text-slate-700">
                <span>8 Segments</span>
                <span className="font-mono text-slate-500 tabular-nums">90 min total</span>
              </div>
              <div className="space-y-1">
                {LESSON_SEGMENTS.map((seg, idx) => (
                  <button
                    key={seg.number}
                    type="button"
                    onClick={() => selectSegment(idx)}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition-all duration-150 cursor-pointer ${
                      idx === activeIdx
                        ? 'bg-indigo-900 text-white font-semibold shadow-xs'
                        : 'text-slate-700 hover:bg-indigo-50/50 hover:text-indigo-950 hover:translate-x-0.5'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono mr-2 opacity-80 tabular-nums">{seg.number}</span>
                      {seg.title}
                    </span>
                    <span className="font-mono opacity-80 tabular-nums shrink-0 ml-2">
                      {seg.durationMinutes}m
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          )}

          {/* Active Slide Deck Card */}
          <div className={projectorMode ? 'lg:col-span-12 space-y-6' : 'lg:col-span-8 space-y-6'}>
            <motion.div
              key={segment.number}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-indigo-950 via-indigo-700 to-blue-600" />
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-3">
                <div className="text-xs font-medium text-slate-600">
                  ENGLISH VERSION · 90 minutes ·{' '}
                  <strong className="font-mono text-indigo-900 tabular-nums">{segment.number}</strong>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-slate-900 tabular-nums mr-1">
                    {timeFormatted}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className="btn-lift inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-indigo-700 cursor-pointer"
                  >
                    {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{running ? 'Pause' : 'Start'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setSecondsLeft(segment.durationMinutes * 60);
                    }}
                    className="btn-lift inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-700 cursor-pointer"
                    aria-label="Reset segment timer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-8 sm:p-10 space-y-6">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                  {segment.title}
                </h2>
                <p className="text-base font-medium text-indigo-900">{segment.summary}</p>

                <div className="space-y-3 text-sm leading-relaxed text-slate-700">
                  {segment.bodyParagraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                {segment.codeExample && (
                  <pre className="console-scroll overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-sky-200">
                    {segment.codeExample.code}
                  </pre>
                )}

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-indigo-900">Prompt for Class</p>
                  <p className="text-sm font-semibold text-slate-900">{segment.askPredictVerify.ask}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>Ask, predict, verify</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeIdx === 0}
                      onClick={() => selectSegment(activeIdx - 1)}
                      className="btn-lift inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-indigo-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={activeIdx === LESSON_SEGMENTS.length - 1}
                      onClick={() => selectSegment(activeIdx + 1)}
                      className="btn-lift inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-indigo-700 disabled:opacity-40 cursor-pointer"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    {!projectorMode && (
                      <button
                        type="button"
                        onClick={() => onNavigate('playground')}
                        className="btn-lift rounded-md bg-indigo-900 px-3 py-1.5 font-semibold text-white hover:bg-indigo-800 cursor-pointer"
                      >
                        Demo in SQL Playground
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Speaker Notes */}
            {!projectorMode && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                <h3 className="text-xs font-semibold text-slate-700">Instructor Notes</h3>
                <ul className="space-y-1 text-xs text-slate-600">
                  {segment.speakerNotes.map((note, i) => (
                    <li key={i}>• {note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
