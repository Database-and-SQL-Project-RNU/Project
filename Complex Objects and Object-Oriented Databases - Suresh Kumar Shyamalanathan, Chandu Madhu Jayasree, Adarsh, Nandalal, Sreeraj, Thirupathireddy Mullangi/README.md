# Complex Objects & Object-Oriented Databases

Interactive 90-minute course module and in-browser PostgreSQL JSONB + ODMG OQL workbench built with React, TypeScript, Tailwind CSS, and Express.

## Features
- **5-Stage Learning Flow (`01/08`–`08/08`)**: Warm-up, 8-segment reader, interactive 8-hotspot architecture diagram, model comparison matrix, 4 browser labs, quiz, auto-checked deliverable, peer review calibration, weighted grade report, and printable certificate.
- **Browser SQL/JSONB & OQL Engine**: Create tables, insert nested director/cast objects, run path queries (`->>`, `#>>`), filter actors (`@>`, `?`), add `GIN` indexes, and inspect `EXPLAIN` plans with zero setup.
- **Cross-PC Login & Sign Up Sync**: Express backend (`server.ts`) with salted `scrypt` password hashing, signed Bearer session tokens, and per-account progress syncing.
- **Open SQL Playground & 90-Min Lesson Plan**: Live classroom timer, keyboard shortcuts (`Space`, `←`, `→`, `P`), and Projector View.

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
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Environment Variables:** `NODE_ENV=production` and a random `SESSION_SECRET`.
  
Live Site : https://complex-objects-oodb-course.onrender.com/


## Team Members

Suresh Kumar Shyamalanathan,
Chandu Madhu Jayasree,
Adarsh,
Nandalal,
Sreeraj,
Thirupathireddy Mullangi.


