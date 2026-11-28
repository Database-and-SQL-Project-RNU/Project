import { ArrowRight, PlayCircle } from 'lucide-react';
import { useState } from 'react';
import { SqlWorkbench } from './SqlWorkbench';

const GUIDED_CHALLENGES: {
  id: string;
  step: string;
  title: string;
  prompt: string;
  sql: string;
}[] = [
  {
    id: 'c1',
    step: 'Challenge 01',
    title: 'Extract Nested Director & Filter by Actor',
    prompt: 'Run a single JSONB query using ->>, #>>, and @> containment to find every film starring Amy Adams.',
    sql: `SELECT id,
       doc->>'title' AS title,
       doc#>>'{director,name}' AS director
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';`,
  },
  {
    id: 'c2',
    step: 'Challenge 02',
    title: 'Compare EXPLAIN With & Without GIN',
    prompt: 'Inspect the query planner output on the 5-film catalog with GIN enabled, then test on Arrival Minimal without GIN.',
    sql: `EXPLAIN SELECT doc->>'title' AS title
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';`,
  },
  {
    id: 'c3',
    step: 'Challenge 03',
    title: 'Run Historical ODMG OQL Path Navigation',
    prompt: 'Execute classic OQL dot-path syntax over the Films extent and compare its output with PostgreSQL JSONB.',
    sql: `SELECT f.title, f.director.name
FROM Films f
WHERE "Amy Adams" IN f.cast;`,
  },
];

export function PlaygroundPage() {
  const [sqlRequest, setSqlRequest] = useState<{
    sql: string;
    nonce: number;
    autoRun?: boolean;
  } | null>(null);

  const triggerChallenge = (sql: string) => {
    setSqlRequest({ sql, nonce: Date.now(), autoRun: true });
  };

  return (
    <div className="space-y-10 pb-14">
      {/* Studio Header Band */}
      <section className="blueprint-grid border-b border-slate-200 bg-white/80">
        <div className="mx-auto max-w-6xl px-6 py-10 space-y-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-semibold text-indigo-800">
              Open Sandbox · Zero Install · PostgreSQL JSONB + ODMG OQL
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Media Catalog SQL & Object Playground
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Switch sample catalogs, test nested path extraction (<code className="font-mono text-indigo-900">-&gt;&gt;</code>,{' '}
              <code className="font-mono text-indigo-900">#&gt;&gt;</code>), filter cast arrays (<code className="font-mono text-indigo-900">@&gt;</code>,{' '}
              <code className="font-mono text-indigo-900">?</code>), add <code className="font-mono text-indigo-900">USING GIN</code> indexes, and inspect{' '}
              <code className="font-mono text-indigo-900">EXPLAIN</code> plans—or click any actor inside the Object Inspector to query immediately.
            </p>
          </div>

          {/* 3 Guided Interactive Challenges */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {GUIDED_CHALLENGES.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => triggerChallenge(ch.sql)}
                className="card-interactive group rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-indigo-700 cursor-pointer flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-indigo-800">{ch.step}</span>
                    <PlayCircle className="h-4 w-4 text-indigo-700 transition-transform duration-200 group-hover:scale-110" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 group-hover:text-indigo-950">
                    {ch.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600">{ch.prompt}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-800">
                  <span>Load & Run</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 space-y-8">
        <SqlWorkbench
          initialMode="full"
          showDatasetLoader={true}
          externalSqlRequest={sqlRequest}
          initialSql={`-- Try running EXPLAIN before & after GIN, or search by actor:
SELECT id,
       doc->>'title' AS title,
       doc#>>'{director,name}' AS director
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';

EXPLAIN SELECT doc->>'title' AS title
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';`}
          title="Media Catalog Query Studio"
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5 space-y-2">
            <h2 className="text-sm font-bold text-slate-900">PostgreSQL JSONB Operators</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Use <code className="font-mono">-&gt;</code> for JSONB object/array traversal,{' '}
              <code className="font-mono">-&gt;&gt;</code> for top-level text,{' '}
              <code className="font-mono">#&gt;&gt;'{`{director,name}`}'</code> for nested text paths, and{' '}
              <code className="font-mono">@&gt;</code> for GIN-accelerated containment.
            </p>
          </div>
          <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5 space-y-2">
            <h2 className="text-sm font-bold text-slate-900">Historical ODMG OQL Support</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Test classic OQL syntax directly in the editor:{' '}
              <code className="font-mono">SELECT f.title, f.director.name FROM Films f WHERE "Amy Adams" IN f.cast;</code>
            </p>
          </div>
          <div className="card-interactive rounded-xl border border-slate-200 bg-white p-5 space-y-2">
            <h2 className="text-sm font-bold text-slate-900">DB Fiddle & Sqlime Ready (06/08)</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Use <strong>Copy SQL</strong> in the toolbar to paste your working schema, inserts, and GIN queries straight into <strong>DB Fiddle (PostgreSQL)</strong> or <strong>Sqlime (SQLite JSON1)</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
