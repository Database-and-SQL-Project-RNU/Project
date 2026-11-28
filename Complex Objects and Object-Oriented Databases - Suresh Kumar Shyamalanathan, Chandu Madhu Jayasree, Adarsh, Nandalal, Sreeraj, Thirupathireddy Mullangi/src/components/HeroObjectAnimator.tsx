import { Pause, Play, RotateCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

type HeroTab = 'live' | 'jsonb' | 'odl';

const STEPS = [
  {
    step: 1,
    label: 'Stable Identity (OID / PK)',
    caption: 'Each film receives an immutable integer ID independent of its title or attributes.',
    activeIds: [1, 2, 3],
    highlightMode: 'oid' as const,
  },
  {
    step: 2,
    label: 'Type Constructors (Struct + List)',
    caption: 'Nested director struct and ordered cast list live inside one film object.',
    activeIds: [1, 3],
    highlightMode: 'struct' as const,
  },
  {
    step: 3,
    label: 'GIN Index Probe (@> "Amy Adams")',
    caption: 'Inverted posting list resolves "Amy Adams" directly to Film #1 and Film #3.',
    activeIds: [1, 3],
    highlightMode: 'gin' as const,
  },
  {
    step: 4,
    label: 'Projected Result (->>, #>>)',
    caption: 'Path operators extract title and director text in a single read.',
    activeIds: [1, 3],
    highlightMode: 'result' as const,
  },
];

const FILMS = [
  {
    id: 1,
    title: 'Arrival',
    director: 'Denis Villeneuve',
    cast: ['Amy Adams', 'Jeremy Renner'],
  },
  {
    id: 2,
    title: 'Blade Runner 2049',
    director: 'Denis Villeneuve',
    cast: ['Ryan Gosling', 'Harrison Ford'],
  },
  {
    id: 3,
    title: 'Her',
    director: 'Spike Jonze',
    cast: ['Joaquin Phoenix', 'Amy Adams'],
  },
];

export function HeroObjectAnimator() {
  const [tab, setTab] = useState<HeroTab>('live');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || tab !== 'live') return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % STEPS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [playing, tab]);

  const current = STEPS[stepIdx];

  return (
    <div className="rounded-2xl border border-indigo-900/40 bg-[#161b33] p-5 sm:p-6 text-slate-100 shadow-lg flex flex-col justify-between space-y-4">
      {/* Top Bar inside Hero Simulator */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-indigo-300">
            Running Case · Media Catalog
          </p>
          <h2 className="text-sm font-bold text-white">
            Complex Object → GIN Index → Result
          </h2>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0d1226] border border-white/10 p-1">
          {(
            [
              { id: 'live', label: 'Live Flow' },
              { id: 'jsonb', label: 'JSONB' },
              { id: 'odl', label: 'ODMG ODL' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#f5b840] text-slate-950'
                  : 'text-slate-200 hover:text-white hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Animated Flow View */}
      {tab === 'live' ? (
        <div className="space-y-4">
          {/* Step Indicator Strip */}
          <div className="grid grid-cols-4 gap-1.5">
            {STEPS.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  setStepIdx(idx);
                  setPlaying(false);
                }}
                className={`rounded-md px-2 py-1.5 text-left text-[11px] font-mono transition-colors cursor-pointer ${
                  idx === stepIdx
                    ? 'bg-indigo-900 text-[#f5b840] font-semibold border border-[#f5b840]/60'
                    : 'bg-[#0d1226]/80 text-slate-300 border border-white/5 hover:border-white/20'
                }`}
              >
                0{s.step}
              </button>
            ))}
          </div>

          {/* Film Object Nodes */}
          <div className="space-y-2">
            {FILMS.map((film) => {
              const isHighlighted =
                current.highlightMode === 'oid' || current.activeIds.includes(film.id);
              const hasAmy = film.cast.includes('Amy Adams');
              return (
                <motion.div
                  key={film.id}
                  animate={{
                    opacity: isHighlighted ? 1 : 0.42,
                    scale: isHighlighted ? 1 : 0.985,
                  }}
                  transition={{ duration: 0.22 }}
                  className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs transition-colors ${
                    current.highlightMode === 'gin' && hasAmy
                      ? 'border-[#f5b840] bg-indigo-950/90'
                      : isHighlighted
                      ? 'border-indigo-400/40 bg-[#0d1226]'
                      : 'border-white/10 bg-[#0d1226]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-[#f5b840] font-semibold tabular-nums">
                        id:{film.id}
                      </span>
                      <span className="text-white font-semibold truncate">{film.title}</span>
                    </div>
                    <span className="text-[11px] text-sky-300 truncate">
                      dir: {film.director}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
                    <span className="text-slate-400">cast:</span>
                    {film.cast.map((actor) => {
                      const isTargetActor =
                        (current.highlightMode === 'gin' || current.highlightMode === 'result') &&
                        actor === 'Amy Adams';
                      return (
                        <span
                          key={actor}
                          className={
                            isTargetActor
                              ? 'text-[#f5b840] font-semibold underline decoration-[#f5b840]/60 underline-offset-2'
                              : 'text-slate-200'
                          }
                        >
                          {actor}
                        </span>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Active Stage Summary Box */}
          <motion.div
            key={current.step}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-xl border border-white/10 bg-[#0d1226] p-3.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#f5b840]">
                Step 0{current.step} · {current.label}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-slate-200 hover:bg-white/15 cursor-pointer"
                  aria-label={playing ? 'Pause animation' : 'Play animation'}
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStepIdx((s) => (s + 1) % STEPS.length)}
                  className="inline-flex items-center rounded border border-white/15 bg-white/5 p-1 text-slate-200 hover:bg-white/15 cursor-pointer"
                  aria-label="Next animation step"
                >
                  <RotateCw className="h-3 w-3" />
                </button>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">{current.caption}</p>
          </motion.div>
        </div>
      ) : (
        <motion.pre
          key={tab}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="console-scroll overflow-x-auto rounded-xl border border-white/10 bg-[#0d1226] p-4 font-mono text-xs leading-relaxed text-indigo-100"
        >
          {tab === 'jsonb'
            ? `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);

INSERT INTO film VALUES (
  1,
  '{"title":"Arrival",
    "director":{"name":"Denis Villeneuve"},
    "cast":["Amy Adams","Jeremy Renner"]}'
);

CREATE INDEX idx_film_cast
  ON film USING GIN (doc jsonb_path_ops);

SELECT doc->>'title' AS title,
       doc#>>'{director,name}' AS director
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';`
            : `struct Director {
  string name;
  string country;
};

class Film (extent Films key id) {
  attribute long id;
  attribute string title;
  attribute Director director;
  attribute list<string> cast;
  boolean hasActor(in string name);
};

-- OQL Query:
SELECT f.title, f.director.name
FROM Films f
WHERE "Amy Adams" IN f.cast;`}
        </motion.pre>
      )}
    </div>
  );
}
