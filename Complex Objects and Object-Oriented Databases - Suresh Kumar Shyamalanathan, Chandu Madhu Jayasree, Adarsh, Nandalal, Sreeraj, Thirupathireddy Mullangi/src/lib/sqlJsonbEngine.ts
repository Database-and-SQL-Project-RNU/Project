import type { SqlExecutionResult, TableRow, TableSchema } from '../types/course';

export type DatabaseState = Record<string, TableSchema>;

export const STARTER_FILMS_BATCH: TableRow[] = [
  {
    id: 1,
    doc: {
      title: 'Arrival',
      year: 2016,
      genre: 'Sci-Fi',
      director: { id: 'dir_dv', name: 'Denis Villeneuve', country: 'Canada' },
      cast: ['Amy Adams', 'Jeremy Renner', 'Forest Whitaker'],
    },
  },
  {
    id: 2,
    doc: {
      title: 'Blade Runner 2049',
      year: 2017,
      genre: 'Sci-Fi',
      director: { id: 'dir_dv', name: 'Denis Villeneuve', country: 'Canada' },
      cast: ['Ryan Gosling', 'Harrison Ford', 'Ana de Armas'],
    },
  },
  {
    id: 3,
    doc: {
      title: 'Her',
      year: 2013,
      genre: 'Drama',
      director: { id: 'dir_sj', name: 'Spike Jonze', country: 'USA' },
      cast: ['Joaquin Phoenix', 'Amy Adams', 'Scarlett Johansson'],
    },
  },
  {
    id: 4,
    doc: {
      title: 'Dune',
      year: 2021,
      genre: 'Sci-Fi',
      director: { id: 'dir_dv', name: 'Denis Villeneuve', country: 'Canada' },
      cast: ['Timothee Chalamet', 'Rebecca Ferguson', 'Oscar Isaac'],
    },
  },
  {
    id: 5,
    doc: {
      title: 'American Hustle',
      year: 2013,
      genre: 'Crime',
      director: { id: 'dir_dr', name: 'David O. Russell', country: 'USA' },
      cast: ['Christian Bale', 'Amy Adams', 'Jeremy Renner'],
    },
  },
];

export const EXTENDED_FILMS_BATCH: TableRow[] = [
  ...STARTER_FILMS_BATCH,
  {
    id: 6,
    doc: {
      title: 'Sicario',
      year: 2015,
      genre: 'Thriller',
      director: { id: 'dir_dv', name: 'Denis Villeneuve', country: 'Canada' },
      cast: ['Emily Blunt', 'Benicio Del Toro', 'Josh Brolin'],
    },
  },
  {
    id: 7,
    doc: {
      title: 'Ex Machina',
      year: 2014,
      genre: 'Sci-Fi',
      director: { id: 'dir_ag', name: 'Alex Garland', country: 'UK' },
      cast: ['Alicia Vikander', 'Domhnall Gleeson', 'Oscar Isaac'],
    },
  },
  {
    id: 8,
    doc: {
      title: 'Nocturnal Animals',
      year: 2016,
      genre: 'Thriller',
      director: { id: 'dir_tf', name: 'Tom Ford', country: 'USA' },
      cast: ['Amy Adams', 'Jake Gyllenhaal', 'Michael Shannon'],
    },
  },
];

export function createEmptyDatabase(): DatabaseState {
  return {};
}

export function createArrivalStarterDatabase(): DatabaseState {
  return {
    film: {
      name: 'film',
      columns: [
        { name: 'id', type: 'int', primaryKey: true },
        { name: 'doc', type: 'jsonb' },
      ],
      rows: [STARTER_FILMS_BATCH[0]],
      indexes: [{ name: 'film_pkey', column: 'id', type: 'BTREE' }],
    },
  };
}

export function createFullMediaCatalogDatabase(): DatabaseState {
  return {
    film: {
      name: 'film',
      columns: [
        { name: 'id', type: 'int', primaryKey: true },
        { name: 'doc', type: 'jsonb' },
      ],
      rows: STARTER_FILMS_BATCH.map((r) => ({ ...r, doc: structuredClone(r.doc) })),
      indexes: [
        { name: 'film_pkey', column: 'id', type: 'BTREE' },
        { name: 'idx_film_doc_gin', column: 'doc', type: 'GIN', operatorClass: 'jsonb_path_ops' },
      ],
    },
  };
}

export function createExtendedMediaCatalogDatabase(): DatabaseState {
  return {
    film: {
      name: 'film',
      columns: [
        { name: 'id', type: 'int', primaryKey: true },
        { name: 'doc', type: 'jsonb' },
      ],
      rows: EXTENDED_FILMS_BATCH.map((r) => ({ ...r, doc: structuredClone(r.doc) })),
      indexes: [
        { name: 'film_pkey', column: 'id', type: 'BTREE' },
        { name: 'idx_film_doc_gin', column: 'doc', type: 'GIN', operatorClass: 'jsonb_path_ops' },
      ],
    },
  };
}

function cloneDb(db: DatabaseState): DatabaseState {
  return structuredClone(db);
}

function getByPath(obj: unknown, path: string[]): unknown {
  let curr: unknown = obj;
  for (const seg of path) {
    if (curr === null || typeof curr !== 'object') return undefined;
    if (Array.isArray(curr)) {
      const idx = Number(seg);
      if (Number.isInteger(idx)) curr = curr[idx];
      else return undefined;
    } else {
      curr = (curr as Record<string, unknown>)[seg];
    }
  }
  return curr;
}

function evalJsonExpr(row: TableRow, expr: string): unknown {
  const trimmed = expr.trim();
  if (trimmed === 'id') return row.id;
  if (trimmed === 'doc') return row.doc;

  // doc#>>'{director,name}' or doc#>'{director,name}'
  const hashMatch = trimmed.match(/^doc\s*(#>>|#>)\s*'\{([^}]+)\}'$/i);
  if (hashMatch) {
    const asText = hashMatch[1] === '#>>';
    const path = hashMatch[2].split(',').map((s) => s.trim());
    const val = getByPath(row.doc, path);
    if (val === undefined) return null;
    return asText && typeof val === 'object' ? JSON.stringify(val) : val;
  }

  // doc->>'title' or doc->'director'->>'name' or doc->'cast'
  const arrowChain = trimmed.match(/^doc(\s*(->>|->)\s*'[^']+')+$/i);
  if (arrowChain) {
    const steps = [...trimmed.matchAll(/(->>|->)\s*'([^']+)'/g)];
    let curr: unknown = row.doc;
    let lastOp = '->';
    for (const st of steps) {
      lastOp = st[1];
      curr = getByPath(curr, [st[2]]);
    }
    if (curr === undefined) return null;
    if (lastOp === '->>' && typeof curr === 'object' && curr !== null) {
      return JSON.stringify(curr);
    }
    return curr;
  }

  return undefined;
}

function matchesWhere(row: TableRow, whereClause: string): boolean {
  const clause = whereClause.trim();
  if (!clause) return true;

  // Handle AND clauses simply if not inside quotes
  if (/\s+AND\s+/i.test(clause)) {
    const parts = clause.split(/\s+AND\s+/i);
    return parts.every((p) => matchesWhere(row, p));
  }

  // Containment: doc @> '{"cast":["Amy Adams"]}' or doc->'cast' @> '["Amy Adams"]'
  const containsMatch = clause.match(/^(.+?)\s*@>\s*'([\s\S]+)'(?:\s*::jsonb)?$/i);
  if (containsMatch) {
    const leftVal = evalJsonExpr(row, containsMatch[1]);
    try {
      const needle = JSON.parse(containsMatch[2]);
      return jsonContains(leftVal, needle);
    } catch {
      return false;
    }
  }

  // Key / array element existence: doc->'cast' ? 'Amy Adams'
  const existsMatch = clause.match(/^(.+?)\s*\?\s*'([^']+)'$/i);
  if (existsMatch) {
    const leftVal = evalJsonExpr(row, existsMatch[1]);
    if (Array.isArray(leftVal)) {
      return leftVal.some((item) => String(item) === existsMatch[2]);
    }
    if (leftVal && typeof leftVal === 'object') {
      return Object.prototype.hasOwnProperty.call(leftVal, existsMatch[2]);
    }
    return false;
  }

  // ILIKE / LIKE
  const likeMatch = clause.match(/^(.+?)\s+(ILIKE|LIKE)\s+'([^']+)'$/i);
  if (likeMatch) {
    const leftVal = evalJsonExpr(row, likeMatch[1]);
    if (leftVal === null || leftVal === undefined) return false;
    const pattern = likeMatch[3].replace(/%/g, '.*').replace(/_/g, '.');
    const regex = new RegExp(`^${pattern}$`, likeMatch[2].toUpperCase() === 'ILIKE' ? 'i' : '');
    return regex.test(String(leftVal));
  }

  // Equality: expr = 'val' or id = 1
  const eqMatch = clause.match(/^(.+?)\s*=\s*(?:'([^']*)'|(\d+))$/);
  if (eqMatch) {
    const leftVal = evalJsonExpr(row, eqMatch[1]);
    const rightVal = eqMatch[2] !== undefined ? eqMatch[2] : Number(eqMatch[3]);
    return String(leftVal) === String(rightVal);
  }

  // Numeric comparison: >, <, >=, <=
  const cmpMatch = clause.match(/^(.+?)\s*(>=|<=|>|<)\s*(\d+(?:\.\d+)?)$/);
  if (cmpMatch) {
    const leftNum = Number(evalJsonExpr(row, cmpMatch[1]));
    const rightNum = Number(cmpMatch[3]);
    if (Number.isNaN(leftNum)) return false;
    if (cmpMatch[2] === '>') return leftNum > rightNum;
    if (cmpMatch[2] === '<') return leftNum < rightNum;
    if (cmpMatch[2] === '>=') return leftNum >= rightNum;
    if (cmpMatch[2] === '<=') return leftNum <= rightNum;
  }

  return true;
}

function jsonContains(superset: unknown, subset: unknown): boolean {
  if (subset === null || typeof subset !== 'object') {
    return superset === subset;
  }
  if (Array.isArray(subset)) {
    if (!Array.isArray(superset)) return false;
    return subset.every((subItem) => superset.some((supItem) => jsonContains(supItem, subItem)));
  }
  if (superset === null || typeof superset !== 'object' || Array.isArray(superset)) {
    return false;
  }
  const supObj = superset as Record<string, unknown>;
  const subObj = subset as Record<string, unknown>;
  return Object.keys(subObj).every((k) => Object.prototype.hasOwnProperty.call(supObj, k) && jsonContains(supObj[k], subObj[k]));
}

function splitSelectColumns(colsStr: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  let depth = 0;
  for (let i = 0; i < colsStr.length; i++) {
    const ch = colsStr[i];
    if (ch === "'" && colsStr[i - 1] !== '\\') inQuotes = !inQuotes;
    if (!inQuotes) {
      if (ch === '(' || ch === '{') depth++;
      if (ch === ')' || ch === '}') depth--;
      if (ch === ',' && depth === 0) {
        result.push(current.trim());
        current = '';
        continue;
      }
    }
    current += ch;
  }
  if (current.trim()) result.push(current.trim());
  return result;
}

function splitInsertTuples(valuesBody: string): string[] {
  const tuples: string[] = [];
  let inQuotes = false;
  let depth = 0;
  let start = -1;
  for (let i = 0; i < valuesBody.length; i++) {
    const ch = valuesBody[i];
    if (ch === "'" && valuesBody[i - 1] !== '\\') inQuotes = !inQuotes;
    if (!inQuotes) {
      if (ch === '(') {
        if (depth === 0) start = i + 1;
        depth++;
      } else if (ch === ')') {
        depth--;
        if (depth === 0 && start !== -1) {
          tuples.push(valuesBody.slice(start, i));
          start = -1;
        }
      }
    }
  }
  return tuples;
}

function splitTopLevelSqlStatements(rawSql: string): string[] {
  const statements: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < rawSql.length; i++) {
    const ch = rawSql[i];
    // Strip -- line comments outside quotes
    if (!inQuotes && ch === '-' && rawSql[i + 1] === '-') {
      while (i < rawSql.length && rawSql[i] !== '\n') i++;
      continue;
    }
    if (ch === "'" && rawSql[i - 1] !== '\\') {
      inQuotes = !inQuotes;
    }
    if (ch === ';' && !inQuotes) {
      if (current.trim()) statements.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) statements.push(current.trim());
  return statements;
}

export function executeSqlScript(
  currentDb: DatabaseState,
  rawSql: string
): { nextDb: DatabaseState; results: SqlExecutionResult[] } {
  const statements = splitTopLevelSqlStatements(rawSql);
  if (statements.length === 0) {
    return {
      nextDb: currentDb,
      results: [
        {
          ok: false,
          statementType: 'ERROR',
          message: 'Enter a SQL or OQL statement to run.',
          executionMs: 0.2,
        },
      ],
    };
  }

  let workingDb = cloneDb(currentDb);
  const results: SqlExecutionResult[] = [];

  for (const stmt of statements) {
    const res = executeSingleStatement(workingDb, stmt);
    results.push(res);
    if (!res.ok) {
      break;
    }
  }

  return { nextDb: workingDb, results };
}

function executeSingleStatement(db: DatabaseState, stmt: string): SqlExecutionResult {
  const start = performance.now();
  const clean = stmt.trim().replace(/;+$/, '');

  // 1. OQL-style helper check: FROM Films f SELECT ... or SELECT f.title, f.director.name FROM Films f ...
  if (/^SELECT\s+f\./i.test(clean) && /\bFROM\s+Films\s+f\b/i.test(clean)) {
    const filmTable = db.film;
    if (!filmTable) {
      return {
        ok: false,
        statementType: 'ERROR',
        message: 'Relation "film" does not exist yet. Create the film table first.',
        executionMs: 0.4,
      };
    }
    const whereMatch = clean.match(/\bWHERE\s+(.+)$/i);
    let filtered = filmTable.rows;
    if (whereMatch) {
      const cond = whereMatch[1].trim();
      const inCast = cond.match(/^"([^"]+)"\s+IN\s+f\.cast$/i) || cond.match(/^'([^']+)'\s+IN\s+f\.cast$/i);
      const dirEq = cond.match(/^f\.director\.name\s*=\s*['"]([^'"]+)['"]$/i);
      if (inCast) {
        filtered = filtered.filter((r) => Array.isArray(r.doc.cast) && r.doc.cast.includes(inCast[1]));
      } else if (dirEq) {
        filtered = filtered.filter(
          (r) => typeof r.doc.director === 'object' && r.doc.director !== null && (r.doc.director as Record<string, unknown>).name === dirEq[1]
        );
      }
    }
    const outRows = filtered.map((r) => ({
      oid: `OID#film:${r.id}`,
      title: r.doc.title ?? null,
      director: (r.doc.director as Record<string, unknown> | undefined)?.name ?? null,
      cast: Array.isArray(r.doc.cast) ? JSON.stringify(r.doc.cast) : null,
    }));
    return {
      ok: true,
      statementType: 'OQL',
      message: `OQL path query returned ${outRows.length} object(s).`,
      columns: ['oid', 'title', 'director', 'cast'],
      rows: outRows,
      executionMs: Number((performance.now() - start + 0.6).toFixed(2)),
    };
  }

  // 2. EXPLAIN [ANALYZE]
  const explainMatch = clean.match(/^EXPLAIN(?:\s+ANALYZE)?\s+([\s\S]+)$/i);
  if (explainMatch) {
    const innerSql = explainMatch[1].trim();
    const innerRes = executeSingleStatement(db, innerSql);
    if (!innerRes.ok) return innerRes;

    const tableMatch = innerSql.match(/\bFROM\s+([a-zA-Z_][a-zA-Z0-9_]*)/i);
    const tableName = tableMatch ? tableMatch[1].toLowerCase() : 'film';
    const table = db[tableName];
    const rowCount = table ? Math.max(table.rows.length, 1) : 1;
    const ginIdx = table?.indexes.find((i) => i.type === 'GIN');
    const usesJsonOperator = /@>|\?/.test(innerSql);
    const usesGin = Boolean(ginIdx && usesJsonOperator);

    const explainLines = usesGin
      ? [
          `Bitmap Heap Scan on ${tableName}  (cost=8.04..16.52 rows=${innerRes.rows?.length ?? 1} width=36) (actual time=0.042..0.051 rows=${innerRes.rows?.length ?? 1} loops=1)`,
          `  Recheck Cond: (doc @> ... / jsonb containment)`,
          `  Heap Blocks: exact=1`,
          `  ->  Bitmap Index Scan on ${ginIdx!.name}  (cost=0.00..8.04 rows=${innerRes.rows?.length ?? 1} width=0) (actual time=0.024..0.024 rows=${innerRes.rows?.length ?? 1} loops=1)`,
          `        Index Cond: (doc operator matches GIN inverted index)`,
          `Planning Time: 0.089 ms · Execution Time: 0.074 ms`,
        ]
      : [
          `Seq Scan on ${tableName}  (cost=0.00..${(rowCount * 1.25 + 10).toFixed(2)} rows=${innerRes.rows?.length ?? rowCount} width=36) (actual time=0.031..${(0.04 + rowCount * 0.02).toFixed(3)} rows=${innerRes.rows?.length ?? rowCount} loops=1)`,
          usesJsonOperator
            ? `  Filter: JSONB path/containment evaluated row-by-row (no GIN index used)`
            : `  Output: projected JSONB attributes`,
          `  Rows Removed by Filter: ${Math.max(0, rowCount - (innerRes.rows?.length ?? 0))}`,
          `Planning Time: 0.062 ms · Execution Time: 0.118 ms`,
        ];

    return {
      ok: true,
      statementType: 'EXPLAIN',
      message: usesGin
        ? `Query plan uses GIN index "${ginIdx!.name}" (Bitmap Index Scan).`
        : `Query plan performs a Sequential Scan on "${tableName}".`,
      explainLines,
      usedIndex: usesGin ? ginIdx!.name : undefined,
      executionMs: Number((performance.now() - start + 0.5).toFixed(2)),
      triggeredMilestones: ['run_explain'],
    };
  }

  // 3. DROP TABLE
  const dropMatch = clean.match(/^DROP\s+TABLE(?:\s+IF\s+EXISTS)?\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i);
  if (dropMatch) {
    const tName = dropMatch[1].toLowerCase();
    if (!db[tName] && !/IF\s+EXISTS/i.test(clean)) {
      return {
        ok: false,
        statementType: 'ERROR',
        message: `Table "${tName}" does not exist.`,
        executionMs: 0.3,
      };
    }
    delete db[tName];
    return {
      ok: true,
      statementType: 'DROP',
      message: `Dropped table "${tName}".`,
      executionMs: 0.4,
    };
  }

  // 4. CREATE TABLE
  const createMatch = clean.match(
    /^CREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([\s\S]+)\)$/i
  );
  if (createMatch) {
    const tName = createMatch[1].toLowerCase();
    if (db[tName]) {
      if (/IF\s+NOT\s+EXISTS/i.test(clean)) {
        return {
          ok: true,
          statementType: 'CREATE',
          message: `Table "${tName}" already exists (skipped).`,
          executionMs: 0.3,
          triggeredMilestones: tName === 'film' ? ['create_table'] : [],
        };
      }
      return {
        ok: false,
        statementType: 'ERROR',
        message: `Relation "${tName}" already exists.`,
        executionMs: 0.3,
      };
    }
    const colsRaw = createMatch[2].split(',').map((s) => s.trim()).filter(Boolean);
    const columns = colsRaw.map((c) => {
      const parts = c.split(/\s+/);
      return {
        name: parts[0].toLowerCase(),
        type: (parts[1] || 'text').toLowerCase(),
        primaryKey: /PRIMARY\s+KEY/i.test(c),
      };
    });
    db[tName] = {
      name: tName,
      columns,
      rows: [],
      indexes: columns.some((c) => c.primaryKey)
        ? [{ name: `${tName}_pkey`, column: columns.find((c) => c.primaryKey)!.name, type: 'BTREE' }]
        : [],
    };
    return {
      ok: true,
      statementType: 'CREATE',
      message: `Created table "${tName}" (${columns.map((c) => `${c.name} ${c.type}`).join(', ')}).`,
      executionMs: Number((performance.now() - start + 0.7).toFixed(2)),
      triggeredMilestones: tName === 'film' ? ['create_table'] : [],
    };
  }

  // 5. CREATE INDEX ... USING GIN
  const idxMatch = clean.match(
    /^CREATE\s+INDEX(?:\s+IF\s+NOT\s+EXISTS)?\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+ON\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+USING\s+(GIN|BTREE)\s*\(([\s\S]+)\)$/i
  );
  if (idxMatch) {
    const idxName = idxMatch[1].toLowerCase();
    const tName = idxMatch[2].toLowerCase();
    const idxType = idxMatch[3].toUpperCase() as 'GIN' | 'BTREE';
    const inner = idxMatch[4].trim();
    const table = db[tName];
    if (!table) {
      return {
        ok: false,
        statementType: 'ERROR',
        message: `Relation "${tName}" does not exist.`,
        executionMs: 0.3,
      };
    }
    if (table.indexes.some((i) => i.name === idxName)) {
      return {
        ok: true,
        statementType: 'INDEX',
        message: `Index "${idxName}" already exists on "${tName}".`,
        executionMs: 0.4,
        triggeredMilestones: idxType === 'GIN' ? ['create_gin_index'] : [],
      };
    }
    const opClass = /jsonb_path_ops/i.test(inner) ? 'jsonb_path_ops' : 'jsonb_ops';
    table.indexes.push({
      name: idxName,
      column: inner.split(/\s+/)[0],
      type: idxType,
      operatorClass: idxType === 'GIN' ? opClass : undefined,
    });
    return {
      ok: true,
      statementType: 'INDEX',
      message: `Created ${idxType} index "${idxName}" on "${tName}" (${inner}).`,
      executionMs: Number((performance.now() - start + 0.9).toFixed(2)),
      triggeredMilestones: idxType === 'GIN' ? ['create_gin_index'] : [],
    };
  }

  // 6. INSERT INTO
  const insertMatch = clean.match(
    /^INSERT\s+INTO\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s*\([^)]+\))?\s+VALUES\s+([\s\S]+)$/i
  );
  if (insertMatch) {
    const tName = insertMatch[1].toLowerCase();
    const table = db[tName];
    if (!table) {
      return {
        ok: false,
        statementType: 'ERROR',
        message: `Relation "${tName}" does not exist. Run CREATE TABLE ${tName}(id int PRIMARY KEY, doc jsonb); first.`,
        executionMs: 0.3,
      };
    }
    const tuples = splitInsertTuples(insertMatch[2]);
    if (tuples.length === 0) {
      return {
        ok: false,
        statementType: 'ERROR',
        message: 'Could not parse VALUES tuple. Expected format: VALUES (1, \'{"title":"Arrival",...}\').',
        executionMs: 0.3,
      };
    }

    let insertedCount = 0;
    const milestones: string[] = [];
    for (const tuple of tuples) {
      const tupleParts = tuple.match(/^\s*(\d+)\s*,\s*'([\s\S]+)'(?:\s*::jsonb)?\s*$/i);
      if (!tupleParts) {
        return {
          ok: false,
          statementType: 'ERROR',
          message: `Invalid tuple syntax: (${tuple}). Expected (integer_id, 'valid_json').`,
          executionMs: 0.3,
        };
      }
      const id = Number(tupleParts[1]);
      if (table.rows.some((r) => r.id === id)) {
        return {
          ok: false,
          statementType: 'ERROR',
          message: `duplicate key value violates unique constraint "${tName}_pkey" (id=${id}). Stable object IDs must be unique.`,
          executionMs: 0.3,
        };
      }
      try {
        const parsed = JSON.parse(tupleParts[2]);
        table.rows.push({ id, doc: parsed });
        insertedCount++;
        if (parsed.director && Array.isArray(parsed.cast)) {
          milestones.push('insert_film');
        }
      } catch (err) {
        return {
          ok: false,
          statementType: 'ERROR',
          message: `Invalid JSONB literal for id=${id}: ${(err as Error).message}`,
          executionMs: 0.3,
        };
      }
    }

    return {
      ok: true,
      statementType: 'INSERT',
      message: `Inserted ${insertedCount} film document(s) into "${tName}". Total rows: ${table.rows.length}.`,
      executionMs: Number((performance.now() - start + 0.8).toFixed(2)),
      triggeredMilestones: milestones,
    };
  }

  // 7. UPDATE
  const updateMatch = clean.match(
    /^UPDATE\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+SET\s+doc\s*=\s*'([\s\S]+)'(?:\s*::jsonb)?(?:\s+WHERE\s+([\s\S]+))?$/i
  );
  if (updateMatch) {
    const tName = updateMatch[1].toLowerCase();
    const table = db[tName];
    if (!table) {
      return { ok: false, statementType: 'ERROR', message: `Relation "${tName}" does not exist.`, executionMs: 0.3 };
    }
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(updateMatch[2]);
    } catch (err) {
      return { ok: false, statementType: 'ERROR', message: `Invalid JSONB payload: ${(err as Error).message}`, executionMs: 0.3 };
    }
    const where = updateMatch[3] || '';
    let updated = 0;
    table.rows = table.rows.map((r) => {
      if (matchesWhere(r, where)) {
        updated++;
        return { ...r, doc: parsed };
      }
      return r;
    });
    return {
      ok: true,
      statementType: 'UPDATE',
      message: `Updated ${updated} row(s) in "${tName}".`,
      executionMs: 0.6,
    };
  }

  // 8. DELETE
  const deleteMatch = clean.match(/^DELETE\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+WHERE\s+([\s\S]+))?$/i);
  if (deleteMatch) {
    const tName = deleteMatch[1].toLowerCase();
    const table = db[tName];
    if (!table) {
      return { ok: false, statementType: 'ERROR', message: `Relation "${tName}" does not exist.`, executionMs: 0.3 };
    }
    const where = deleteMatch[2] || '';
    const before = table.rows.length;
    table.rows = where ? table.rows.filter((r) => !matchesWhere(r, where)) : [];
    return {
      ok: true,
      statementType: 'DELETE',
      message: `Deleted ${before - table.rows.length} row(s) from "${tName}".`,
      executionMs: 0.5,
    };
  }

  // 9. SELECT
  const selectMatch = clean.match(
    /^SELECT\s+([\s\S]+?)\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+ORDER\s+BY\s+([\s\S]+?))?(?:\s+LIMIT\s+(\d+))?$/i
  );
  if (selectMatch) {
    const colsPart = selectMatch[1].trim();
    const tName = selectMatch[2].toLowerCase();
    const whereClause = selectMatch[3] || '';
    const limitNum = selectMatch[5] ? Number(selectMatch[5]) : undefined;

    const table = db[tName];
    if (!table) {
      return {
        ok: false,
        statementType: 'ERROR',
        message: `Relation "${tName}" does not exist. Run CREATE TABLE ${tName}(id int PRIMARY KEY, doc jsonb); first.`,
        executionMs: 0.3,
      };
    }

    let matchedRows = whereClause ? table.rows.filter((r) => matchesWhere(r, whereClause)) : [...table.rows];
    if (limitNum !== undefined) {
      matchedRows = matchedRows.slice(0, limitNum);
    }

    const milestones: string[] = [];
    if (/doc#>>'\{director,name\}'/i.test(colsPart) || /doc->'director'->>'name'/i.test(colsPart)) {
      milestones.push('query_nested_path');
    }
    if (whereClause && (/cast/i.test(whereClause) || /@>|\?/.test(whereClause))) {
      milestones.push('actor_search');
    }

    if (colsPart === '*') {
      return {
        ok: true,
        statementType: 'SELECT',
        message: `Returned ${matchedRows.length} row(s) from "${tName}".`,
        columns: ['id', 'doc'],
        rows: matchedRows.map((r) => ({ id: r.id, doc: JSON.stringify(r.doc) })),
        executionMs: Number((performance.now() - start + 0.6).toFixed(2)),
        triggeredMilestones: milestones,
      };
    }

    const rawCols = splitSelectColumns(colsPart);
    const colSpecs = rawCols.map((spec, idx) => {
      const asMatch = spec.match(/^([\s\S]+?)\s+AS\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i);
      if (asMatch) return { expr: asMatch[1].trim(), alias: asMatch[2].trim() };
      const implicitAlias = spec.match(/^([\s\S]+?'[^']+'\s*\}?'?)\s+([a-zA-Z_][a-zA-Z0-9_]*)$/);
      if (implicitAlias) return { expr: implicitAlias[1].trim(), alias: implicitAlias[2].trim() };
      if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(spec)) return { expr: spec, alias: spec };
      return { expr: spec, alias: `col_${idx + 1}` };
    });

    const outRows = matchedRows.map((row) => {
      const out: Record<string, unknown> = {};
      for (const spec of colSpecs) {
        const val = evalJsonExpr(row, spec.expr);
        out[spec.alias] = val === undefined ? null : typeof val === 'object' && val !== null ? JSON.stringify(val) : val;
      }
      return out;
    });

    const ginIdx = table.indexes.find((i) => i.type === 'GIN');
    const usedIndex = ginIdx && /@>|\?/.test(whereClause) ? ginIdx.name : undefined;

    return {
      ok: true,
      statementType: 'SELECT',
      message: `Returned ${outRows.length} row(s)${usedIndex ? ` via GIN index "${usedIndex}"` : ''}.`,
      columns: colSpecs.map((c) => c.alias),
      rows: outRows,
      usedIndex,
      executionMs: Number((performance.now() - start + 0.5).toFixed(2)),
      triggeredMilestones: milestones,
    };
  }

  return {
    ok: false,
    statementType: 'ERROR',
    message: `Unrecognized SQL/JSONB syntax near "${clean.slice(0, 48)}". Try CREATE TABLE, INSERT INTO, SELECT, CREATE INDEX USING GIN, or EXPLAIN.`,
    executionMs: 0.3,
  };
}
