import { Award, CheckCircle2, Lock, Printer, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  ASSIGNMENT_RUBRIC,
  QUIZ_QUESTIONS,
  SAMPLE_SUBMISSIONS,
} from '../data/courseData';
import { useCourseStore } from '../store/useCourseStore';
import type { AppRoute, RubricCriterion } from '../types/course';

interface AssessPageProps {
  initialSubTab?: string;
  onNavigate: (route: AppRoute, subTab?: string) => void;
}

type AssessTab = 'quiz' | 'assignment' | 'peer' | 'reflect';

export function AssessPage({ initialSubTab, onNavigate }: AssessPageProps) {
  const {
    state,
    stageStatus,
    gradeBreakdown,
    earnedBadges,
    setLearnerName,
    answerQuiz,
    submitQuiz,
    resetQuiz,
    updateAssignmentField,
    submitAssignment,
    submitPeerReview,
    setSelfAssessment,
    toggleUnlockAll,
    loadAssignmentStarter,
    resetAllProgress,
  } = useCourseStore();

  const [activeTab, setActiveTab] = useState<AssessTab>('quiz');
  const [peerDrafts, setPeerDrafts] = useState<
    Record<string, { scores: Record<RubricCriterion['id'], number>; comment: string }>
  >(() => ({
    sub_maya: { scores: { schema: 22, query: 24, result: 22, tradeoff: 22 }, comment: '' },
    sub_tariq: { scores: { schema: 18, query: 12, result: 10, tradeoff: 8 }, comment: '' },
  }));

  useEffect(() => {
    if (
      initialSubTab === 'quiz' ||
      initialSubTab === 'assignment' ||
      initialSubTab === 'peer' ||
      initialSubTab === 'reflect'
    ) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  if (!stageStatus[4].unlocked) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <Lock className="mx-auto h-8 w-8 text-slate-400" />
          <h1 className="text-xl font-bold text-slate-900">Stage 4: Assessment is Locked</h1>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            Complete at least 4 checkpoints in Lab 1 and one additional lab in Stage 3 first, or unlock all stages in Instructor mode.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('labs', 'lab1')}
              className="btn-lift rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
            >
              Return to Stage 3: Labs
            </button>
            <button
              type="button"
              onClick={toggleUnlockAll}
              className="btn-lift rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Unlock all stages
            </button>
          </div>
        </div>
      </div>
    );
  }

  const answeredCount = QUIZ_QUESTIONS.filter((q) => Boolean(state.quizAnswers[q.id])).length;
  const certCode = `OODB-${Math.max(1000, gradeBreakdown.total * 73 + state.learnerName.length * 19)}`;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 space-y-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-indigo-800">
            Stage 4 · Check & Apply & Stage 5 · Reflect
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quiz, Deliverable Defense, Peer Review & Certificate
          </h1>
          <p className="text-sm text-slate-600">
            Verify understanding, deliver your working media catalog + trade-off justification, and earn your grade report.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
          {(
            [
              { id: 'quiz', label: '1. Quiz (30%)' },
              { id: 'assignment', label: '2. Deliverable (20%)' },
              { id: 'peer', label: '3. Peer Review (10%)' },
              { id: 'reflect', label: '4. Reflect & Certificate' },
            ] as const
          ).map((t) => {
            const locked = t.id === 'reflect' && !stageStatus[5].unlocked;
            return (
              <button
                key={t.id}
                type="button"
                disabled={locked}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                  activeTab === t.id
                    ? 'bg-white text-indigo-950 shadow-xs cursor-pointer'
                    : locked
                    ? 'text-slate-400 cursor-not-allowed'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 cursor-pointer'
                }`}
              >
                {locked && <Lock className="h-3 w-3" />}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: QUIZ */}
      {activeTab === 'quiz' && (
        <motion.div
          key="quiz"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
            <div className="text-xs text-slate-600">
              <strong className="text-slate-900 font-semibold">Module Quiz:</strong>{' '}
              {QUIZ_QUESTIONS.length} questions · Pass threshold 70% · Best score:{' '}
              <span className="font-mono font-bold text-indigo-900 tabular-nums">
                {state.quizBestScore !== null ? `${state.quizBestScore}%` : 'Not attempted'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {state.quizSubmitted && (
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="btn-lift inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retake Quiz
                </button>
              )}
              <button
                type="button"
                disabled={answeredCount < QUIZ_QUESTIONS.length || state.quizSubmitted}
                onClick={() => submitQuiz()}
                className="btn-lift rounded-lg bg-indigo-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-40 cursor-pointer"
              >
                Grade Quiz ({answeredCount}/{QUIZ_QUESTIONS.length})
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const selected = state.quizAnswers[q.id];
              const isCorrect = selected === q.correctOptionId;
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500">
                      Question {idx + 1} · {q.topic}
                    </p>
                    <h2 className="text-base font-bold text-slate-900">{q.question}</h2>
                    {q.codeSnippet && (
                      <pre className="rounded-lg bg-slate-900 p-3 font-mono text-xs text-sky-200 overflow-x-auto">
                        {q.codeSnippet}
                      </pre>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const isChosen = selected === opt.id;
                      let stateStyle =
                        'border-slate-200 bg-white text-slate-800 hover:border-indigo-700/60 hover:bg-indigo-50/25';
                      if (state.quizSubmitted) {
                        if (opt.id === q.correctOptionId) {
                          stateStyle = 'border-blue-600 bg-blue-50 text-blue-950 font-semibold';
                        } else if (isChosen) {
                          stateStyle = 'border-red-500 bg-red-50 text-red-950 font-medium';
                        }
                      } else if (isChosen) {
                        stateStyle = 'border-indigo-800 bg-indigo-50/75 text-indigo-950 font-semibold';
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={state.quizSubmitted}
                          onClick={() => answerQuiz(q.id, opt.id)}
                          className={`card-interactive rounded-lg border px-4 py-3 text-left text-xs cursor-pointer ${stateStyle}`}
                        >
                          <span className="font-mono font-bold mr-2 uppercase">{opt.id}.</span>
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>

                  {state.quizSubmitted && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`rounded-lg border px-4 py-3 text-xs leading-relaxed ${
                        isCorrect
                          ? 'border-blue-200 bg-blue-50 text-blue-950'
                          : 'border-amber-200 bg-amber-50 text-amber-950'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <strong>Correct:</strong> {q.explanation}
                        </>
                      ) : (
                        <>
                          <strong>Misconception check:</strong>{' '}
                          {q.misconceptions[selected || ''] || q.explanation}{' '}
                          <span className="block mt-1 text-slate-700">{q.explanation}</span>
                        </>
                      )}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* TAB 2: ASSIGNMENT DELIVERABLE (08/08) */}
      {activeTab === 'assignment' && (
        <motion.div
          key="assignment"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start"
        >
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
            <div>
              <p className="text-xs font-semibold text-indigo-800">Segment 08/08 · Hands-on Deliverable</p>
              <h2 className="text-lg font-bold text-slate-900">
                Deliver: Schema/Structure, Query, Result & Trade-off Justification
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Paste or refine your media catalog SQL/JSONB schema, actor search query, verified output rows, and workload defense.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    1. Schema / Structure (with Stable ID & Optional GIN Index)
                  </label>
                  <button
                    type="button"
                    onClick={loadAssignmentStarter}
                    className="text-[11px] font-semibold text-indigo-800 hover:underline cursor-pointer"
                  >
                    Load Starter Schema
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={state.assignment.schemaCode}
                  onChange={(e) => updateAssignmentField('schemaCode', e.target.value)}
                  placeholder="CREATE TABLE film(id int PRIMARY KEY, doc jsonb);&#10;CREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops);"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 font-mono text-xs text-indigo-50 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  2. Path Extraction & Actor Search Query
                </label>
                <textarea
                  rows={3}
                  value={state.assignment.queryCode}
                  onChange={(e) => updateAssignmentField('queryCode', e.target.value)}
                  placeholder="SELECT doc->>'title' AS title, doc#>>'{director,name}' AS director FROM film WHERE doc->'cast' @> '[&quot;Amy Adams&quot;]';"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 font-mono text-xs text-indigo-50 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  3. Verified Query Result
                </label>
                <textarea
                  rows={3}
                  value={state.assignment.resultOutput}
                  onChange={(e) => updateAssignmentField('resultOutput', e.target.value)}
                  placeholder="Arrival | Denis Villeneuve"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  4. Short Trade-off Justification (Read, Write, Integrity & Schema-Change Costs)
                </label>
                <textarea
                  rows={4}
                  value={state.assignment.tradeoffDefense}
                  onChange={(e) => updateAssignmentField('tradeoffDefense', e.target.value)}
                  placeholder="Explain why embedding director/cast inside JSONB with a GIN index fits a read-heavy media catalog, and name the exact write or referential integrity cost you accept..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700/15"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => submitAssignment()}
                  className="btn-lift rounded-lg bg-indigo-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
                >
                  {state.assignment.submitted ? 'Re-evaluate Deliverable' : 'Submit & Auto-Check Deliverable'}
                </button>
              </div>

              {state.assignment.submitted && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-sm font-bold text-indigo-950">
                    <span>Rubric Auto-Check Score</span>
                    <span className="font-mono tabular-nums">{state.assignment.autoScore}/100</span>
                  </div>
                  <ul className="space-y-1 text-xs text-slate-800">
                    {state.assignment.feedback.map((f, i) => (
                      <li key={i}>• {f}</li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Grading Rubric (100 pts)</h3>
            <div className="divide-y divide-slate-100">
              {ASSIGNMENT_RUBRIC.map((c) => (
                <div key={c.id} className="py-3 space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-900">
                    <span>{c.title}</span>
                    <span className="font-mono text-indigo-800 tabular-nums">{c.maxPoints} pts</span>
                  </div>
                  <p className="text-xs text-slate-600">{c.description}</p>
                </div>
              ))}
            </div>
          </aside>
        </motion.div>
      )}

      {/* TAB 3: PEER REVIEW */}
      {activeTab === 'peer' && (
        <motion.div
          key="peer"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-slate-900">
              Peer Review Calibration (10% of Grade)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Score two sample submissions against the 4-criterion rubric to sharpen your ability to defend trade-offs.
            </p>
          </div>

          <div className="space-y-6">
            {SAMPLE_SUBMISSIONS.map((sub) => {
              const draft = peerDrafts[sub.id];
              const saved = state.peerReviews[sub.id];
              return (
                <div key={sub.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{sub.studentName}</h3>
                      <p className="text-xs text-slate-500">{sub.approach}</p>
                    </div>
                    {saved && (
                      <span className="text-xs font-semibold text-blue-700 tabular-nums">
                        Calibration Accuracy: {saved.accuracy}%
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-7 space-y-3 text-xs">
                      <pre className="rounded-lg bg-slate-900 p-3 font-mono text-indigo-50 overflow-x-auto">
                        {sub.schemaCode}
                        {'\n\n'}
                        {sub.queryCode}
                      </pre>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="font-semibold text-slate-700">Trade-off Defense:</p>
                        <p className="mt-1 text-slate-700 leading-relaxed">{sub.tradeoffDefense}</p>
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                      {ASSIGNMENT_RUBRIC.map((crit) => {
                        const val = draft.scores[crit.id];
                        return (
                          <div key={crit.id} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-slate-800">
                              <span>{crit.title}</span>
                              <span className="font-mono tabular-nums">
                                {val}/{crit.maxPoints}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={crit.maxPoints}
                              value={val}
                              onChange={(e) =>
                                setPeerDrafts((prev) => ({
                                  ...prev,
                                  [sub.id]: {
                                    ...prev[sub.id],
                                    scores: {
                                      ...prev[sub.id].scores,
                                      [crit.id]: Number(e.target.value),
                                    },
                                  },
                                }))
                              }
                              className="w-full accent-indigo-800 cursor-pointer"
                            />
                          </div>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() =>
                          submitPeerReview(
                            sub.id,
                            draft.scores,
                            sub.instructorScores,
                            draft.comment
                          )
                        }
                        className="btn-lift w-full rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
                      >
                        {saved ? 'Update Peer Evaluation' : 'Submit Peer Evaluation'}
                      </button>
                      {saved && (
                        <p className="text-xs text-slate-700 leading-relaxed pt-1">
                          <strong>Instructor Reference:</strong>{' '}
                          {Object.values(sub.instructorScores).reduce((a, b) => a + b, 0)}/100 —{' '}
                          {sub.instructorNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* TAB 4: STAGE 5 REFLECT, GRADES, BADGES & CERTIFICATE */}
      {activeTab === 'reflect' && (
        <motion.div
          key="reflect"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-8"
        >
          {/* Grade Report + Badges */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="card-interactive lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Weighted Grade Report</h2>
              <div className="divide-y divide-slate-100 text-sm">
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-600">Interactive Labs (40%)</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {gradeBreakdown.labs}%
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-600">Module Quiz (30%)</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {gradeBreakdown.quiz}%
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-600">Media Catalog Deliverable (20%)</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {gradeBreakdown.assignment}%
                  </span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-600">Peer Review Calibration (10%)</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {gradeBreakdown.peerReview}%
                  </span>
                </div>
                <div className="flex justify-between pt-3 text-base font-bold text-indigo-950">
                  <span>Final Module Score</span>
                  <span className="font-mono tabular-nums">{gradeBreakdown.total}/100</span>
                </div>
              </div>
            </div>

            <div className="card-interactive lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">
                Earned Badges ({earnedBadges.length}/7)
              </h2>
              {earnedBadges.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Complete labs, the quiz, and peer reviews to unlock achievement badges.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {earnedBadges.map((b) => (
                    <div
                      key={b.id}
                      className="card-interactive group flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 hover:border-indigo-600/50"
                    >
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-indigo-800 transition-transform duration-200 group-hover:scale-110" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{b.title}</p>
                        <p className="text-[11px] text-slate-600">{b.subtitle}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Outcome Confidence Self-Assessment */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Outcome Confidence Self-Assessment
            </h2>
            <div className="space-y-3">
              {[
                {
                  id: 'o1',
                  text: 'Explain object identity (OID) vs value, type constructors, encapsulation, and ODMG ODL/OQL.',
                },
                {
                  id: 'o2',
                  text: 'Build a media catalog from empty schema to nested director/cast JSONB and actor search in a browser.',
                },
                {
                  id: 'o3',
                  text: 'Defend embedding vs referencing and GIN indexing using read, write, integrity, and schema-change costs.',
                },
              ].map((outcome) => (
                <div
                  key={outcome.id}
                  className="flex flex-col gap-2 rounded-lg border border-slate-200 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-xs font-medium text-slate-800">{outcome.text}</p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setSelfAssessment(outcome.id, rating)}
                        className={`btn-lift h-8 w-8 rounded-md border text-xs font-mono font-semibold cursor-pointer ${
                          state.selfAssessment[outcome.id] === rating
                            ? 'border-indigo-800 bg-indigo-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-700'
                        }`}
                      >
                        {rating}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Certificate of Completion */}
          <div className="blueprint-grid rounded-2xl border-2 border-indigo-900 bg-white p-8 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold text-indigo-800">Certificate of Completion</p>
                <h2 className="text-2xl font-bold text-slate-900">
                  Complex Objects and Object-Oriented Databases
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={state.learnerName}
                  onChange={(e) => setLearnerName(e.target.value)}
                  aria-label="Learner name on certificate"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-lift inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-indigo-700 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-700">
              <p>
                Awarded to <strong className="text-slate-950">{state.learnerName}</strong> for completing the 90-minute interactive module, building a JSONB media catalog with actor search and GIN indexing, and defending architectural trade-offs.
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-500 font-mono">
                <span className="inline-flex items-center gap-1 text-blue-700 font-sans font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  Weighted Grade: {gradeBreakdown.total}/100
                </span>
                <span>Verification Code: {certCode}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={resetAllProgress}
                className="text-xs text-slate-500 hover:text-red-700 transition-colors cursor-pointer"
              >
                Reset all course progress
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
