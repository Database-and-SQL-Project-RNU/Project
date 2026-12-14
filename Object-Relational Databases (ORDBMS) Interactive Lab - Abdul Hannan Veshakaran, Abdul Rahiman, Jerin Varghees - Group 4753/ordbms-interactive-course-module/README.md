# Object-Relational Databases (ORDBMS) — Interactive Course Module

Interactive 90-minute course module and in-browser PostgreSQL `JSONB` + `GIN` index workbench built with React, TypeScript, Tailwind CSS, and Express.

## Features
- **6-Phase Active Learning Flow (`Ask, Predict, Verify`)**:
  1. **Analogy (`Passport + Backpack`)**: Interactive Schema Decision Simulator classifying relational invariants vs. flexible `JSONB` attributes.
  2. **Architecture**: Execution & storage pipeline from Client Operation to Logical Model, Physical Layout (`B-Tree + GIN`), and Projected Tuple Stream.
  3. **SQL Sandbox**: In-browser PostgreSQL 16 + `JSONB` playground (`->>`, `@>`, `CREATE INDEX ... USING GIN`, and `EXPLAIN` plan inspection).
  4. **Knowledge Check**: Real-world engineering misconception diagnoser covering foreign keys and GIN write amplification.
  5. **Hands-On Challenge**: Extend the Campus Directory with custom `JSONB` attributes, verify with a hybrid query, and export a 3-sentence trade-off justification.
  6. **Self-Assessment Rubric**: 9-point mastery evaluation across Hybrid Schema Design, Query & GIN Indexing Mechanics, and Trade-Off Justification.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Start

```bash
npm install
npm run build
NODE_ENV=production npm start
```

## Public Hosting (GitHub + Render)
1. Push this repository to GitHub (`.gitignore` excludes `node_modules/`, `dist/`, `data/`, and `.env*`).
2. Create a **New Web Service** on [Render](https://render.com) connected to your GitHub repo (`render.yaml` is preconfigured), or set:
   - **Build Command:** `npm install --include=dev --legacy-peer-deps && npm run build`
   - **Start Command:** `npm start`
   - **Environment Variables:** `NODE_ENV=production` and a random `SESSION_SECRET`.

Live Module: https://ordbms-interactive-course-module.ai.studio/
