# Object-Relational Databases (ORDBMS) — Interactive Lab

![ORDBMS Lab — Phase 1 Schema Decision Simulator](https://lh3.googleusercontent.com/gg-dl/AHiVA1ldnVXzouN2D94wPG2TAYfWeGWqkLy4rXD6qzI5KfB_XaaIy2ClqS1HL93AJIg8YJUSy5Unm6WLLZEjx90XAYqFf7DcTCjIGTVSXSJfq0rQOstX64S-5DHGb8n3EWU0jet8D219idrg-vFCX1VtEwoYurCP4KyvcV8JTc3iahmK3BKOPg)

An interactive, browser-based 90-minute university course module built around an **Ask, Predict, Verify** active-learning loop. Using a Campus Directory running case, learners explore how modern databases combine strict relational tables ("Passports") with flexible semi-structured `JSONB` attributes ("Backpacks"), inspect physical index behavior, and defend architectural trade-offs.

**Live Module:** [ordbms-interactive-course-module.ai.studio](https://ordbms-interactive-course-module.ai.studio/)

## What it is

Pure relational schemas often drown in sparse `NULL` columns when entities carry specialized attributes, while pure document stores sacrifice strict referential integrity and constraints. **ORDBMS Lab** bridges this gap in a zero-setup browser environment:

* **Hands-on Mental Models:** Introduces the **Passport + Backpack** schema dilemma to clarify which attributes belong in typed SQL columns versus flexible `JSONB` fields.
* **Simulated PostgreSQL 16 + JSONB Engine:** Lets learners write and execute hybrid SQL queries (`->>`, `@>`), build `GIN` indexes, and observe query plans shift from `Seq Scan` to `Bitmap Index Scan` in real time.
* **Self-Contained Deliverables:** Guides students from initial schema classification to a graded, exportable lab submission without requiring local database installations or Docker.

## The learning journey

The module unfolds across **six progressive phases**, designed to fit a standard 90-minute lecture-lab session:

1. **Analogy (Schema Decision Simulator):** Classify 5 campus building attributes (`id`, `name`, `opening_hours`, `biosafety_level`, `vegan_options`) into SQL columns or `JSONB` keys while watching the `CREATE TABLE` DDL assemble live.
2. **Architecture (Hybrid Engine Internals):** Trace a hybrid query across four stages—*Client Operation → Logical Model → Physical Layout → Query Result*—to inspect ACID transaction boundaries and dual B-Tree + GIN indexing.
3. **SQL Sandbox (In-Browser Playground):** Run 5 guided presets on the `building` table, compare `EXPLAIN` plans before and after adding a `GIN` index, and inspect live table rows alongside nested JSON payloads.
4. **Check (Misconception Diagnoser):** Solve two real-world engineering scenarios covering foreign-key integrity (`REFERENCES`) and `GIN` index write amplification with instant diagnostic feedback.
5. **Challenge (Extend the Campus Directory):** Insert a 4th custom campus building (e.g., *Sports Complex* with `olympic_pool` and `climbing_wall_meters`), verify it with a containment query (`@>`), write a 3-sentence trade-off justification, and export a formatted `.txt` submission.
6. **Rubric (Interactive Self-Assessment):** Rate mastery across three 3-point competencies (*Hybrid Schema Design*, *Query & GIN Indexing Mechanics*, and *Trade-Off Justification*) for a 9-point readiness score.

### Live Module Preview

| Phase 2 · Hybrid Engine Internals | Phase 3 · SQL & JSONB Playground |
| :---: | :---: |
| ![Phase 2 Architecture Flow](https://lh3.googleusercontent.com/gg-dl/AHiVA1k2JESz6nG1UfkqcSbXNdbXSUk939VcKNlmSgsOzmn3rc7jeCqcp2WagTny0q-GGfZV7sN4A3bQgmn3IrrtLlLGR7FsSxSm4EMpc23OHcJfTnCF9uZINLqNo1pq1PH_yJ-6Ujo0RFqBMxLsBdSEoMW4_Y_zzf2JNNor70r-iSCjpk3ZuA) | ![Phase 3 SQL Sandbox](https://lh3.googleusercontent.com/gg-dl/AHiVA1lp-ssLUwtnLhBFq87NmEWiVPdgPTxw3CoR8e8TBocnVzAbSfghunMrWkf3ondDsC2N9Uap6XvYa-8DlH-S8xQ-b-ixhwUm9yYRM33MK7TQuxjJCj-L2v3PC7FB9-rZ96zQ9XrnZCkg150rNrj4rlZeWx0t5I5OlFItRFx3cvN6YuY0Fw) |
| **Phase 4 · Knowledge Check** | **Phase 6 · Mastery Rubric** |
| ![Phase 4 Knowledge Check](https://lh3.googleusercontent.com/gg-dl/AHiVA1lrNZ8bGiIPq1q1ZVoXIXmFzG4y4gy6pmZQ4Sxrs0kyGWbzcxdw7Gnesdhlk623hV3XQKNI4Yr4eL1dx5mIeZf684Jt8bXSE_kMEXxYwiZh1BSlAO_j1ENTWYApi1UEr7-1rjfvAutdDyhZ0k_Gfh4Eg-wVqCsVbaoCi6QghajfNuadhQ) | ![Phase 6 Self-Assessment Rubric](https://lh3.googleusercontent.com/gg-dl/AHiVA1k4S1mIMCEDjhcUzVVkagKMG0qWvgGb9OkNP4X412EU6eWgVGzlYmEvQ9FudKaRo49wSVUNWO0lLt24AFJ_UMsAbCdogW4O2rZ8e5SwxzChnjX_UJtdmYsOTIKyqrfYvD7aE1fpRsdEO-vpkat8xLegAplBVVuO0ZC0VuArSNtqzDLGpQ) |

## A tour of the platform

### For students

* **Zero Setup:** Everything runs directly in the browser—no PostgreSQL server, DB Fiddle account, or CLI configuration needed.
* **Predict Before Running:** Every `EXPLAIN` and scenario step prompts you to form an architectural hypothesis before verifying the execution plan.
* **1-Click Lab Export:** Phase 5 automatically compiles your `INSERT` statement, verification query, JSON result, and 3-sentence justification into a downloadable `.txt` report ready for grading.

![Phase 5 Student Challenge and Export](https://lh3.googleusercontent.com/gg-dl/AHiVA1l5pZ91KPdKngTyO3NayKTgoVP1K6Px8ThgLc2DK6m5gRw4M2bC_LrCkK_rjAGqacuYXfq25uwtyhutw3ynARZ_6soasU1Set-tcDvpOIZ3DT5mN0pbIosTcW-7S0JLTsF4vE5Tlds1PZRe2OGFsVcUu_NuB4izuzEsHglwx0LrlPPzWQ)

### For teachers

* **Structured 90-Minute Pacing:** Built-in phase navigation and live completion tracking (`0 of 6 phases completed`, `Progress %`) keep workshops aligned from concept introduction to final assessment.
* **Built-In Misconception Catcher:** Phase 4 surfaces common student pitfalls—such as hiding foreign keys inside `JSONB` or over-indexing high-velocity write tables—before students write their final defense.
* **Standardized 9-Point Rubric:** Phase 6 gives students transparent criteria aligned with course learning outcomes.

### On a phone

* Responsive card layouts, touch-friendly attribute toggles, and collapsible inspection panels allow students to review concepts, complete the Knowledge Check, and reference the rubric on mobile devices during lectures.

## How to use it

### Try both sides in two minutes

1. Open [**ordbms-interactive-course-module.ai.studio**](https://ordbms-interactive-course-module.ai.studio/).
2. In **1. Analogy**, click **Show Optimal Model** to see how `id` and `name` anchor the relational Passport while variable facility quirks live in `details JSONB`.
3. Jump to **3. SQL Sandbox**, run **Preset 3 (`EXPLAIN` Before Index)**, run **Preset 4 (Create GIN Index)**, and re-run **Preset 5 (`EXPLAIN` After Index)** to observe the planner optimization.

### As a student

Work sequentially through **Phases 1 to 6**. In **Phase 5**, define your custom 4th building, run your verification query, complete your 3-sentence trade-off justification (validated live by the sentence counter), and click **Download .txt** to submit your work.

### As a teacher

Project **Phases 1 and 2** during the conceptual mini-lecture to discuss workload trade-offs (*read latency, write amplification, integrity, and schema-change cost*), then transition students to self-paced work through **Phases 3–6** for the remainder of the 90-minute block.

### No account needed

The module requires no sign-up, login, or cloud database credentials. All state runs locally in the browser session, and **Reset Engine** / **Restart Full Module** buttons let learners start fresh anytime.

## Database design

The running **Campus Directory** case models university buildings using a hybrid PostgreSQL table that separates universal invariants from sparse, facility-specific metadata:

```sql
CREATE TABLE building (
  id INT PRIMARY KEY,
  name TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- GIN index to accelerate JSONB containment (@>) lookups
CREATE INDEX idx_building_details_gin
  ON building USING GIN (details);
```

| Layer | Column / Key | Purpose & Trade-Off |
| :--- | :--- | :--- |
| **Relational Passport** | `id`, `name` | Enforces `PRIMARY KEY` and `NOT NULL` invariants across 100% of rows; fast B-Tree lookups and joins. |
| **JSONB Backpack** | `hours`, `accessible`, `biosafety_level`, `vegan_options`, `olympic_pool` | Absorbs sparse, evolving attributes per building without `ALTER TABLE` migrations or `NULL`-heavy schemas; trades slightly higher write/index overhead for schema agility. |

## Under the hood

* **Simulated PostgreSQL 16 Execution Engine:** Parses DDL/DML statements (`CREATE TABLE`, `INSERT INTO`, `CREATE INDEX ... USING GIN`), JSONB extraction (`->>`), and containment predicates (`@>`), dynamically updating table state and simulated `EXPLAIN` query plans (`Seq Scan` vs. `Bitmap Index Scan`).
* **Interactive State & Validation:** Tracks phase completion, validates sentence counts in the student justification editor, and generates deterministic plain-text lab reports on the client side.
* **Modern Web Stack:** Built with React, TypeScript, and Tailwind CSS for fast, zero-backend browser execution in Google AI Studio.

## Run it locally

If you export the source code from Google AI Studio to run or customize it locally:

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev
```

Open the local URL printed in your terminal (typically `http://localhost:5173` or `http://localhost:3000`).

## Project structure

```text
ordbms-interactive-course-module/
├── index.html                  # Entry HTML and font/style imports
├── package.json                # Dependencies and build scripts
├── README.md                   # Course module documentation
└── src/
    ├── App.tsx                 # Main 6-phase navigation, progress bar, and layout shell
    ├── components/
    │   ├── Phase1Analogy.tsx   # Passport + Backpack simulator & live DDL preview
    │   ├── Phase2Arch.tsx      # 4-stage execution & storage flow inspector
    │   ├── Phase3Sandbox.tsx   # SQL & JSONB editor, presets, EXPLAIN, and table state
    │   ├── Phase4Check.tsx     # Interactive scenario quiz & misconception diagnoser
    │   ├── Phase5Challenge.tsx # 4th building builder, verification query & .txt export
    │   └── Phase6Rubric.tsx    # Interactive 9-point self-assessment rubric
    └── engine/
        └── pgSimulator.ts      # In-browser PostgreSQL 16 + JSONB/GIN query simulator
```