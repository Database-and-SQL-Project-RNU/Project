import {
  Check,
  Copy,
  Database,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  createArrivalStarterDatabase,
  createEmptyDatabase,
  createExtendedMediaCatalogDatabase,
  createFullMediaCatalogDatabase,
  executeSqlScript,
  type DatabaseState,
} from '../lib/sqlJsonbEngine';
import type { SqlExecutionResult } from '../types/course';

export type DatasetPreset = 'empty' | 'arrival' | 'full' | 'extended';

interface SqlWorkbenchProps {
  initialMode?: DatasetPreset;
  initialSql?: string;
  externalSqlRequest?: { sql: string; nonce: number; autoRun?: boolean } | null;
  onMilestonesTriggered?: (ids: string[]) => void;
  showDatasetLoader?: boolean;
  title?: string;
}

const DATASET_OPTIONS: {
  id: DatasetPreset;
  label: string;
  meta: string;
}[] = [
  { id: 'empty', label: 'Empty Schema', meta: '0 tables · start fresh' },
  { id: 'arrival', label: 'Arrival Minimal', meta: '1 film · no GIN index' },
  { id: 'full', label: 'Media Catalog', meta: '5 films · GIN indexed' },
  { id: 'extended', label: 'Cinema Archive', meta: '8 films · multi-director' },
];

const QUICK_SNIPPETS: { category: string; label: string; sql: string }[] = [
  {
    category: 'Schema',
    label: '1. Create film table',
    sql: `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);`,
  },
  {
    category: 'Insert',
    label: '2. Insert Arrival',
    sql: `INSERT INTO film VALUES (
  1,
  '{"title":"Arrival","director":{"name":"Denis Villeneuve"},"cast":["Amy Adams","Jeremy Renner"]}'
);`,
  },
  {
    category: 'Insert',
    label: '3. Insert 4 more films',
    sql: `INSERT INTO film VALUES
  (2, '{"title":"Blade Runner 2049","director":{"name":"Denis Villeneuve"},"cast":["Ryan Gosling","Harrison Ford"]}'),
  (3, '{"title":"Her","director":{"name":"Spike Jonze"},"cast":["Joaquin Phoenix","Amy Adams"]}'),
  (4, '{"title":"Dune","director":{"name":"Denis Villeneuve"},"cast":["Timothee Chalamet","Rebecca Ferguson"]}'),
  (5, '{"title":"American Hustle","director":{"name":"David O. Russell"},"cast":["Christian Bale","Amy Adams","Jeremy Renner"]}');`,
  },
  {
    category: 'Path Query',
    label: '4. Title & Director (->>, #>>)',
    sql: `SELECT id,
       doc->>'title' AS title,
       doc#>>'{director,name}' AS director
FROM film;`,
  },
  {
    category: 'Actor Search',
    label: '5. Actor containment (@>)',
    sql: `SELECT doc->>'title' AS title,
       doc#>>'{director,name}' AS director
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';`,
  },
  {
    category: 'Index',
    label: '6. Add GIN index',
    sql: `CREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops);`,
  },
  {
    category: 'Plan',
    label: '7. EXPLAIN actor search',
    sql: `EXPLAIN SELECT doc->>'title' AS title
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';`,
  },
  {
    category: 'OQL',
    label: '8. ODMG OQL path query',
    sql: `SELECT f.title, f.director.name
FROM Films f
WHERE "Amy Adams" IN f.cast;`,
  },
];

function createDbForPreset(mode: DatasetPreset): DatabaseState {
  if (mode === 'arrival') return createArrivalStarterDatabase();
  if (mode === 'full') return createFullMediaCatalogDatabase();
  if (mode === 'extended') return createExtendedMediaCatalogDatabase();
  return createEmptyDatabase();
}

export function SqlWorkbench({
  initialMode = 'empty',
  initialSql = `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);
INSERT INTO film VALUES (1,'{"title":"Arrival","director":{"name":"Denis Villeneuve"},"cast":["Amy Adams","Jeremy Renner"]}');
SELECT doc->>'title' AS title, doc#>>'{director,name}' AS director FROM film;`,
  externalSqlRequest,
  onMilestonesTriggered,
  showDatasetLoader = true,
  title = 'PostgreSQL JSONB & OQL Browser Workbench',
}: SqlWorkbenchProps) {
  const [activePreset, setActivePreset] = useState<DatasetPreset>(initialMode);
  const [db, setDb] = useState<DatabaseState>(() => createDbForPreset(initialMode));
  const [sql, setSql] = useState(initialSql);
  const [results, setResults] = useState<SqlExecutionResult[]>([]);
  const [resultView, setResultView] = useState<'table' | 'json'>('table');
  const [inspectorView, setInspectorView] = useState<'cards' | 'raw'>('cards');
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const runSqlString = (statementToRun: string) => {
    const { nextDb, results: execResults } = executeSqlScript(db, statementToRun);
    setDb(nextDb);
    setResults(execResults);
    setHistory((prev) => [statementToRun.trim(), ...prev.filter((h) => h !== statementToRun.trim())].slice(0, 6));

    if (onMilestonesTriggered) {
      const allTriggered = execResults.flatMap((r) => r.triggeredMilestones || []);
      if (allTriggered.length > 0) {
        onMilestonesTriggered(allTriggered);
      }
    }
  };

  useEffect(() => {
    if (!externalSqlRequest) return;
    setSql(externalSqlRequest.sql);
    if (externalSqlRequest.autoRun) {
      runSqlString(externalSqlRequest.sql);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSqlRequest?.nonce]);

  const handleReset = (mode: DatasetPreset) => {
    setActivePreset(mode);
    setDb(createDbForPreset(mode));
    setResults([]);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard permissions in restricted frames
    }
  };

  const handleQuickActorFilter = (actorName: string) => {
    const query = `SELECT id,
       doc->>'title' AS title,
       doc#>>'{director,name}' AS director,
       doc->'cast' AS cast
FROM film
WHERE doc->'cast' @> '["${actorName}"]';`;
    setSql(query);
    runSqlString(query);
  };

  const tables = Object.values(db);
  const filmTable = db.film;

  return (
    <div className="space-y-4">
      {/* Dataset Preset Strip (Playground Mode) */}
      {showDatasetLoader && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DATASET_OPTIONS.map((opt) => {
            const isSelected = activePreset === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleReset(opt.id)}
                className={`card-interactive rounded-xl border p-3.5 text-left cursor-pointer ${
                  isSelected
                    ? 'border-indigo-800 bg-indigo-950 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-indigo-700/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{opt.label}</span>
                  <Database className={`h-3.5 w-3.5 ${isSelected ? 'text-indigo-300' : 'text-slate-400'}`} />
                </div>
                <p className={`mt-1 text-[11px] ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>
                  {opt.meta}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Studio Shell */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        {/* Top Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900">
            <Terminal className="h-4 w-4 text-indigo-800" />
            <span>{title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySql}
              className="btn-lift inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-blue-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy SQL'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSql('')}
              className="btn-lift inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-slate-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={() => handleReset(activePreset)}
              className="btn-lift inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-slate-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset DB</span>
            </button>
          </div>
        </div>

        {/* Split Workspace: Editor + Results on Left (8 cols), Object Inspector on Right (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Pane */}
          <div className="lg:col-span-8 border-b lg:border-b-0 lg:border-r border-slate-200 p-5 space-y-5">
            {/* Cookbook Snippets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Guided Command Cookbook
                </span>
                <span className="text-[11px] text-slate-500">
                  Click any step to load into editor
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SNIPPETS.map((snip) => (
                  <button
                    key={snip.label}
                    type="button"
                    onClick={() => setSql(snip.sql)}
                    className="btn-lift rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-700 hover:bg-indigo-50/70 hover:text-indigo-950 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {snip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dark Terminal Editor */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-inner">
              <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2 text-[11px] font-mono text-slate-300">
                <span>sql-jsonb-console · PostgreSQL JSONB + ODMG OQL</span>
                <span>Ctrl / Cmd + Enter to run</span>
              </div>
              <textarea
                id="sql-editor"
                value={sql}
                onChange={(e) => setSql(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    runSqlString(sql);
                  }
                }}
                rows={7}
                spellCheck={false}
                className="w-full resize-y bg-slate-950 p-4 font-mono text-xs leading-relaxed text-indigo-50 focus:outline-none"
                placeholder="CREATE TABLE film(id int PRIMARY KEY, doc jsonb);"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-slate-900/70 px-4 py-2.5">
                <span className="text-[11px] text-slate-400">
                  Separate multiple statements with semicolons (;)
                </span>
                <button
                  type="button"
                  onClick={() => runSqlString(sql)}
                  className="btn-lift inline-flex items-center gap-2 rounded-lg bg-[#f5b840] px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Run Query</span>
                </button>
              </div>
            </div>

            {/* Recent Commands History */}
            {history.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[11px] font-semibold text-slate-500">Recent:</span>
                {history.slice(0, 3).map((cmd, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSql(cmd)}
                    className="max-w-[220px] truncate rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-600 hover:border-indigo-700 hover:text-indigo-900 cursor-pointer"
                    title={cmd}
                  >
                    {cmd.replace(/\s+/g, ' ')}
                  </button>
                ))}
              </div>
            )}

            {/* Results Area */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700">
                  Query Output ({results.length} statement{results.length === 1 ? '' : 's'})
                </h3>
                {results.some((r) => r.rows && r.rows.length > 0) && (
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setResultView('table')}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                        resultView === 'table'
                          ? 'bg-white text-indigo-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Table
                    </button>
                    <button
                      type="button"
                      onClick={() => setResultView('json')}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                        resultView === 'json'
                          ? 'bg-white text-indigo-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      JSON Objects
                    </button>
                  </div>
                )}
              </div>

              {results.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                  Run a SQL, JSONB, or OQL statement above—or click any actor name in the Object Explorer on the right to filter automatically.
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((res, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16 }}
                      className={`rounded-xl border p-4 space-y-3 ${
                        res.ok
                          ? 'border-slate-200 bg-slate-50/70'
                          : 'border-red-200 bg-red-50/80'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className={res.ok ? 'font-semibold text-blue-800' : 'font-semibold text-red-800'}>
                          {res.ok ? 'OK' : 'ERROR'} · {res.statementType} · {res.message}
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {res.executionMs} ms
                        </span>
                      </div>

                      {res.explainLines && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                            <span>
                              Execution Strategy:{' '}
                              <span className={res.usedIndex ? 'text-blue-700' : 'text-amber-700'}>
                                {res.usedIndex ? `Bitmap Index Scan (${res.usedIndex})` : 'Sequential Scan (Full Table)'}
                              </span>
                            </span>
                            <span className="font-mono tabular-nums">
                              {res.usedIndex ? 'O(log N) posting list' : 'O(N) row-by-row scan'}
                            </span>
                          </div>
                          <pre className="console-scroll overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-sky-200">
                            {res.explainLines.join('\n')}
                          </pre>
                        </div>
                      )}

                      {res.columns && res.rows && (
                        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                          {res.rows.length === 0 ? (
                            <p className="p-3 text-xs text-slate-500">0 rows matched.</p>
                          ) : resultView === 'table' ? (
                            <table className="w-full text-left text-xs">
                              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                                <tr>
                                  {res.columns.map((col) => (
                                    <th key={col} className="px-3 py-2 font-mono font-semibold">
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {res.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className="transition-colors hover:bg-indigo-50/45">
                                    {res.columns!.map((col) => (
                                      <td
                                        key={col}
                                        className="px-3 py-2 font-mono text-slate-800 tabular-nums break-all"
                                      >
                                        {row[col] === null ? 'NULL' : String(row[col])}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <pre className="console-scroll max-h-64 overflow-y-auto bg-slate-950 p-3.5 font-mono text-xs text-indigo-100">
                              {JSON.stringify(res.rows, null, 2)}
                            </pre>
                          )}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: Interactive Object & Schema Explorer */}
          <div className="lg:col-span-4 bg-slate-50/70 p-5 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Object & Schema Inspector
              </h3>
              {filmTable && filmTable.rows.length > 0 && (
                <div className="flex items-center gap-1 rounded-md bg-slate-200/70 p-0.5">
                  <button
                    type="button"
                    onClick={() => setInspectorView('cards')}
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      inspectorView === 'cards' ? 'bg-white text-indigo-950 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Objects
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorView('raw')}
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      inspectorView === 'raw' ? 'bg-white text-indigo-950 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    JSONB
                  </button>
                </div>
              )}
            </div>

            {tables.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-xs text-slate-600 space-y-2">
                <p className="font-semibold text-slate-900">Empty schema (0 tables)</p>
                <p>
                  Run step 1 (<code className="font-mono text-indigo-800">CREATE TABLE film...</code>) or pick a preset above to populate the media catalog.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {tables.map((tbl) => (
                  <div key={tbl.name} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        table: {tbl.name}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {tbl.rows.length} object(s)
                      </span>
                    </div>

                    <div className="space-y-1 border-t border-slate-100 pt-2">
                      {tbl.columns.map((col) => (
                        <div key={col.name} className="flex items-center justify-between font-mono text-xs">
                          <span className="text-slate-800">
                            {col.name}
                            {col.primaryKey ? ' · PK' : ''}
                          </span>
                          <span className="text-slate-500">{col.type}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1 border-t border-slate-100 pt-2">
                      <p className="text-xs font-semibold text-slate-700">Active Indexes</p>
                      {tbl.indexes.map((idx) => (
                        <div key={idx.name} className="flex items-center justify-between font-mono text-xs">
                          <span className={idx.type === 'GIN' ? 'text-blue-700 font-semibold' : 'text-slate-700'}>
                            {idx.name}
                          </span>
                          <span className="text-slate-500">{idx.type}</span>
                        </div>
                      ))}
                    </div>

                    {tbl.rows.length > 0 && (
                      <div className="space-y-2 border-t border-slate-100 pt-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-slate-700">
                            Film Objects
                          </p>
                          {inspectorView === 'cards' && (
                            <span className="text-[11px] text-slate-400">Click actor to search</span>
                          )}
                        </div>

                        <div className="console-scroll max-h-80 overflow-y-auto space-y-2.5 pr-0.5">
                          {tbl.rows.map((r) => {
                            const directorName =
                              typeof r.doc.director === 'object' && r.doc.director !== null
                                ? String((r.doc.director as Record<string, unknown>).name || '')
                                : '';
                            const castList = Array.isArray(r.doc.cast) ? r.doc.cast.map(String) : [];

                            if (inspectorView === 'raw') {
                              return (
                                <div key={r.id} className="rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
                                  <div className="text-indigo-300">id: {r.id}</div>
                                  <pre className="mt-1 whitespace-pre-wrap break-words text-slate-200">
                                    {JSON.stringify(r.doc, null, 2)}
                                  </pre>
                                </div>
                              );
                            }

                            return (
                              <div
                                key={r.id}
                                className="card-interactive rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2 hover:border-indigo-700/50 hover:bg-white"
                              >
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="text-xs font-bold text-slate-900">
                                    {String(r.doc.title || 'Untitled')}
                                  </span>
                                  <span className="font-mono text-[11px] font-semibold text-indigo-800 tabular-nums shrink-0">
                                    id:{r.id}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600">
                                  Director: <strong className="font-medium text-slate-800">{directorName || '—'}</strong>
                                  {r.doc.year ? ` · ${String(r.doc.year)}` : ''}
                                </p>
                                {castList.length > 0 && (
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {castList.map((actor) => (
                                      <button
                                        key={actor}
                                        type="button"
                                        onClick={() => handleQuickActorFilter(actor)}
                                        className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:border-indigo-700 hover:bg-indigo-50 hover:text-indigo-950 transition-colors cursor-pointer"
                                        title={`Search films starring ${actor}`}
                                      >
                                        {actor}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
