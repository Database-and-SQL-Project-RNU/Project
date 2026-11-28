import { ArrowRight, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  ARCHITECTURE_HOTSPOTS,
  COURSE_META,
  LESSON_SEGMENTS,
  WARMUP_QUESTIONS,
} from '../data/courseData';
import { useCourseStore } from '../store/useCourseStore';
import type { AppRoute } from '../types/course';

interface LearnPageProps {
  initialSubTab?: string;
  onNavigate: (route: AppRoute, subTab?: string) => void;
}

type LearnTab = 'begin' | 'segments' | 'diagram' | 'compare';

export function LearnPage({ initialSubTab, onNavigate }: LearnPageProps) {
  const {
    state,
    stageStatus,
    answerWarmup,
    markSegmentRead,
    answerSegmentVerify,
    visitHotspot,
    toggleUnlockAll,
  } = useCourseStore();

  const [activeTab, setActiveTab] = useState<LearnTab>('begin');
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState(ARCHITECTURE_HOTSPOTS[0].id);

  useEffect(() => {
    if (!initialSubTab) return;
    if (initialSubTab === 'begin') setActiveTab('begin');
    else if (initialSubTab === 'segments') setActiveTab('segments');
    else if (initialSubTab === 'diagram') setActiveTab('diagram');
    else if (initialSubTab === 'compare') setActiveTab('compare');
    else if (initialSubTab.startsWith('seg:')) {
      const targetNum = initialSubTab.replace('seg:', '');
      const idx = LESSON_SEGMENTS.findIndex((s) => s.number === targetNum);
      if (idx >= 0) {
        setSegmentIndex(idx);
        setActiveTab('segments');
      }
    }
  }, [initialSubTab]);

  const stage2Unlocked = stageStatus[2].unlocked;
  const currentSegment = LESSON_SEGMENTS[segmentIndex];
  const selectedHotspot =
    ARCHITECTURE_HOTSPOTS.find((h) => h.id === selectedHotspotId) || ARCHITECTURE_HOTSPOTS[0];

  const handleSelectHotspot = (id: string) => {
    setSelectedHotspotId(id);
    visitHotspot(id);
  };

  const warmupDoneCount = WARMUP_QUESTIONS.filter((q) => Boolean(state.warmupAnswers[q.id])).length;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 space-y-8">
      {/* Page Header & Sub-Navigation */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-indigo-800">
            Stage 1 · Begin & Stage 2 · Learn
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Concepts, Architecture Path & 8-Segment Reader
          </h1>
          <p className="text-sm text-slate-600">{COURSE_META.runningCase}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
          {(
            [
              { id: 'begin', label: '1. Begin (Warm-up)' },
              { id: 'segments', label: '2. 8-Segment Reader' },
              { id: 'diagram', label: '3. Architecture Diagram' },
              { id: 'compare', label: '4. Model Comparison' },
            ] as const
          ).map((tab) => {
            const locked = tab.id !== 'begin' && !stage2Unlocked;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={locked}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white text-indigo-950 shadow-xs cursor-pointer'
                    : locked
                    ? 'text-slate-400 cursor-not-allowed'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 cursor-pointer'
                }`}
              >
                {locked && <Lock className="h-3 w-3" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!stage2Unlocked && activeTab === 'begin' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs text-slate-600">
          <span>
            Answer all 3 warm-up questions below ({warmupDoneCount}/3 complete) to unlock Stage 2: Learn.
          </span>
          <button
            type="button"
            onClick={toggleUnlockAll}
            className="font-semibold text-indigo-800 hover:text-indigo-950 hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            Unlock all stages (Instructor view)
          </button>
        </div>
      )}

      {/* TAB 1: BEGIN WARM-UP */}
      {activeTab === 'begin' && (
        <div className="space-y-8">
          <div className="blueprint-grid rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <p className="text-xs font-semibold text-indigo-800">Stage 1 · The Design Problem</p>
            <h2 className="text-lg font-bold text-slate-900">
              Ask first: which query or operation matters most to the user?
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 max-w-3xl">
              Before choosing between normalized relational tables, pure object databases (ODMG ODL/OQL), or PostgreSQL JSONB objects, predict how workload drives identity, embedding, and indexing.
            </p>
          </div>

          <div className="space-y-5">
            {WARMUP_QUESTIONS.map((q, idx) => {
              const selectedOptId = state.warmupAnswers[q.id];
              const selectedOption = q.options.find((o) => o.id === selectedOptId);
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-slate-500">
                      Question {idx + 1} of {WARMUP_QUESTIONS.length} · Ask · Predict · Verify
                    </p>
                    <h3 className="text-base font-bold text-slate-900">{q.question}</h3>
                    <p className="text-xs text-slate-600">{q.context}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {q.options.map((opt) => {
                      const isSelected = selectedOptId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => answerWarmup(q.id, opt.id)}
                          className={`card-interactive rounded-lg border px-4 py-3.5 text-left text-sm cursor-pointer ${
                            isSelected
                              ? opt.isCorrect
                                ? 'border-blue-600 bg-blue-50/80 text-blue-950 font-medium'
                                : 'border-amber-600 bg-amber-50/80 text-amber-950 font-medium'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-700/60 hover:bg-indigo-50/30'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className={`rounded-lg border px-4 py-3 text-xs leading-relaxed ${
                        selectedOption.isCorrect
                          ? 'border-blue-200 bg-blue-50 text-blue-950'
                          : 'border-amber-200 bg-amber-50 text-amber-950'
                      }`}
                    >
                      <strong className="font-semibold">
                        {selectedOption.isCorrect ? 'Verified: ' : 'Predict Check: '}
                      </strong>
                      {selectedOption.explanation}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {stage2Unlocked && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('segments')}
                className="btn-lift group inline-flex items-center gap-2 rounded-lg bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 cursor-pointer"
              >
                <span>Proceed to Stage 2: 8-Segment Reader</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 8-SEGMENT READER */}
      {activeTab === 'segments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Segment Sidebar */}
          <aside className="lg:col-span-4 space-y-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-semibold text-slate-700">Lesson Segments</span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {state.segmentsRead.length}/8 verified
                </span>
              </div>
              <div className="space-y-1">
                {LESSON_SEGMENTS.map((seg, idx) => {
                  const isCurrent = idx === segmentIndex;
                  const isRead = state.segmentsRead.includes(seg.number);
                  return (
                    <button
                      key={seg.number}
                      type="button"
                      onClick={() => setSegmentIndex(idx)}
                      className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs transition-all duration-150 cursor-pointer ${
                        isCurrent
                          ? 'bg-indigo-900 text-white font-semibold shadow-xs'
                          : 'text-slate-700 hover:bg-indigo-50/60 hover:text-indigo-950 hover:translate-x-0.5'
                      }`}
                    >
                      <span className="truncate">
                        <span className="font-mono mr-2 opacity-80 tabular-nums">{seg.number}</span>
                        {seg.title}
                      </span>
                      {isRead && (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isCurrent ? 'text-amber-300' : 'text-blue-600'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Segment Slide / Chapter Card */}
          <div className="lg:col-span-8 space-y-6">
            <motion.article
              key={currentSegment.number}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-indigo-950 via-indigo-700 to-blue-600" />
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    English Version · 90 minutes ·{' '}
                    <strong className="font-mono text-indigo-900 tabular-nums">
                      {currentSegment.number}
                    </strong>
                  </span>
                  <span className="tabular-nums">{currentSegment.durationMinutes} min segment</span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    {currentSegment.title}
                  </h2>
                  <p className="text-sm font-medium text-indigo-800">{currentSegment.summary}</p>
                </div>

                <div className="text-xs text-slate-500">
                  Focus: {currentSegment.concepts.join(' · ')}
                </div>

                <div className="space-y-3 text-sm leading-relaxed text-slate-700">
                  {currentSegment.bodyParagraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                {currentSegment.codeExample && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-600">
                      {currentSegment.codeExample.label}
                    </p>
                    <pre className="console-scroll overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-indigo-100">
                      {currentSegment.codeExample.code}
                    </pre>
                  </div>
                )}

                {/* Inline Ask · Predict · Verify checkpoint */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                  <p className="text-xs font-semibold text-indigo-900">
                    Ask, Predict, Verify · Segment Check
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {currentSegment.askPredictVerify.ask}
                  </p>
                  <div className="space-y-2">
                    {currentSegment.askPredictVerify.predictOptions.map((opt, idx) => {
                      const chosen = state.segmentVerifyAnswers[currentSegment.number];
                      const isChosen = chosen === idx;
                      const isCorrect = idx === currentSegment.askPredictVerify.correctIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => answerSegmentVerify(currentSegment.number, idx)}
                          className={`card-interactive w-full rounded-lg border px-3.5 py-2.5 text-left text-xs cursor-pointer ${
                            isChosen
                              ? isCorrect
                                ? 'border-blue-600 bg-blue-50 text-blue-950 font-semibold'
                                : 'border-amber-600 bg-amber-50 text-amber-950 font-semibold'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-700/60 hover:bg-indigo-50/30'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {state.segmentVerifyAnswers[currentSegment.number] !== undefined && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs leading-relaxed text-slate-700 pt-1"
                    >
                      <strong className="font-semibold text-indigo-900">Verify: </strong>
                      {currentSegment.askPredictVerify.verifyExplanation}
                    </motion.p>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={segmentIndex === 0}
                      onClick={() => setSegmentIndex((i) => Math.max(0, i - 1))}
                      className="btn-lift inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-700 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={segmentIndex === LESSON_SEGMENTS.length - 1}
                      onClick={() => {
                        markSegmentRead(currentSegment.number);
                        setSegmentIndex((i) => Math.min(LESSON_SEGMENTS.length - 1, i + 1));
                      }}
                      className="btn-lift inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-700 disabled:opacity-40 cursor-pointer"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => markSegmentRead(currentSegment.number)}
                      className={`btn-lift rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                        state.segmentsRead.includes(currentSegment.number)
                          ? 'bg-blue-50 text-blue-900 border border-blue-200'
                          : 'bg-indigo-900 text-white hover:bg-indigo-800'
                      }`}
                    >
                      {state.segmentsRead.includes(currentSegment.number)
                        ? 'Segment Verified'
                        : 'Mark Segment Read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('diagram')}
                      className="text-xs font-semibold text-indigo-800 hover:text-indigo-950 hover:underline cursor-pointer"
                    >
                      Architecture Diagram →
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE ARCHITECTURE DIAGRAM (04/08) */}
      {activeTab === 'diagram' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Interactive Architecture Path (Segment 04/08)
              </h2>
              <p className="text-xs text-slate-600">
                Click all 8 hotspots to trace one media catalog operation from client to disk and back ({state.diagramHotspotsVisited.length}/8 explored).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('labs', 'lab1')}
              className="btn-lift group inline-flex items-center gap-1.5 rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Open Browser Labs</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Interactive 4-Layer Pipeline */}
            <div className="blueprint-grid lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              {(['Client', 'Logical', 'Physical', 'Result'] as const).map((layerName, lIdx) => {
                const nodes = ARCHITECTURE_HOTSPOTS.filter((h) => h.layer === layerName);
                return (
                  <div key={layerName} className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500">{layerName} Layer</p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {nodes.map((node) => {
                        const isSelected = node.id === selectedHotspot.id;
                        const isVisited = state.diagramHotspotsVisited.includes(node.id);
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => handleSelectHotspot(node.id)}
                            className={`card-interactive group rounded-lg border p-3.5 text-left cursor-pointer ${
                              isSelected
                                ? 'border-indigo-800 bg-indigo-50/80 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-indigo-600/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono font-semibold text-indigo-800 tabular-nums">
                                Step 0{node.step}
                              </span>
                              <span className={isVisited ? 'text-blue-700 font-medium' : 'text-slate-400 group-hover:text-indigo-700 transition-colors'}>
                                {isVisited ? 'Visited' : 'Inspect →'}
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-indigo-950">
                              {node.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-600">{node.summary}</p>
                          </button>
                        );
                      })}
                    </div>
                    {lIdx < 3 && (
                      <div className="flex justify-center pt-1">
                        <ChevronDown className="h-4 w-4 text-indigo-700/60" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Hotspot Detail Deck */}
            <motion.div
              key={selectedHotspot.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="lg:col-span-5 rounded-2xl border border-indigo-900/40 bg-slate-950 p-6 text-slate-100 shadow-lg space-y-4 blueprint-grid-dark"
            >
              <div className="text-xs font-semibold text-indigo-300">
                Step 0{selectedHotspot.step} · {selectedHotspot.layer} Layer
              </div>
              <h3 className="text-lg font-bold text-white">{selectedHotspot.title}</h3>
              <p className="text-sm leading-relaxed text-slate-200">{selectedHotspot.detail}</p>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-indigo-300/90">Concrete Artifact</p>
                <pre className="console-scroll overflow-x-auto rounded-xl border border-white/15 bg-slate-950/90 p-3.5 font-mono text-xs text-sky-200">
                  {selectedHotspot.exampleCode}
                </pre>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* TAB 4: MODEL COMPARISON MATRIX (03/08 & 05/08) */}
      {activeTab === 'compare' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-slate-900">
                Model & Representation Comparison (Segments 03/08 & 05/08)
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Evaluate how Normalized Relational, Pure OODBMS (ODMG), and Object-Relational JSONB handle the Media Catalog workload.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Dimension</th>
                    <th className="px-5 py-3 font-semibold">Normalized Relational (1NF)</th>
                    <th className="px-5 py-3 font-semibold">Pure OODBMS (ODMG ODL/OQL)</th>
                    <th className="px-5 py-3 font-semibold text-indigo-950">Object-Relational (PostgreSQL JSONB)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr className="transition-colors hover:bg-indigo-50/35">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">Identity</td>
                    <td className="px-5 py-3.5">User-defined Primary Keys (`film_id`)</td>
                    <td className="px-5 py-3.5">Immutable system OID independent of values</td>
                    <td className="px-5 py-3.5">Stable PK (`id int PRIMARY KEY`) + nested document</td>
                  </tr>
                  <tr className="transition-colors hover:bg-indigo-50/35">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">Type Constructors</td>
                    <td className="px-5 py-3.5">Flat tuples only; cast requires a join table</td>
                    <td className="px-5 py-3.5">`struct`, `set`, `bag`, `list`, `array`, `Ref&lt;T&gt;`</td>
                    <td className="px-5 py-3.5">JSON objects (struct) + JSON arrays (ordered list)</td>
                  </tr>
                  <tr className="transition-colors hover:bg-indigo-50/35">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">Encapsulation</td>
                    <td className="px-5 py-3.5">Data passive; logic in SQL views / app layer</td>
                    <td className="px-5 py-3.5">Methods (`hasActor()`) stored inside class schema</td>
                    <td className="px-5 py-3.5">Passive binary data + SQL operators / PL/pgSQL</td>
                  </tr>
                  <tr className="transition-colors hover:bg-indigo-50/35">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">Read Film Card</td>
                    <td className="px-5 py-3.5">2–3 JOINs across film, director, film_cast, actor</td>
                    <td className="px-5 py-3.5">Direct pointer navigation (`f.director.name`)</td>
                    <td className="px-5 py-3.5">1 row fetch (<code>doc-&gt;&gt;'title'</code>, <code>doc#&gt;&gt;{'\'{director,name}\''}</code>)</td>
                  </tr>
                  <tr className="transition-colors hover:bg-indigo-50/35">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">Rename Director</td>
                    <td className="px-5 py-3.5">1 row update in `director` table (no anomaly)</td>
                    <td className="px-5 py-3.5">1 object update via shared `Ref&lt;Director&gt;` OID</td>
                    <td className="px-5 py-3.5">Must update every embedded film copy (write cost)</td>
                  </tr>
                  <tr className="transition-colors hover:bg-indigo-50/35">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">Actor Search Index</td>
                    <td className="px-5 py-3.5">B-tree on `actor(name)` + `film_cast(actor_id)`</td>
                    <td className="px-5 py-3.5">Path index over extent `Films`</td>
                    <td className="px-5 py-3.5">GIN inverted index (`USING GIN (doc jsonb_path_ops)`)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('labs', 'lab1')}
              className="btn-lift group inline-flex items-center gap-2 rounded-lg bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 cursor-pointer"
            >
              <span>Continue to Stage 3: Interactive Browser Labs</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
