import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  Code2,
  Layers,
  Lock,
  Terminal,
  Unlock,
} from 'lucide-react';
import { motion } from 'motion/react';
import { COURSE_META, LESSON_SEGMENTS } from '../data/courseData';
import { useCourseStore } from '../store/useCourseStore';
import type { AppRoute, StageId } from '../types/course';
import { HeroObjectAnimator } from './HeroObjectAnimator';

interface OverviewPageProps {
  onNavigate: (route: AppRoute, subTab?: string) => void;
  onOpenAuth: (mode?: 'login' | 'signup') => void;
}

const STAGES: {
  id: StageId;
  title: string;
  subtitle: string;
  route: AppRoute;
  subTab?: string;
  segments: string;
}[] = [
  {
    id: 1,
    title: '1. Begin',
    subtitle: 'The media catalog problem & 3 Ask · Predict · Verify warm-ups',
    route: 'learn',
    subTab: 'begin',
    segments: '01/08 · 02/08',
  },
  {
    id: 2,
    title: '2. Learn',
    subtitle: '8 interactive segments, architecture path diagram & model comparison',
    route: 'learn',
    subTab: 'segments',
    segments: '03/08 – 06/08',
  },
  {
    id: 3,
    title: '3. Practise',
    subtitle: '4 browser labs: SQL/JSONB catalog, OID vs embedding, ODL/OQL & GIN workload',
    route: 'labs',
    subTab: 'lab1',
    segments: '06/08 · 07/08',
  },
  {
    id: 4,
    title: '4. Check & Apply',
    subtitle: '8-question quiz, media catalog defense assignment & peer review',
    route: 'assess',
    subTab: 'quiz',
    segments: '08/08',
  },
  {
    id: 5,
    title: '5. Reflect',
    subtitle: 'Takeaways, confidence self-check, badges & completion certificate',
    route: 'assess',
    subTab: 'reflect',
    segments: 'Summary',
  },
];

const OUTCOMES_LIST = [
  'Compare relational 1NF, pure OODBMS (ODMG ODL/OQL), and Object-Relational JSONB models',
  'Distinguish immutable Object Identity (OID) from structural value equality',
  'Model nested directors and ordered cast lists using struct and list constructors',
  'Build a working media catalog from empty schema to actor search in a browser',
  'Accelerate nested queries with GIN indexes and inspect EXPLAIN query plans',
  'Defend embedding vs referencing trade-offs using read, write, integrity, and schema costs',
];

export function OverviewPage({ onNavigate, onOpenAuth }: OverviewPageProps) {
  const {
    state,
    authUser,
    stageStatus,
    overallPercent,
    gradeBreakdown,
    earnedBadges,
    toggleUnlockAll,
  } = useCourseStore();

  const nextStage =
    STAGES.find((s) => stageStatus[s.id].unlocked && !stageStatus[s.id].completed) || STAGES[0];

  return (
    <div className="space-y-14 pb-16">
      {/* Midnight Indigo & Crisp Paper Hero Split */}
      <section className="blueprint-grid border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wide text-indigo-800">
                  Module 1 · 90 minutes · 8 segments · Ask, predict, verify
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl leading-[1.08]">
                  {COURSE_META.title}
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600">
                  {COURSE_META.outcome}
                </p>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-700 leading-relaxed">
                  <strong className="font-semibold text-indigo-900">The running case: </strong>
                  {COURSE_META.runningCase}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(nextStage.route, nextStage.subTab)}
                    className="btn-lift group inline-flex items-center gap-2 rounded-lg bg-indigo-900 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>
                      {overallPercent === 0 ? 'Start Stage 1: Begin' : `Continue: ${nextStage.title}`}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#f5b840] transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('playground')}
                    className="btn-lift inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-indigo-700 hover:bg-indigo-50/50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Terminal className="h-4 w-4 text-indigo-800" />
                    <span>Open SQL Playground</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <Cloud className="h-3.5 w-3.5 text-indigo-700 shrink-0" />
                  {authUser ? (
                    <span>
                      Signed in as <strong className="text-slate-900">{authUser.name}</strong> ({authUser.email}) — progress syncs across PCs.
                    </span>
                  ) : (
                    <span>
                      Using guest browser progress.{' '}
                      <button
                        type="button"
                        onClick={() => onOpenAuth('signup')}
                        className="font-semibold text-indigo-800 hover:underline cursor-pointer"
                      >
                        Sign up
                      </button>{' '}
                      or{' '}
                      <button
                        type="button"
                        onClick={() => onOpenAuth('login')}
                        className="font-semibold text-indigo-800 hover:underline cursor-pointer"
                      >
                        log in
                      </button>{' '}
                      to carry progress to any PC.
                    </span>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Animated Interactive Object-to-Index Simulator */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <HeroObjectAnimator />
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 space-y-14">
        {/* 4-Column Metric Strip */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Course Progress</p>
              <Layers className="h-4 w-4 text-indigo-800" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{overallPercent}%</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-800 transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {state.segmentsRead.length}/8 segments verified
            </p>
          </div>

          <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Lab 1 Milestones</p>
              <Code2 className="h-4 w-4 text-indigo-800" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {state.lab1Milestones.length}/6
            </p>
            <p className="mt-2 text-xs text-slate-500">Empty schema to GIN EXPLAIN</p>
          </div>

          <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Best Quiz Score</p>
              <CheckCircle2 className="h-4 w-4 text-blue-700" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {state.quizBestScore !== null ? `${state.quizBestScore}%` : '—'}
            </p>
            <p className="mt-2 text-xs text-slate-500">Pass threshold: 70%</p>
          </div>

          <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Weighted Grade</p>
              <Award className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-indigo-900 tabular-nums">
              {gradeBreakdown.total}/100
            </p>
            <p className="mt-2 text-xs text-slate-500 tabular-nums">
              {earnedBadges.length} badge(s) earned
            </p>
          </div>
        </section>

        {/* Pedagogical Loop + Outcomes Split */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold text-indigo-800">Learning Outcomes</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                What you will master in 90 minutes
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {OUTCOMES_LIST.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-700 transition-colors hover:border-indigo-700/30 hover:bg-white"
                >
                  <span className="font-mono font-bold text-indigo-800 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-indigo-900/30 bg-[#1a1f3c] p-6 text-slate-100 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-indigo-300">Method Across Every Segment</p>
              <h2 className="text-xl font-bold text-white">Ask · Predict · Verify</h2>
              <p className="text-xs leading-relaxed text-slate-200">
                You never passively run copied SQL. Every lab and segment asks what matters to the user, locks in your prediction first, and verifies it against the live PostgreSQL JSONB engine.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-lg border border-white/10 bg-[#0d1226] p-3">
                <p className="font-bold text-[#f5b840]">1. Ask</p>
                <p className="mt-1 text-[11px] text-slate-300">Which query dominates?</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0d1226] p-3">
                <p className="font-bold text-sky-300">2. Predict</p>
                <p className="mt-1 text-[11px] text-slate-300">Commit before running</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0d1226] p-3">
                <p className="font-bold text-white">3. Verify</p>
                <p className="mt-1 text-[11px] text-slate-300">Inspect EXPLAIN & rows</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5-Stage Learning Journey */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                5-Stage Learning Journey
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Complete each stage to unlock the next, or enable instructor unlock to inspect any activity immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={toggleUnlockAll}
              className="btn-lift inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-700 hover:bg-indigo-50/40 cursor-pointer whitespace-nowrap shrink-0"
            >
              {state.unlockedAllStages ? (
                <>
                  <Unlock className="h-3.5 w-3.5 text-indigo-800" />
                  <span>All stages unlocked (Instructor mode)</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                  <span>Unlock all stages</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            {STAGES.map((stage) => {
              const status = stageStatus[stage.id];
              return (
                <button
                  key={stage.id}
                  type="button"
                  disabled={!status.unlocked}
                  onClick={() => onNavigate(stage.route, stage.subTab)}
                  className={`card-interactive group flex flex-col justify-between rounded-xl border p-5 text-left ${
                    status.unlocked
                      ? 'border-slate-200 bg-white hover:border-indigo-700 hover:bg-indigo-50/30 cursor-pointer'
                      : 'border-slate-200 bg-slate-100/70 opacity-75 cursor-not-allowed'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {stage.segments}
                      </span>
                      {status.completed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Done
                        </span>
                      ) : status.unlocked ? (
                        <span className="text-xs font-semibold text-indigo-800">Open</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <Lock className="h-3.5 w-3.5" />
                          Locked
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-900 transition-colors">
                      {stage.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">{stage.subtitle}</p>
                  </div>

                  {status.unlocked && (
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-800">
                      <span>Open stage</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 8-Segment Syllabus Strip */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              90-Minute Module Map (01/08 – 08/08)
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('lesson-plan')}
              className="text-xs font-semibold text-indigo-800 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Open live 90-min timer & slides →
            </button>
          </div>

          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden">
            {LESSON_SEGMENTS.map((seg) => {
              const read = state.segmentsRead.includes(seg.number);
              return (
                <div
                  key={seg.number}
                  className="group flex flex-col gap-2 px-5 py-4 transition-colors duration-150 hover:bg-indigo-50/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-indigo-800 tabular-nums">
                        {seg.number}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{seg.durationMinutes} min</span>
                      <span aria-hidden="true">·</span>
                      <span>{seg.concepts.slice(0, 3).join(' · ')}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-950 transition-colors">
                      {seg.title}
                    </h3>
                    <p className="text-xs text-slate-600">{seg.summary}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-medium ${
                        read ? 'text-blue-700' : 'text-slate-500'
                      }`}
                    >
                      {read ? 'Verified' : 'Unread'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('learn', `seg:${seg.number}`)}
                      className="btn-lift rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 group-hover:border-indigo-700 group-hover:text-indigo-900 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
