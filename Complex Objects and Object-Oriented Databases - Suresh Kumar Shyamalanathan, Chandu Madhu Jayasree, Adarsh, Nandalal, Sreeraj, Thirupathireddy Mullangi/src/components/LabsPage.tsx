import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { LAB1_MILESTONES } from '../data/courseData';
import { useCourseStore } from '../store/useCourseStore';
import type { AppRoute } from '../types/course';
import { SqlWorkbench } from './SqlWorkbench';

interface LabsPageProps {
  initialSubTab?: string;
  onNavigate: (route: AppRoute, subTab?: string) => void;
}

type LabTab = 'lab1' | 'lab2' | 'lab3' | 'lab4';

export function LabsPage({ initialSubTab, onNavigate }: LabsPageProps) {
  const {
    state,
    stageStatus,
    setLabPrediction,
    recordLab1Milestones,
    completeLab,
    toggleUnlockAll,
  } = useCourseStore();

  const [activeLab, setActiveLab] = useState<LabTab>('lab1');

  // Lab 2 state: OID Reference vs Embedded Document
  const [lab2Mode, setLab2Mode] = useState<'embedded' | 'oid'>('embedded');
  const [directorName, setDirectorName] = useState('Denis Villeneuve');
  const [renamedCount, setRenamedCount] = useState(0);
  const [staleCopySimulated, setStaleCopySimulated] = useState(false);

  // Lab 3 state: ODMG ODL/OQL to JSONB
  const [oqlActor, setOqlActor] = useState('Amy Adams');

  // Lab 4 state: Workload & GIN Index Analyzer
  const [catalogSize, setCatalogSize] = useState(50000);
  const [actorSearchPct, setActorSearchPct] = useState(75);
  const [hasGinIndex, setHasGinIndex] = useState(true);

  useEffect(() => {
    if (initialSubTab === 'lab1' || initialSubTab === 'lab2' || initialSubTab === 'lab3' || initialSubTab === 'lab4') {
      setActiveLab(initialSubTab);
    }
  }, [initialSubTab]);

  if (!stageStatus[3].unlocked) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <Lock className="mx-auto h-8 w-8 text-slate-400" />
          <h1 className="text-xl font-bold text-slate-900">Stage 3: Browser Labs is Locked</h1>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            Verify at least 4 lesson segments and inspect 4 architecture hotspots in Stage 2 first, or unlock all stages in Instructor mode.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('learn', 'segments')}
              className="btn-lift rounded-lg bg-indigo-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer"
            >
              Return to Stage 2: Learn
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

  // Lab 4 calculations
  const seqScanMs = Number((catalogSize * 0.0024).toFixed(1));
  const ginScanMs = Number((1.2 + Math.log10(Math.max(10, catalogSize)) * 0.9).toFixed(1));
  const writePenaltyMs = hasGinIndex ? 2.8 : 0.6;
  const indexSizeMb = hasGinIndex ? Math.round((catalogSize * 0.42) / 1000) : 0;
  const readLatencyMs = hasGinIndex ? ginScanMs : seqScanMs;

  const sampleOqlFilms = [
    { id: 1, title: 'Arrival', director: 'Denis Villeneuve', cast: ['Amy Adams', 'Jeremy Renner'] },
    { id: 2, title: 'Blade Runner 2049', director: 'Denis Villeneuve', cast: ['Ryan Gosling', 'Harrison Ford'] },
    { id: 3, title: 'Her', director: 'Spike Jonze', cast: ['Joaquin Phoenix', 'Amy Adams'] },
    { id: 4, title: 'American Hustle', director: 'David O. Russell', cast: ['Christian Bale', 'Amy Adams', 'Jeremy Renner'] },
  ];
  const oqlMatches = sampleOqlFilms.filter((f) => f.cast.includes(oqlActor));

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 space-y-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-indigo-800">Stage 3 · Practise in the Browser</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Interactive Labs: Build & Defend the Media Catalog
          </h1>
          <p className="text-sm text-slate-600">
            Zero install. Predict first, then run queries and simulate model trade-offs live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 self-start">
          {(
            [
              { id: 'lab1', label: 'Lab 1 · SQL & JSONB' },
              { id: 'lab2', label: 'Lab 2 · OID vs Embed' },
              { id: 'lab3', label: 'Lab 3 · ODL & OQL' },
              { id: 'lab4', label: 'Lab 4 · GIN Workload' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveLab(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeLab === t.id
                  ? 'bg-white text-indigo-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* LAB 1: BROWSER SQL + JSONB CATALOG BUILDER */}
      {activeLab === 'lab1' && (
        <motion.div
          key="lab1"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Predict First Banner */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-indigo-900">
                Ask · Predict · Verify before running Lab 1
              </p>
              <span className="text-xs text-slate-500 tabular-nums">
                {state.lab1Milestones.length}/{LAB1_MILESTONES.length} milestones verified
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              In PostgreSQL JSONB, what does `SELECT doc-&gt;&gt;'title', doc#&gt;&gt;'{`{director,name}`}' FROM film;` return after inserting Arrival?
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                'Raw binary bytes that require a separate JSON.parse call',
                'Two plain text columns: "Arrival" and "Denis Villeneuve"',
                'An error because nested objects cannot live inside SQL tables',
              ].map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLabPrediction('lab1', idx)}
                  className={`card-interactive rounded-lg border px-3 py-2.5 text-left text-xs cursor-pointer ${
                    state.labPredictions.lab1 === idx
                      ? idx === 1
                        ? 'border-blue-600 bg-blue-50 text-blue-950 font-semibold'
                        : 'border-amber-600 bg-amber-50 text-amber-950 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-700/60 hover:bg-indigo-50/30'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* 6 Auto-verified Milestones */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Lab 1 Checkpoints (Auto-verified as you run SQL below)
            </h2>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {LAB1_MILESTONES.map((m) => {
                const done = state.lab1Milestones.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-2.5 rounded-lg border p-3 transition-colors duration-150 ${
                      done
                        ? 'border-blue-200 bg-blue-50/70'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        done ? 'text-blue-600' : 'text-slate-300'
                      }`}
                    />
                    <div className="space-y-1">
                      <p className={`text-xs font-semibold ${done ? 'text-blue-950' : 'text-slate-800'}`}>
                        {m.label}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 break-all">{m.hint}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <SqlWorkbench
            initialMode="empty"
            showDatasetLoader={false}
            title="Lab 1 Console · Empty Schema to Actor Search + GIN EXPLAIN"
            onMilestonesTriggered={(ids) => recordLab1Milestones(ids)}
          />
        </motion.div>
      )}

      {/* LAB 2: OID VS VALUE & REFERENCE VS EMBEDDING */}
      {activeLab === 'lab2' && (
        <motion.div
          key="lab2"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Lab 2: Object Identity (OID) vs Value & Reference vs Embedding
                </h2>
                <p className="text-xs text-slate-600">
                  Switch representations, then rename the director of Arrival & Blade Runner 2049 to observe read hops vs update anomalies.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setLab2Mode('embedded')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    lab2Mode === 'embedded' ? 'bg-white text-indigo-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Embedded Struct
                </button>
                <button
                  type="button"
                  onClick={() => setLab2Mode('oid')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    lab2Mode === 'oid' ? 'bg-white text-indigo-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  OID Reference (Ref&lt;Director&gt;)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-4">
                {lab2Mode === 'embedded' ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      { id: 1, title: 'Arrival (2016)', name: directorName },
                      {
                        id: 2,
                        title: 'Blade Runner 2049 (2017)',
                        name: staleCopySimulated ? 'Denis Villeneuve (STALE COPY)' : directorName,
                      },
                    ].map((film) => (
                      <div key={film.id} className="card-interactive rounded-xl border border-slate-700 bg-slate-900 p-4 font-mono text-xs text-slate-100 space-y-1.5">
                        <div className="text-indigo-300">Film#{film.id} · {film.title}</div>
                        <div className="text-slate-300">director: {'{'}</div>
                        <div className={`pl-3 ${staleCopySimulated && film.id === 2 ? 'text-amber-300 font-semibold' : 'text-sky-300'}`}>
                          "name": "{film.name}"
                        </div>
                        <div className="text-slate-300">{'}'}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="card-interactive rounded-xl border border-indigo-700 bg-indigo-950 p-4 font-mono text-xs text-white shadow-sm">
                      <div className="text-indigo-300 font-semibold">Shared Object · OID#dir_84</div>
                      <div className="mt-1">Director {'{'} "name": "{directorName}", "country": "Canada" {'}'}</div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        { id: 1, title: 'Arrival (2016)' },
                        { id: 2, title: 'Blade Runner 2049 (2017)' },
                      ].map((film) => (
                        <div key={film.id} className="card-interactive rounded-xl border border-slate-700 bg-slate-900 p-4 font-mono text-xs text-slate-100">
                          <div className="text-indigo-300">Film#{film.id} · {film.title}</div>
                          <div className="mt-1 text-sky-300">director_ref: -&gt; OID#dir_84</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Controls & Metrics */}
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                <div className="space-y-2">
                  <label htmlFor="dir-rename" className="text-xs font-semibold text-slate-700">
                    Test Shared Mutation: Edit Director Name
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="dir-rename"
                      type="text"
                      value={directorName}
                      onChange={(e) => {
                        setDirectorName(e.target.value);
                        setRenamedCount((c) => c + 1);
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-700/15"
                    />
                  </div>
                  {lab2Mode === 'embedded' && (
                    <label className="flex items-center gap-2 text-xs text-slate-700 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={staleCopySimulated}
                        onChange={(e) => setStaleCopySimulated(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-800"
                      />
                      <span>Simulate partial update failure on Film #2</span>
                    </label>
                  )}
                </div>

                <div className="divide-y divide-slate-200 border-t border-slate-200 pt-2 text-xs">
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Film detail read hops</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {lab2Mode === 'embedded' ? '1 read (local)' : '2 reads (dereference OID)'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Director rename writes</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {lab2Mode === 'embedded' ? 'N film docs (write amplification)' : '1 object write (OID#dir_84)'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Update anomaly risk</span>
                    <span className={`font-semibold ${lab2Mode === 'embedded' ? 'text-amber-700' : 'text-blue-700'}`}>
                      {lab2Mode === 'embedded' ? 'Possible if update fails mid-batch' : 'Eliminated (Single source of truth)'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => completeLab('lab2Completed')}
                  className={`btn-lift w-full rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                    state.lab2Completed
                      ? 'bg-blue-50 text-blue-900 border border-blue-200'
                      : 'bg-indigo-900 text-white hover:bg-indigo-800'
                  }`}
                >
                  {state.lab2Completed
                    ? 'Lab 2 Verified'
                    : renamedCount > 0
                    ? 'Verify Lab 2 Trade-off'
                    : 'Complete Lab 2'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* LAB 3: TYPE CONSTRUCTORS & ODMG ODL/OQL BUILDER */}
      {activeLab === 'lab3' && (
        <motion.div
          key="lab3"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Lab 3: Type Constructors & Historical ODMG ODL/OQL Workbench
              </h2>
              <p className="text-xs text-slate-600">
                Inspect how ODL type constructors (`struct`, `list`, `set`, `Ref`) map to OQL path queries and SQL/JSONB.
              </p>
            </div>
            <button
              type="button"
              onClick={() => completeLab('lab3Completed')}
              className={`btn-lift rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                state.lab3Completed
                  ? 'bg-blue-50 text-blue-900 border border-blue-200'
                  : 'bg-indigo-900 text-white hover:bg-indigo-800'
              }`}
            >
              {state.lab3Completed ? 'Lab 3 Verified' : 'Mark Lab 3 Complete'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-3">
              <p className="text-xs font-semibold text-slate-700">1. ODMG ODL Class Definition</p>
              <pre className="rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
{`struct DirectorInfo {
  string name;
  string country;
};

class Film (extent Films key id) {
  attribute long id;               // Stable OID/Key
  attribute string title;          // Atomic
  attribute DirectorInfo director; // Struct constructor
  attribute list<string> cast;     // Ordered list constructor
  boolean hasActor(in string actorName); // Encapsulation
};`}
              </pre>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-700">2. Interactive OQL → JSONB Actor Filter</p>
                <select
                  value={oqlActor}
                  onChange={(e) => setOqlActor(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-indigo-700 cursor-pointer"
                >
                  <option value="Amy Adams">Amy Adams</option>
                  <option value="Jeremy Renner">Jeremy Renner</option>
                  <option value="Ryan Gosling">Ryan Gosling</option>
                </select>
              </div>
              <pre className="rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-sky-200">
{`-- OQL Path Expression:
SELECT f.title, f.director.name FROM Films f
WHERE "${oqlActor}" IN f.cast;

-- Equivalent PostgreSQL JSONB:
SELECT doc->>'title', doc#>>'{director,name}' FROM film
WHERE doc->'cast' @> '["${oqlActor}"]';`}
              </pre>

              <div className="rounded-lg border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-mono">oid</th>
                      <th className="px-3 py-2 font-mono">title</th>
                      <th className="px-3 py-2 font-mono">director</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {oqlMatches.map((m) => (
                      <tr key={m.id} className="transition-colors hover:bg-indigo-50/40">
                        <td className="px-3 py-2 font-mono text-indigo-800 tabular-nums">OID#film:{m.id}</td>
                        <td className="px-3 py-2 font-medium text-slate-900">{m.title}</td>
                        <td className="px-3 py-2 text-slate-700">{m.director}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* LAB 4: WORKLOAD & GIN INDEX TRADE-OFF ANALYZER */}
      {activeLab === 'lab4' && (
        <motion.div
          key="lab4"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Lab 4: Workload & GIN Index Trade-off Analyzer
              </h2>
              <p className="text-xs text-slate-600">
                Tune catalog scale and query mix to inspect `EXPLAIN` latency, index storage, and write cost.
              </p>
            </div>
            <button
              type="button"
              onClick={() => completeLab('lab4Completed')}
              className={`btn-lift rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                state.lab4Completed
                  ? 'bg-blue-50 text-blue-900 border border-blue-200'
                  : 'bg-indigo-900 text-white hover:bg-indigo-800'
              }`}
            >
              {state.lab4Completed ? 'Lab 4 Verified' : 'Mark Lab 4 Complete'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <label htmlFor="cat-size">Catalog Size (Films)</label>
                  <span className="font-mono tabular-nums">{catalogSize.toLocaleString()}</span>
                </div>
                <input
                  id="cat-size"
                  type="range"
                  min={1000}
                  max={250000}
                  step={1000}
                  value={catalogSize}
                  onChange={(e) => setCatalogSize(Number(e.target.value))}
                  className="w-full accent-indigo-800 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <label htmlFor="actor-pct">Actor Search Read Share</label>
                  <span className="font-mono tabular-nums">{actorSearchPct}% reads</span>
                </div>
                <input
                  id="actor-pct"
                  type="range"
                  min={10}
                  max={95}
                  step={5}
                  value={actorSearchPct}
                  onChange={(e) => setActorSearchPct(Number(e.target.value))}
                  className="w-full accent-indigo-800 cursor-pointer"
                />
              </div>

              <label className="card-interactive flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 cursor-pointer">
                <span>Enable GIN Index (`jsonb_path_ops`)</span>
                <input
                  type="checkbox"
                  checked={hasGinIndex}
                  onChange={(e) => setHasGinIndex(e.target.checked)}
                  className="h-4 w-4 accent-indigo-800"
                />
              </label>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="card-interactive rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-xs text-slate-500">Actor Search Latency</p>
                  <p className={`mt-1 text-xl font-bold font-mono tabular-nums ${hasGinIndex ? 'text-blue-700' : 'text-amber-700'}`}>
                    {readLatencyMs} ms
                  </p>
                </div>
                <div className="card-interactive rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-xs text-slate-500">INSERT / UPDATE Cost</p>
                  <p className="mt-1 text-xl font-bold font-mono text-slate-900 tabular-nums">
                    {writePenaltyMs} ms
                  </p>
                </div>
                <div className="card-interactive rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-xs text-slate-500">GIN Index Storage</p>
                  <p className="mt-1 text-xl font-bold font-mono text-slate-900 tabular-nums">
                    {indexSizeMb} MB
                  </p>
                </div>
              </div>

              <pre className="rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-sky-200">
                {hasGinIndex
                  ? `EXPLAIN ANALYZE SELECT doc->>'title' FROM film WHERE doc->'cast' @> '["Amy Adams"]';\n\nBitmap Heap Scan on film  (actual time=${(ginScanMs * 0.6).toFixed(2)}..${ginScanMs} ms rows=18)\n  -> Bitmap Index Scan on idx_film_cast  (cost=0.00..12.40)`
                  : `EXPLAIN ANALYZE SELECT doc->>'title' FROM film WHERE doc->'cast' @> '["Amy Adams"]';\n\nSeq Scan on film  (actual time=0.08..${seqScanMs} ms rows=18)\n  Filter: (doc -> 'cast' @> '["Amy Adams"]')\n  Rows Removed by Filter: ${(catalogSize - 18).toLocaleString()}`}
              </pre>
            </div>
          </div>
        </motion.div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate('assess', 'quiz')}
          className="btn-lift group inline-flex items-center gap-2 rounded-lg bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 cursor-pointer"
        >
          <span>Proceed to Stage 4: Quiz, Assignment & Peer Review</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
