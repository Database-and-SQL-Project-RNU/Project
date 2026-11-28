import type {
  ArchitectureHotspot,
  LabMilestone,
  LessonSegment,
  QuizQuestion,
  RubricCriterion,
  SampleSubmission,
  WarmupQuestion,
} from '../types/course';

export const COURSE_META = {
  title: 'Complex Objects and Object-Oriented Databases',
  subtitle: '90-Minute Interactive Course Module',
  outcome: 'Explain the model, build a working example in a browser, and defend trade-offs.',
  runningCase:
    'Build a media catalog from empty schema to result: films, nested directors/cast, stable IDs, and an actor search.',
  pedagogyLoop: 'Ask, predict, verify',
};

export const WARMUP_QUESTIONS: WarmupQuestion[] = [
  {
    id: 'w1',
    question: 'Which query or operation matters most to a media catalog user?',
    context: 'A streaming catalog stores thousands of films, each with a director and multi-actor cast.',
    options: [
      {
        id: 'a',
        label: 'Scanning raw disk block addresses in hexadecimal',
        isCorrect: false,
        explanation: 'Users never query physical storage offsets directly—queries target domain concepts like actors and titles.',
      },
      {
        id: 'b',
        label: 'Displaying a film card (title, director, cast) and searching by actor',
        isCorrect: true,
        explanation:
          'Correct. Users open film pages expecting one fast read with director & cast together, and frequently filter the catalog by actor name.',
      },
      {
        id: 'c',
        label: 'Dropping and recreating the schema on every page load',
        isCorrect: false,
        explanation: 'Schema DDL is rare; read/search workload drives the logical and physical model.',
      },
    ],
  },
  {
    id: 'w2',
    question: 'What happens if two films share the same director object by reference (OID) vs embedding?',
    context: 'Denis Villeneuve directed both "Arrival" (2016) and "Blade Runner 2049" (2017).',
    options: [
      {
        id: 'a',
        label: 'Embedding prevents storing the director’s name altogether',
        isCorrect: false,
        explanation: 'Embedding stores the full nested struct directly inside the film, which makes single-document reads fast at the cost of duplication.',
      },
      {
        id: 'b',
        label: 'Primary keys and OIDs are identical because both change when a title is edited',
        isCorrect: false,
        explanation: 'Both aim for stability, though OIDs are system-generated immutable object handles independent of attribute values.',
      },
      {
        id: 'c',
        label: 'With an OID reference, updating the director’s record updates it everywhere; with embedding, you must update every film copy',
        isCorrect: true,
        explanation:
          'Exactly right. Object identity (OID) preserves a single source of truth via reference, while embedding duplicates director data for single-read locality.',
      },
    ],
  },
  {
    id: 'w3',
    question: 'Why does an actor search over nested JSONB need a GIN index as the catalog grows?',
    context: 'Each film stores cast as a nested array: ["Amy Adams", "Jeremy Renner"].',
    options: [
      {
        id: 'a',
        label: 'PostgreSQL refuses to execute SELECT without an index',
        isCorrect: false,
        explanation: 'SELECT works without an index via Seq Scan, but performance degrades linearly O(N) as the catalog grows.',
      },
      {
        id: 'b',
        label: 'A B-tree on the whole document cannot index arbitrary array elements; GIN builds an inverted index of keys and cast items',
        isCorrect: true,
        explanation:
          'Spot on. Without GIN, PostgreSQL must run a Sequential Scan parsing every film document. GIN indexes each nested element for fast @> containment queries.',
      },
      {
        id: 'c',
        label: 'GIN encrypts the JSON text so SQL cannot read it',
        isCorrect: false,
        explanation: 'GIN is a Generalized Inverted Index designed to accelerate containment queries over composite values like arrays and JSONB.',
      },
    ],
  },
];

export const LESSON_SEGMENTS: LessonSegment[] = [
  {
    number: '01/08',
    index: 1,
    title: 'Complex Objects and Object-Oriented Databases',
    durationMinutes: 8,
    summary: 'Course orientation, learning outcome, and the media catalog running case.',
    concepts: ['Media catalog case', 'Ask, predict, verify', 'Empty schema to result'],
    promptQuestion: 'What does a complex object model let us express that flat 1NF tables split apart?',
    bodyParagraphs: [
      'Traditional relational databases force every entity into First Normal Form (1NF): atomic values only, no nested structs, and no embedded lists. A single film gets shredded across Film, Director, and FilmCast join tables.',
      'Object-Oriented and Object-Relational databases model complex objects directly: structured attributes, nested collections, stable object identity (OID), and encapsulated behavior.',
      'Over these 8 segments (90 minutes), we build one media catalog from an empty schema to a working indexed actor search—explaining the model, running it in the browser, and defending every trade-off.',
    ],
    askPredictVerify: {
      ask: 'In our media catalog, why do we need "stable IDs" even if two films happen to have the exact same title (e.g., Dune 1984 vs Dune 2021)?',
      predictOptions: [
        'Because JSON objects cannot store string titles',
        'Because attribute values like titles can collide or change, whereas identity (OID / primary key) remains unique and immutable',
        'Because SQL requires every film title to be an integer',
      ],
      correctIndex: 1,
      verifyExplanation:
        'Identity is independent of state. "Dune" (1984) and "Dune" (2021) share a title value, yet represent two distinct persistent objects with separate directors, casts, and stable IDs.',
    },
    speakerNotes: [
      'Introduce the 90-minute arc and the single running case: the media catalog.',
      'Establish the Ask, Predict, Verify rhythm: students always commit to a prediction before running a query.',
    ],
  },
  {
    number: '02/08',
    index: 2,
    title: 'The design problem',
    durationMinutes: 12,
    summary: 'Object identity vs value; references vs embedding; type constructors; encapsulation; persistence; ODMG ODL/OQL.',
    concepts: ['Object identity vs value', 'References vs embedding', 'Type constructors', 'Encapsulation', 'Persistence', 'ODMG ODL/OQL'],
    promptQuestion: 'Ask students: which query or operation matters most to the user?',
    bodyParagraphs: [
      'Before writing a single CREATE TABLE or class definition, ask: which query or operation matters most to the user? If users mostly fetch complete film pages and search by actor, shredding data across 4 tables adds join tax.',
      'Five core concepts define the design space: (1) Object Identity (OID) vs Value semantics, (2) References vs Embedding, (3) Type Constructors (struct, set, list, bag, array), (4) Encapsulation of methods with state, and (5) Orthogonal Persistence.',
      'Historically, the Object Data Management Group (ODMG) standardized ODL (Object Definition Language) and OQL (Object Query Language) to give object databases a portable schema and query standard.',
    ],
    codeExample: {
      label: 'ODMG ODL sketch (historical standard)',
      language: 'odl',
      code: `struct DirectorInfo { string name; string country; };

class Film (extent Films key id) {
  attribute long id;
  attribute string title;
  attribute DirectorInfo director;
  attribute list<string> cast;
  boolean hasActor(in string actorName);
};`,
    },
    askPredictVerify: {
      ask: 'If we store "director" as an embedded struct inside each Film, what happens when we rename a director?',
      predictOptions: [
        'Only one row is updated automatically across the entire database',
        'The film ID changes automatically',
        'Every film document containing that director must be updated (write amplification / risk of inconsistency)',
      ],
      correctIndex: 2,
      verifyExplanation:
        'Embedding trades update simplicity for read locality. Without a shared reference (OID), repeated embedded values must be updated in every document where they appear.',
    },
    speakerNotes: [
      'Contrast ODMG ODL/OQL (1990s pure OODBMS standard) with modern Object-Relational JSONB.',
      'Ask the room: Which operation dominates in a streaming catalog—renaming directors or loading film details & searching actors?',
    ],
  },
  {
    number: '03/08',
    index: 3,
    title: 'Model and representation',
    durationMinutes: 12,
    summary: 'Compare pure OODBMS (ODMG), normalized relational tables, and hybrid Object-Relational JSONB on the media catalog.',
    concepts: ['Type constructors', 'Value vs OID equality', 'Shallow vs deep copy', 'ODL/OQL path expressions'],
    promptQuestion: 'How do type constructors build complex nested structures from atomic types?',
    bodyParagraphs: [
      'A complex object is built recursively using type constructors: Atom (int, string), Tuple/Struct (fixed named fields like director {name, country}), and Collection constructors: Set (unordered unique), Bag (unordered duplicates allowed), List (ordered sequence—crucial for cast billing order!), and Array.',
      'Object identity gives two notions of equality: identical (same OID, i.e., same object in memory/storage) vs equal (same structural attribute values).',
      'In our media catalog, Film has a stable ID (identity), an embedded Struct for director, and an ordered List for cast. We test whether this representation handles both film display and actor search cleanly.',
    ],
    codeExample: {
      label: 'ODMG OQL vs PostgreSQL JSONB path expression',
      language: 'sql',
      code: `-- Historical ODMG OQL:
SELECT f.title, f.director.name
FROM Films f
WHERE "Amy Adams" IN f.cast;

-- Modern PostgreSQL Object-Relational JSONB:
SELECT doc->>'title' AS title, doc#>>'{director,name}' AS director
FROM film
WHERE doc->'cast' @> '["Amy Adams"]';`,
    },
    askPredictVerify: {
      ask: 'Why is list<string> a better type constructor than set<string> for a film’s cast?',
      predictOptions: [
        'Sets cannot store strings',
        'Lists preserve billing order (lead actor first, supporting cast after), whereas sets are unordered',
        'Lists automatically delete duplicate films',
      ],
      correctIndex: 1,
      verifyExplanation:
        'Type constructors carry semantics! Billing order matters in a media catalog—JSON arrays and ODL list<T> preserve element order, while set<T> discards it.',
    },
    speakerNotes: [
      'Highlight how PostgreSQL JSONB absorbed the structural power of ODL/OQL path queries while staying inside SQL.',
    ],
  },
  {
    number: '04/08',
    index: 4,
    title: 'Identity and structure',
    durationMinutes: 10,
    summary: 'Architecture path: client operation → logical model → physical layout and index → result.',
    concepts: ['Client operation', 'Logical model', 'Physical layout & GIN index', 'Query result'],
    promptQuestion: 'Trace one actor search from the browser UI down to disk pages and back.',
    bodyParagraphs: [
      'Every database design decision maps across four architectural layers: Client Operation → Logical Model → Physical Layout & Index → Result.',
      '1. Client Operation: The user searches for "Amy Adams" or loads Film #1. 2. Logical Model: A relation film(id int PRIMARY KEY, doc jsonb) combining a stable relational primary key with a complex nested JSONB object.',
      '3. Physical Layout & Index: PostgreSQL parses JSONB into a binary tree stored on heap pages (and TOAST for large docs). A B-tree indexes `id`, while a GIN (Generalized Inverted Index) indexes keys and array elements inside `doc`.',
      '4. Result: The query planner picks Bitmap Index Scan (with GIN) or Seq Scan (without GIN) and returns projected columns.',
    ],
    askPredictVerify: {
      ask: 'What is the physical role of JSONB vs plain JSON text in PostgreSQL?',
      predictOptions: [
        'JSONB stores compressed MP4 video files',
        'JSONB forces all nested arrays to become separate SQL tables automatically',
        'JSONB stores a decomposed binary representation that supports indexing and fast path traversal without reparsing text on every query',
      ],
      correctIndex: 2,
      verifyExplanation:
        'Plain JSON stores an exact text copy that must be reparsed every time it is queried. JSONB stores pre-parsed binary structures, enabling GIN indexing and O(1) key lookup.',
    },
    speakerNotes: [
      'Walk students through the 4-step interactive diagram in Stage 2 right after this segment.',
    ],
  },
  {
    number: '05/08',
    index: 5,
    title: 'Operations and persistence',
    durationMinutes: 12,
    summary: 'The decision follows the workload: read, write, integrity, and schema-change costs.',
    concepts: ['Read cost', 'Write amplification', 'Referential integrity', 'Schema evolution'],
    promptQuestion: 'How do read, write, integrity, and schema-change costs shift between normalized SQL and complex JSONB objects?',
    bodyParagraphs: [
      'There is no free lunch in data modeling—the decision follows the workload:',
      'Read Cost: Embedding director and cast inside `doc` eliminates 2–3 joins on every film detail view. Write Cost: Updating an embedded director across 20 films causes write amplification and risks partial-update anomalies; inserting a whole film doc is 1 atomic write.',
      'Integrity Cost: Normalized tables enforce FOREIGN KEY constraints on directors and actors. Embedded JSONB relies on application validation or CHECK constraints—spelling "Amy Addams" once creates a silent ghost actor.',
      'Schema-Change Cost: Adding a new attribute like `"awards": ["Oscar Nominee"]` to some films requires zero `ALTER TABLE` locks in JSONB, whereas relational tables require migrations.',
    ],
    askPredictVerify: {
      ask: 'When is embedding director & cast inside a Film JSONB document the WRONG choice?',
      predictOptions: [
        'When users want to view a film’s title and cast together',
        'When directors and actors have rich independent profiles updated frequently and shared across hundreds of films with strict referential integrity',
        'When films may occasionally add optional metadata fields like subtitles',
      ],
      correctIndex: 1,
      verifyExplanation:
        'High-frequency updates to shared entities + strict foreign-key integrity favor references (OIDs or normalized tables). Read-heavy film views + flexible attributes favor embedding.',
    },
    speakerNotes: [
      'Tie this directly to Lab 2 (OID vs Embedding simulator) and Lab 4 (Workload analyzer).',
    ],
  },
  {
    number: '06/08',
    index: 6,
    title: 'Choosing the trade-off',
    durationMinutes: 12,
    summary: 'Browser workflow: DB Fiddle PostgreSQL (JSONB) or Sqlime SQLite JSON1 — create table, insert JSON, path query, add GIN index, inspect EXPLAIN.',
    concepts: ['PostgreSQL JSONB', 'SQLite JSON1', 'GIN index', 'EXPLAIN plan'],
    promptQuestion: 'Why inspect EXPLAIN before and after adding a GIN index?',
    bodyParagraphs: [
      'You can verify complex object behavior right in a browser—using this course’s built-in PostgreSQL JSONB engine, DB Fiddle (PostgreSQL), or Sqlime (SQLite JSON1).',
      'Our step-by-step protocol: (1) Create the `film` table with `id int PRIMARY KEY` and `doc jsonb`. (2) Insert nested film documents. (3) Run a JSON path query (`->>`, `#>>`). (4) Run an actor containment query (`@>`) and inspect `EXPLAIN` (Seq Scan). (5) Add a GIN index and inspect `EXPLAIN` again (Bitmap Index Scan).',
      'Notice the trade-off: adding a GIN index speeds up actor containment searches dramatically on large catalogs, while adding extra index storage and write overhead on `INSERT`/`UPDATE`.',
    ],
    codeExample: {
      label: 'Step-by-step GIN index + EXPLAIN',
      language: 'sql',
      code: `CREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops);
EXPLAIN SELECT doc->>'title' AS title
FROM film
WHERE doc @> '{"cast":["Amy Adams"]}';`,
    },
    askPredictVerify: {
      ask: 'In EXPLAIN output, what changes after creating `idx_film_cast` with USING GIN?',
      predictOptions: [
        'The table rows are deleted to save space',
        'The primary key id changes from int to string',
        'Seq Scan is replaced by Bitmap Index Scan / Bitmap Heap Scan on idx_film_cast (for larger tables or index-capable operators like @>)',
      ],
      correctIndex: 2,
      verifyExplanation:
        'A GIN index creates an inverted posting list mapping JSON paths and array values to heap TIDs, enabling a fast Bitmap Index Scan instead of scanning every row.',
    },
    speakerNotes: [
      'Note that on tiny 1–5 row tables real Postgres may choose Seq Scan because 1 page is cheaper than an index probe, while our simulator models the indexed plan explicitly so students see the Bitmap Index Scan structure.',
    ],
  },
  {
    number: '07/08',
    index: 7,
    title: 'Build it in the browser',
    durationMinutes: 12,
    summary: 'Complete working example from empty database to result: CREATE TABLE, INSERT, JSON path SELECT, and actor search.',
    concepts: ['CREATE TABLE', 'INSERT JSONB', '->> vs #>>', 'Actor search'],
    promptQuestion: 'What is the difference between `->`, `->>`, and `#>>` in PostgreSQL JSONB?',
    bodyParagraphs: [
      'Let’s trace the exact working example from an empty database to a structured result:',
      '1. `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);` gives us a stable integer primary key alongside a flexible complex-object column.',
      '2. `INSERT INTO film VALUES (1, \'{"title":"Arrival","director":{"name":"Denis Villeneuve"},"cast":["Amy Adams","Jeremy Renner"]}\');` stores the film, nested director object, and cast array atomically.',
      '3. `SELECT doc->>\'title\' title, doc#>>\'{director,name}\' director FROM film;` uses `->>` to extract a top-level field as text, and `#>>` to traverse a nested path `{director,name}` as text.',
    ],
    codeExample: {
      label: 'Complete runnable example (empty DB to result)',
      language: 'sql',
      code: `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);

INSERT INTO film VALUES (
  1,
  '{"title":"Arrival","director":{"name":"Denis Villeneuve"},"cast":["Amy Adams","Jeremy Renner"]}'
);

SELECT doc->>'title' AS title,
       doc#>>'{director,name}' AS director
FROM film;`,
    },
    askPredictVerify: {
      ask: 'What does `doc->\'director\'` return compared to `doc#>>\'{director,name}\'`?',
      predictOptions: [
        'Both return an integer row ID',
        '`->` returns a JSONB object (`{"name":"Denis Villeneuve"}`), whereas `#>>` traverses the path and returns plain text (`Denis Villeneuve`)',
        '`#>>` deletes the director key after reading it',
      ],
      correctIndex: 1,
      verifyExplanation:
        'Single arrow (`->`, `#>`) returns JSONB so you can keep chaining or indexing; double arrow (`->>`, `#>>`) casts the leaf value to SQL `text`.',
    },
    speakerNotes: [
      'Have students execute this exact script in Lab 1 right after reading, then extend it with more films and an actor search.',
    ],
  },
  {
    number: '08/08',
    index: 8,
    title: 'Run the finished database',
    durationMinutes: 12,
    summary: 'Hands-on deliverable: schema/structure, actor search query, verified result, and short trade-off justification.',
    concepts: ['Deliverable', 'Actor search', 'Trade-off justification', 'Peer review'],
    promptQuestion: 'How do you defend your schema and index choices to a skeptical engineering team?',
    bodyParagraphs: [
      'In the final segment, you bring everything together into a complete deliverable for the media catalog:',
      '1. Schema / Structure: `film(id int PRIMARY KEY, doc jsonb)` with stable IDs and nested director/cast—plus a GIN index if actor searches dominate.',
      '2. Query: An actor search returning matching film titles and directors (e.g., `WHERE doc->\'cast\' @> \'["Amy Adams"]\'`).',
      '3. Result: The actual rows returned from your working database.',
      '4. Trade-off Justification: Defend why embedding director/cast + GIN indexing fits a read-heavy catalog, and explicitly state what breaks (update cost on director renames, lack of foreign-key checks on actor spellings).',
    ],
    askPredictVerify: {
      ask: 'What makes a trade-off justification strong rather than generic?',
      predictOptions: [
        'Claiming JSONB is always faster than relational tables for every possible workload',
        'Listing database brand names without mentioning queries or indexes',
        'Linking the model choice directly to the dominant workload (read vs write, integrity, schema evolution) and naming one clear downside',
      ],
      correctIndex: 2,
      verifyExplanation:
        'Defending a design means showing how the model matches the workload and honestly naming the cost you accepted in return.',
    },
    speakerNotes: [
      'Transition students to Stage 4 (Quiz, Assignment Deliverable, and Peer Review).',
    ],
  },
];

export const ARCHITECTURE_HOTSPOTS: ArchitectureHotspot[] = [
  {
    id: 'hs_client_view',
    step: 1,
    layer: 'Client',
    title: 'Client Operation: Film Card & Actor Filter',
    summary: 'User opens a film page or searches for "Amy Adams".',
    detail:
      'Workload drives design. The client asks for a full film view (title, director, cast) in one round-trip and filters across all films by an actor name inside the cast array.',
    exampleCode: `GET /films?actor=Amy+Adams`,
  },
  {
    id: 'hs_oid',
    step: 2,
    layer: 'Logical',
    title: 'Stable Identity (OID / Primary Key)',
    summary: 'Immutable ID distinguishes objects regardless of attribute edits.',
    detail:
      'In OODBMS, every object receives a system-generated OID. In our Object-Relational table, `id int PRIMARY KEY` provides a stable identifier so renaming a title never breaks references.',
    exampleCode: `id int PRIMARY KEY  -- e.g. 1 (Arrival), 4 (Dune 2021)`,
  },
  {
    id: 'hs_constructors',
    step: 3,
    layer: 'Logical',
    title: 'Type Constructors (Struct & List)',
    summary: 'Nested director object and ordered cast array inside `doc`.',
    detail:
      'Instead of shredding into 3 tables, `doc jsonb` uses a struct constructor for `director: {name, country}` and an ordered list constructor for `cast: ["Amy Adams", ...]`.',
    exampleCode: `{"director":{"name":"Denis Villeneuve"},"cast":["Amy Adams","Jeremy Renner"]}`,
  },
  {
    id: 'hs_odl_encap',
    step: 4,
    layer: 'Logical',
    title: 'ODMG ODL/OQL & Encapsulation',
    summary: 'Historical object standard: schema + behavior together.',
    detail:
      'ODMG ODL defined classes with methods (`hasActor(name)`), encapsulating state and behavior. Modern SQL/JSONB keeps query operators external (`@>`, `#>>`) while preserving path navigation.',
    exampleCode: `SELECT f.title, f.director.name FROM Films f WHERE "Amy Adams" IN f.cast;`,
  },
  {
    id: 'hs_jsonb_bin',
    step: 5,
    layer: 'Physical',
    title: 'Physical Storage: JSONB Binary Tree',
    summary: 'Pre-parsed binary representation on heap pages.',
    detail:
      'PostgreSQL parses the JSON text once on INSERT/UPDATE into JSONB binary format. Queries read keys directly without reparsing strings, though updates rewrite the document tuple (MVCC).',
    exampleCode: `Heap Page -> Tuple(id=1, doc=JSONB_BINARY_TREE)`,
  },
  {
    id: 'hs_gin',
    step: 6,
    layer: 'Physical',
    title: 'Physical Index: GIN Inverted Index',
    summary: 'Maps every nested key and cast array element to matching rows.',
    detail:
      'A B-tree on `doc` cannot search inside arrays. A GIN index (`USING GIN (doc jsonb_path_ops)`) creates inverted posting lists for paths like `cast:"Amy Adams" -> [Row 1, Row 3, Row 5]`.',
    exampleCode: `CREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops);`,
  },
  {
    id: 'hs_planner',
    step: 7,
    layer: 'Result',
    title: 'Query Planner: Seq Scan vs Bitmap Index Scan',
    summary: 'EXPLAIN reveals whether the GIN index was used.',
    detail:
      'With `@>` containment and a GIN index, the planner uses Bitmap Index Scan + Bitmap Heap Scan. Without an index (or with unindexed operators), it falls back to O(N) Seq Scan.',
    exampleCode: `-> Bitmap Index Scan on idx_film_cast (cost=0.00..8.04)`,
  },
  {
    id: 'hs_result',
    step: 8,
    layer: 'Result',
    title: 'Projected Result Set',
    summary: 'Clean relational projection returned to the application.',
    detail:
      'Operators `->>` and `#>>` project nested attributes back into typed SQL columns (`title`, `director`), ready for the browser UI in one query.',
    exampleCode: `| title   | director         |\n| Arrival | Denis Villeneuve |`,
  },
];

export const LAB1_MILESTONES: LabMilestone[] = [
  {
    id: 'create_table',
    label: '1. Create the film table from an empty schema',
    hint: 'CREATE TABLE film(id int PRIMARY KEY, doc jsonb);',
  },
  {
    id: 'insert_film',
    label: '2. Insert film document(s) with nested director and cast',
    hint: 'INSERT INTO film VALUES (1, \'{"title":"Arrival","director":{"name":"Denis Villeneuve"},"cast":["Amy Adams","Jeremy Renner"]}\');',
  },
  {
    id: 'query_nested_path',
    label: '3. Extract title (->>) and nested director (#>>)',
    hint: 'SELECT doc->>\'title\' AS title, doc#>>\'{director,name}\' AS director FROM film;',
  },
  {
    id: 'actor_search',
    label: '4. Search films by actor inside the cast array',
    hint: 'SELECT doc->>\'title\' AS title FROM film WHERE doc->\'cast\' @> \'["Amy Adams"]\';',
  },
  {
    id: 'create_gin_index',
    label: '5. Add a GIN index on doc',
    hint: 'CREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops);',
  },
  {
    id: 'run_explain',
    label: '6. Inspect EXPLAIN on your actor search',
    hint: 'EXPLAIN SELECT doc->>\'title\' AS title FROM film WHERE doc->\'cast\' @> \'["Amy Adams"]\';',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Object Identity vs Value',
    question:
      'Two Film objects in an OODBMS have identical attribute values: title="Dune", year=2021, director="Denis Villeneuve". Which statement is true?',
    options: [
      { id: 'a', text: 'An OODBMS automatically merges any two objects that share the same title' },
      { id: 'b', text: 'Changing the title of one changes its OID' },
      { id: 'c', text: 'They are value-equal, but if they have distinct OIDs they are NOT identical objects' },
      { id: 'd', text: 'Value equality and identity equality mean the exact same thing' },
    ],
    correctOptionId: 'c',
    explanation:
      'Object identity (OID) is independent of state. Two objects can be shallow/deep value-equal while remaining distinct identities with separate OIDs.',
    misconceptions: {
      a: 'OODBMS objects retain distinct system-assigned OIDs even when attribute values match.',
      b: 'OIDs are immutable; editing attributes mutates state, never identity.',
      d: 'Identity (same OID) is stronger than value equality (matching attribute values).',
    },
  },
  {
    id: 'q2',
    topic: 'Type Constructors',
    question:
      'Which ODMG ODL type constructor best models a film’s ordered billing cast where lead actors appear first?',
    options: [
      { id: 'a', text: 'set<string>' },
      { id: 'b', text: 'list<string>' },
      { id: 'c', text: 'struct Director { string name; }' },
      { id: 'd', text: 'bag<string>' },
    ],
    correctOptionId: 'b',
    explanation: 'list<T> is an ordered collection, preserving cast billing order (lead first).',
    misconceptions: {
      a: 'set<T> is unordered and cannot preserve billing order.',
      c: 'struct models fixed named fields (like director), not a variable-length cast sequence.',
      d: 'bag<T> allows duplicates but is unordered.',
    },
  },
  {
    id: 'q3',
    topic: 'References vs Embedding',
    question:
      'You embed `director: {name, country}` inside every Film JSONB document. A director changes their credited name. What is the main cost?',
    options: [
      { id: 'a', text: 'You can no longer project the director name with #>>' },
      { id: 'b', text: 'PostgreSQL deletes the primary key index' },
      { id: 'c', text: 'Single-film page reads now require 3 extra joins' },
      { id: 'd', text: 'Write amplification: you must locate and update every film document containing that director' },
    ],
    correctOptionId: 'd',
    explanation:
      'Embedding duplicates shared data for fast single-document reads, which increases update cost and anomaly risk when shared attributes change.',
    misconceptions: {
      a: 'Path extraction #>> works directly on embedded objects.',
      b: 'Primary key indexes are unaffected by embedded JSON values.',
      c: 'Embedding eliminates joins on read; it is writes to shared data that become costly.',
    },
  },
  {
    id: 'q4',
    topic: 'JSONB Operators',
    question: 'What does this PostgreSQL expression return?',
    codeSnippet: `SELECT doc#>>'{director,name}' FROM film WHERE id = 1;`,
    options: [
      { id: 'a', text: 'A JSONB object {"name": "Denis Villeneuve"}' },
      { id: 'b', text: 'Plain SQL text: Denis Villeneuve' },
      { id: 'c', text: 'A boolean indicating whether director exists' },
      { id: 'd', text: 'An array of all actors in the film' },
    ],
    correctOptionId: 'b',
    explanation: '`#>>` traverses a JSON path (`{director,name}`) and returns the leaf value as SQL `text`.',
    misconceptions: {
      a: 'Single-hash `#>` returns JSONB; double-hash `#>>` extracts plain text.',
      c: 'Existence checks use the `?` operator.',
      d: 'The path specifies `{director,name}`, not `cast`.',
    },
  },
  {
    id: 'q5',
    topic: 'Encapsulation & ODMG',
    question: 'How does pure ODMG ODL/OQL differ from PostgreSQL JSONB regarding encapsulation?',
    options: [
      { id: 'a', text: 'JSONB automatically compiles Java bytecode inside every row' },
      { id: 'b', text: 'ODMG OQL did not support path expressions like f.director.name' },
      { id: 'c', text: 'ODL classes bundle attributes AND methods (like hasActor()) inside the object definition, whereas JSONB stores passive data' },
      { id: 'd', text: 'ODL forbids nested structs' },
    ],
    correctOptionId: 'c',
    explanation:
      'Encapsulation binds methods with data in OODBMS classes; JSONB stores structured data passively and relies on SQL queries or functions externally.',
    misconceptions: {
      a: 'JSONB is a binary data type, not a method runtime.',
      b: 'Path expressions (`f.director.name`) are a hallmark of OQL.',
      d: 'Nested structs and collections are central to ODL.',
    },
  },
  {
    id: 'q6',
    topic: 'Actor Search & Indexing',
    question:
      'Which index type accelerates `WHERE doc->\'cast\' @> \'["Amy Adams"]\'` in PostgreSQL without scanning every row?',
    options: [
      { id: 'a', text: 'Standard B-tree on doc' },
      { id: 'b', text: 'GIN (Generalized Inverted Index) on doc' },
      { id: 'c', text: 'Hash index on id' },
      { id: 'd', text: 'No index can ever index JSONB arrays' },
    ],
    correctOptionId: 'b',
    explanation: 'GIN indexes decompose JSONB keys and array elements into inverted posting lists for fast `@>` containment queries.',
    misconceptions: {
      a: 'A B-tree on the whole `doc` column only compares full documents lexicographically, not nested cast members.',
      c: 'An index on `id` only helps lookups by `id`, not actor searches inside `doc`.',
      d: 'GIN explicitly solves indexing composite values like JSONB and arrays.',
    },
  },
  {
    id: 'q7',
    topic: 'EXPLAIN Analysis',
    question:
      'After adding `CREATE INDEX idx_film_cast ON film USING GIN (doc jsonb_path_ops)`, what node do you expect in EXPLAIN for an `@>` actor search on a large table?',
    options: [
      { id: 'a', text: 'Nested Loop Full Cross Join' },
      { id: 'b', text: 'Hash Aggregate Spill' },
      { id: 'c', text: 'Index-Only Scan on film_pkey' },
      { id: 'd', text: 'Bitmap Index Scan on idx_film_cast (with Bitmap Heap Scan)' },
    ],
    correctOptionId: 'd',
    explanation: 'GIN indexes return matching tuple IDs as a bitmap, so PostgreSQL pairs Bitmap Index Scan with Bitmap Heap Scan.',
    misconceptions: {
      a: 'There is only one table (`film`); no join is occurring.',
      b: 'No `GROUP BY` aggregation is in the query.',
      c: 'The query filters by `doc`, not by the primary key `id`.',
    },
  },
  {
    id: 'q8',
    topic: 'Integrity Trade-off',
    question:
      'What referential integrity risk arises when storing `cast: ["Amy Adams", "Jeremy Renner"]` inside JSONB instead of a normalized `actor` table?',
    options: [
      { id: 'a', text: 'PostgreSQL refuses to store arrays with more than 2 strings' },
      { id: 'b', text: 'Primary keys on `id` stop enforcing uniqueness' },
      { id: 'c', text: 'A typo like "Amy Addams" succeeds silently because JSONB strings have no FOREIGN KEY constraint' },
      { id: 'd', text: 'SELECT queries return encrypted strings' },
    ],
    correctOptionId: 'c',
    explanation:
      'Embedded string arrays trade foreign-key integrity for schema flexibility and single-read speed; typos create split actor identities.',
    misconceptions: {
      a: 'JSONB arrays have no 2-element limit.',
      b: '`id int PRIMARY KEY` continues to enforce uniqueness.',
      d: 'JSONB does not encrypt values.',
    },
  },
];

export const ASSIGNMENT_RUBRIC: RubricCriterion[] = [
  {
    id: 'schema',
    title: 'Schema & Identity',
    maxPoints: 25,
    description: 'Defines stable ID (PRIMARY KEY / OID) plus structured nested director and cast types.',
  },
  {
    id: 'query',
    title: 'Path & Actor Search Query',
    maxPoints: 25,
    description: 'Uses valid JSON path extraction (->>, #>>) and an actor search (@> or ?) over cast.',
  },
  {
    id: 'result',
    title: 'Verified Result & Index',
    maxPoints: 25,
    description: 'Includes realistic query output rows and references GIN indexing / EXPLAIN behavior.',
  },
  {
    id: 'tradeoff',
    title: 'Workload Trade-off Defense',
    maxPoints: 25,
    description: 'Justifies embedding vs referencing using read, write, integrity, and schema-change costs.',
  },
];

export const SAMPLE_SUBMISSIONS: SampleSubmission[] = [
  {
    id: 'sub_maya',
    studentName: 'Maya Lin (Sample Peer A)',
    approach: 'Hybrid PostgreSQL JSONB + GIN',
    schemaCode: `CREATE TABLE film(
  id int PRIMARY KEY,
  doc jsonb NOT NULL
);
CREATE INDEX idx_film_gin ON film USING GIN (doc jsonb_path_ops);`,
    queryCode: `SELECT doc->>'title' AS title,
       doc#>>'{director,name}' AS director
FROM film
WHERE doc @> '{"cast":["Amy Adams"]}';`,
    resultOutput: `| title           | director         |
| Arrival         | Denis Villeneuve |
| Her             | Spike Jonze      |
| American Hustle | David O. Russell |`,
    tradeoffDefense:
      'Because our catalog is read-heavy (film pages + actor filters), embedding director and cast in JSONB avoids 3-way joins on every render. A GIN index with jsonb_path_ops accelerates @> actor containment queries. The trade-off is write amplification if a director changes their name across multiple films, and lack of foreign-key enforcement on actor spelling—which we mitigate with canonical IDs or app validation.',
    instructorScores: { schema: 24, query: 25, result: 24, tradeoff: 24 },
    instructorNote: 'Strong workload-driven defense: names both the GIN acceleration and the exact integrity/update downsides.',
  },
  {
    id: 'sub_tariq',
    studentName: 'Tariq Hassan (Sample Peer B)',
    approach: 'JSONB without index or trade-off analysis',
    schemaCode: `CREATE TABLE film(id int PRIMARY KEY, doc jsonb);`,
    queryCode: `SELECT doc->>'title' AS title FROM film;`,
    resultOutput: `Arrival`,
    tradeoffDefense: 'JSONB is modern and faster than SQL tables for everything so we should always use it.',
    instructorScores: { schema: 20, query: 12, result: 12, tradeoff: 8 },
    instructorNote:
      'Schema works, but the query misses nested director extraction and actor filtering, there is no GIN index discussion, and the defense overgeneralizes without naming write/integrity costs.',
  },
];
