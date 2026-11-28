<div align="center">

<img src="docs/media/hero.gif" width="620" alt="The animated replica set from the course landing page: a write replicates to Riga, Tallinn and Vilnius, the network splits, Tallinn wins an election and Riga's unreplicated write is rolled back">

# NoSQL, NewSQL and Distributed Architectures

**An interactive course platform: explain the model, build a working example in the browser, and defend the trade-offs.**

**Group 4750** · Rufi Aliyev · Yusuf Ozdemir · Renas Alp · Ahmet Genc · Halil Berk Aki

<a href="https://nosql-course.vercel.app"><img alt="Open the live course at nosql-course.vercel.app" src="https://img.shields.io/badge/Open%20the%20live%20course-nosql--course.vercel.app-F5B840?style=for-the-badge&labelColor=0F3B34"></a>
<a href="docs/presentation/NoSQL-Course-Presentation.pdf"><img alt="Presentation, 30 slides, PDF" src="https://img.shields.io/badge/Presentation-30%20slides%20PDF-8EDDBF?style=for-the-badge&labelColor=0F3B34"></a>

<img alt="React 19" src="https://img.shields.io/badge/React-19-0F3B34?style=flat-square&logo=react&logoColor=8EDDBF">
<img alt="Vite" src="https://img.shields.io/badge/Vite-8-0F3B34?style=flat-square&logo=vite&logoColor=8EDDBF">
<img alt="Node.js" src="https://img.shields.io/badge/Node.js-22%2B-0F3B34?style=flat-square&logo=nodedotjs&logoColor=8EDDBF">
<img alt="Express 5" src="https://img.shields.io/badge/Express-5-0F3B34?style=flat-square&logo=express&logoColor=8EDDBF">
<img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Neon-0F3B34?style=flat-square&logo=postgresql&logoColor=8EDDBF">
<img alt="Vercel" src="https://img.shields.io/badge/Hosted%20on-Vercel-0F3B34?style=flat-square&logo=vercel&logoColor=8EDDBF">

</div>

<br>

| **Project** | **NoSQL, NewSQL and Distributed Architectures: an interactive course platform** |
|---|---|
| **Group** | 4750 |
| **Members** | Rufi Aliyev · Yusuf Ozdemir · Renas Alp · Ahmet Genc · Halil Berk Aki |
| **Live site** | **https://nosql-course.vercel.app** |
| **Presentation** | [30 slides as PDF](docs/presentation/NoSQL-Course-Presentation.pdf) |
| **Source** | This folder: React front end, Express API, PostgreSQL database |

**Contents** ·
[What it is](#what-it-is) ·
[The learning journey](#the-learning-journey) ·
[Tour](#a-tour-of-the-platform) ·
[How to use it](#how-to-use-it) ·
[Database design](#database-design) ·
[Under the hood](#under-the-hood) ·
[Run it locally](#run-it-locally) ·
[Project structure](#project-structure)

---

## What it is

Our brief was **one interactive 90-minute lesson** on NoSQL, NewSQL and distributed architectures. We built it as **Module 1 of an eight-module online course**, complete with every activity, and designed Modules 2 to 8 around it.

A student does not just read about distributed databases. They type real commands into a MongoDB shell in the page, cut the network between three cities and watch a primary step down, choose a shard key and see a hot shard appear, then defend their design in an assignment that classmates review. A teacher sees the whole class, opens stages, grades with a rubric and runs the live session from one page.

> **The running case.** A small shop chain keeps one inventory in **Riga, Tallinn and Vilnius**. Students insert three products, query low stock, restock Tea, choose a shard key, and explain what happens to the stock count when the network between the cities fails.

| **8** | **1** | **15** | **5** | **0** |
|:---:|:---:|:---:|:---:|:---:|
| modules designed | module built in full | activities in Module 1 | browser labs | things to install |

---

## The learning journey

Module 1 runs in five stages. Each stage opens when the one before it is finished, or when the teacher opens it for the whole class. The server enforces this, so a student cannot skip ahead by editing the page. Inside a stage, activities can be done in any order, and every segment follows **Ask · Predict · Verify**.

```mermaid
flowchart LR
    A["<b>1 · Begin</b><br/>The corner shop problem<br/>Warm-up questions"] --> B["<b>2 · Learn</b><br/>2 lectures with questions inside<br/>8 reading chapters<br/>Interactive cluster diagram"]
    B --> C["<b>3 · Practise</b><br/>Lab 1 MongoDB shell<br/>Lab 2 shard keys<br/>Lab 3 replicas · Lab 4 quorums<br/>Lab 5 two-phase commit"]
    C --> D["<b>4 · Check and apply</b><br/>Server-graded quiz<br/>Assignment · Peer review<br/>Class discussion"]
    D --> E["<b>5 · Reflect</b><br/>Takeaways<br/>Self-assessment<br/>Certificate"]
```

| Learning outcome | How it is assessed |
|---|---|
| **Compare** key-value, document and column-family models for a workload | Quiz with explanations |
| **Build** a document collection in a browser shell and read an explain plan | Lab 1 checkpoints |
| **Design** a shard key using cardinality, frequency, monotonicity and isolation | Lab 2 and the assignment |
| **Predict** replica lag, stale reads and failover during a partition | Labs 3 and 4, quiz |
| **Evaluate** two-phase commit against eventual consistency and NewSQL | Lab 5 and the discussion |
| **Defend** a schema, query, result and trade-off, and assess peers | Assignment and peer review |

---

## A tour of the platform

Every image below is a real screenshot of the course, taken from a demo class of six students at different stages.

### For students

<table>
<tr>
<td width="50%" valign="top"><img src="docs/screens/01-course-home.png" alt="Course home with progress, grades, badges and the next activity"><br><b>Course home.</b> Progress, grades so far, badges and one obvious next step.</td>
<td width="50%" valign="top"><img src="docs/screens/02-module-stages.png" alt="Module 1 page with the five stages and locked activities"><br><b>Module page.</b> The five stages, with ticks for finished work and locks ahead.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/screens/03-lecture.png" alt="Lecture 1.2 playing: sharding across three shards"><br><b>Video lectures.</b> Animated explainers with captions that stop and ask questions.</td>
<td width="50%" valign="top"><img src="docs/screens/04-interactive-diagram.png" alt="Interactive diagram of a sharded cluster with nine hotspots"><br><b>Interactive diagram.</b> Nine hotspots that follow one query down to the disk.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/screens/05-lab-shell.png" alt="Browser MongoDB shell showing find, updateOne and Tea's new stock of 13"><br><b>Lab 1: a real shell.</b> insertMany, find, updateOne and explain, nothing to install.</td>
<td width="50%" valign="top"><img src="docs/screens/06-quiz-feedback.png" alt="Quiz question with feedback naming the misconception"><br><b>Quiz.</b> Drawn and graded on the server. Wrong answers name the misconception.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/screens/15-labs.png" alt="Labs 2 to 5: replica partition, quorum ring, shard map and two-phase commit"><br><b>Labs 2 to 5.</b> Cut the network between cities, tune quorums, create a hot shard on purpose and crash a two-phase commit coordinator. Each lab asks for a prediction first.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/screens/07-grades.png" alt="Grade report: labs, quiz, assignment and peer review, total 95 out of 100"><br><b>Grade report.</b> Labs 40%, quiz 30%, assignment 20%, peer review 10%.</td>
<td width="50%" valign="top"><img src="docs/screens/08-badges.png" alt="Eight earned badges"><br><b>Badges.</b> One per lab, plus quiz, peer review and module complete.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/screens/09-certificate.png" alt="Certificate of completion with a verification code"><br><b>Certificate.</b> Issued automatically, with a verification code.</td>
<td width="50%" valign="top"><img src="docs/screens/14-playground.png" alt="Playground with sample datasets and a MongoDB shell"><br><b>Playground.</b> A shell with sample datasets, open to everyone.</td>
</tr>
</table>

### For teachers

<table>
<tr>
<td width="50%" valign="top"><img src="docs/screens/10-teacher-signup.png" alt="Sign-up page with the Teacher option selected"><br><b>Teacher sign-up.</b> Anyone can create a teacher account and run their own classes.</td>
<td width="50%" valign="top"><img src="docs/screens/11-class-dashboard.png" alt="Class dashboard with join code, averages and where students stop"><br><b>Class dashboard.</b> A private join code, class averages and where students stop.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/screens/12-grading.png" alt="Grading a submission with the rubric panel"><br><b>Grading.</b> The submission and the rubric side by side, prefilled from the auto-check.</td>
<td width="50%" valign="top"><img src="docs/screens/13-lesson-plan.png" alt="Lesson plan with the running class timer and stage switches"><br><b>Live class.</b> A 90-minute timer for the eight lesson segments, and stage switches.</td>
</tr>
</table>

### On a phone

<img src="docs/screens/16-phones.png" alt="Four phone screens: landing page, the animated partition, Module 1 and the teacher class page">

---

## How to use it

### Try both sides in two minutes

1. Open **https://nosql-course.vercel.app** and choose **Create account**, then **Teacher**. You can also go straight to [`/signup?as=teacher`](https://nosql-course.vercel.app/signup?as=teacher).
2. On the teacher dashboard, type a class name and press **Create class**. Copy the join code, for example `BPL9-E7T6`.
3. Open a **private window**, choose **Create account**, keep **Student** selected and paste the code. You land in Module 1 as a student of that class.
4. Do a few activities as the student, then switch back to the teacher window: the student is in the class list with their progress.

### As a student

| Step | What to do |
|---|---|
| **Join** | Sign up with your teacher's class code. You can join more classes later from the account menu. Progress is kept per class. |
| **Begin** | Read the corner shop problem and answer the three warm-up questions. |
| **Learn** | Watch both lectures (questions appear inside), open every reading chapter and click every hotspot on the cluster diagram. |
| **Practise** | Work through the five labs. Each one asks for a prediction, then checkpoints tick themselves as you reach them. |
| **Check and apply** | Take the quiz (10 questions, pass at 70%, retake any time), submit the assignment, review three classmates and post in the discussion. |
| **Reflect** | Read the takeaways and rate your confidence on each outcome. Your certificate and badges appear on your progress page. |

Progress saves to your account automatically and follows you to any device. If the connection drops, changes are retried when it returns.

### As a teacher

| Task | Where |
|---|---|
| Create a class and share its private join code | Teacher dashboard. Codes can be regenerated at any time. |
| See every student, their stage, quiz, submission and grade | Class page, **Students** tab, with a chart of where students stop |
| Open a stage for the whole class during a live session | Class page, **Stages** tab, or the **Lesson plan** page |
| Grade an assignment against the rubric and leave feedback | Class page, **Submissions** tab |
| Export grades | Class page, **Export CSV** |
| Run the 90-minute class with a timer and projector mode | **Lesson plan**. Keys: <kbd>Space</kbd> start or pause, <kbd>←</kbd> <kbd>→</kbd> segments, <kbd>P</kbd> projector |
| See the course exactly as students do | **Preview the course**, with everything unlocked and nothing saved |

### No account needed

The **Playground** (a MongoDB shell with sample datasets) and the **Lesson plan** are open to everyone. The course also links to [DB AI MongoDB Playground](https://play.db-ai.dev/) and [DB Fiddle](https://dbfiddle.uk/) for real databases.

---

## Database design

The platform stores everything in **PostgreSQL**. Ten tables hold accounts, classes and every piece of student work. Migrations in [`server/migrations`](server/migrations) run automatically when the server starts.

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "signs in with"
    USERS ||--o{ CLASSES : teaches
    USERS ||--o{ ENROLLMENTS : joins
    CLASSES ||--o{ ENROLLMENTS : has
    USERS ||--o{ PROGRESS : "has, per class"
    CLASSES ||--o{ PROGRESS : tracks
    USERS ||--o{ QUIZ_ATTEMPTS : takes
    CLASSES ||--o{ QUIZ_ATTEMPTS : scopes
    USERS ||--o{ SUBMISSIONS : submits
    CLASSES ||--o{ SUBMISSIONS : collects
    USERS ||--o{ REVIEW_ASSIGNMENTS : reviews
    SUBMISSIONS ||--o{ REVIEW_ASSIGNMENTS : "is reviewed in"
    USERS ||--o{ POSTS : writes
    CLASSES ||--o{ POSTS : hosts
    POSTS ||--o{ POSTS : "replies to"
    USERS ||--o{ POST_LIKES : gives
    POSTS ||--o{ POST_LIKES : receives

    USERS {
        uuid id PK
        text email UK "unique, case-insensitive"
        text name
        text password_hash "scrypt"
        text role "student, teacher or admin"
        uuid current_class_id FK
    }
    SESSIONS {
        text token_hash PK "SHA-256 of the cookie token"
        uuid user_id FK
        timestamptz expires_at
    }
    CLASSES {
        uuid id PK
        text name
        uuid teacher_id FK
        text join_code UK "private, regenerable"
        jsonb stage_overrides "stages opened by the teacher"
        boolean archived
    }
    ENROLLMENTS {
        uuid class_id PK, FK
        uuid user_id PK, FK
        timestamptz joined_at
    }
    PROGRESS {
        uuid user_id PK, FK
        uuid class_id PK, FK
        jsonb state "one learner document per class"
    }
    QUIZ_ATTEMPTS {
        uuid id PK
        uuid user_id FK
        uuid class_id FK
        jsonb questions "drawn on the server"
        jsonb answers
        int score
    }
    SUBMISSIONS {
        uuid id PK
        uuid class_id FK
        uuid user_id FK
        jsonb fields
        int auto_score
        int teacher_score
        text status "submitted, graded or withdrawn"
    }
    REVIEW_ASSIGNMENTS {
        uuid id PK
        uuid reviewer_id FK
        uuid submission_id FK "or a sample"
        jsonb scores
        int accuracy
    }
    POSTS {
        uuid id PK
        uuid class_id FK
        uuid author_id FK
        uuid parent_id FK "one level of replies"
        text body
    }
    POST_LIKES {
        uuid post_id PK, FK
        uuid user_id PK, FK
    }
```

**A relational core with document columns, on purpose.** Accounts, classes, enrolments and grades are relational, with foreign keys, unique constraints and check constraints, because they need integrity. Each student's progress is a single **JSONB document** per class (`progress.state`), because it is read and written as one unit and its shape grows with the course. That is the same workload-driven modelling decision the course teaches.

---

## Under the hood

| Layer | Built with |
|---|---|
| **Front end** | React 19, Vite, React Router, Zustand and Motion, with a custom design system |
| **API** | Node.js and Express 5, Zod validation, Helmet security headers, rate limits |
| **Database** | PostgreSQL (Neon in production), SQL migrations applied on start |
| **Hosting** | Vercel: the app from the CDN, the API as one serverless function |
| **Tests** | 15 API integration tests, plus end-to-end browser runs of the whole class journey |

```mermaid
flowchart LR
    U["Student or teacher<br/>in a browser"] -- "pages and assets" --> CDN["Vercel CDN<br/>React app"]
    U -- "JSON /api/*" --> F["Vercel Function<br/>Express 5 API"]
    F -- "SQL" --> DB[("Neon<br/>PostgreSQL")]
```

**What the server enforces**

- **Passwords** are hashed with scrypt. **Sessions** are random tokens in httpOnly cookies, and only a SHA-256 of each token is stored.
- **Stage locks and completion rules** are checked on the server. "Done" needs evidence: 90% of a lecture watched, every lab checkpoint, a passed quiz.
- **The quiz** is drawn and graded on the server, so correct answers never reach the browser early.
- **Teachers** only ever see their own classes. **Join codes** are never sent to students.
- **Every change** must be a JSON request, which blocks cross-site form posts. Login, sign-up and password routes are **rate-limited**.

---

## Run it locally

Requirements: **Node.js 22.12 or newer**. You do not need to install PostgreSQL: the dev script downloads and runs an embedded one.

```bash
cd "NoSQL Course - Rufi Aliyev, Yusuf Ozdemir, Renas Alp, Ahmet Genc, Halil Berk Aki - Group 4750"
npm install
cp .env.example .env     # set ADMIN_EMAIL to the email you will sign up with
npm run dev              # PostgreSQL on :5433, API on :3001, app on :5173
```

Open http://localhost:5173 and sign up with your `ADMIN_EMAIL` to become the admin teacher. `npm test` runs the API tests against the local database.

**Deploy your own copy:** import this repository on Vercel with **Root Directory** set to `NoSQL Course - Rufi Aliyev, Yusuf Ozdemir, Renas Alp, Ahmet Genc, Halil Berk Aki - Group 4750`, add a Neon database from the Storage tab (variable prefix `DATABASE`), set `ADMIN_EMAIL`, then redeploy. The full steps, environment variables and the Render alternative are in the [developer guide](docs/DEVELOPMENT.md).

---

## Project structure

```text
NoSQL Course - Rufi Aliyev, Yusuf Ozdemir, Renas Alp, Ahmet Genc, Halil Berk Aki - Group 4750/
├── api/index.js           Vercel entry: runs the Express API as one function
├── server/
│   ├── index.js           Express app: security headers, rate limits, /api
│   ├── db.js              PostgreSQL pool, transactions, migration runner
│   ├── migrations/        SQL schema (the tables above)
│   ├── auth.js            passwords, sessions, access control
│   ├── learner.js         evidence and canonical progress per student
│   ├── routes/            auth, classes, progress and quiz, work, teacher
│   └── data/quiz.js       quiz bank (server only, never sent whole)
├── src/
│   ├── pages/             learner pages, labs, lectures, teacher dashboard
│   ├── components/        layout, hero diagram, shell, shared UI
│   ├── lib/               stage rules, sync, session and API client
│   └── data/course.js     course structure, outcomes, labs, badges, lesson plan
├── tests/                 API integration tests
├── docs/
│   ├── DEVELOPMENT.md     developer guide
│   ├── presentation/      the 30-slide presentation (PDF)
│   ├── screens/           screenshots used in this README
│   └── media/             the animated hero
├── vercel.json            Vercel build, routing and security headers
└── render.yaml            Render Blueprint (alternative host)
```

---

<div align="center">

**Group 4750**

Rufi Aliyev · Yusuf Ozdemir · Renas Alp · Ahmet Genc · Halil Berk Aki

<a href="https://nosql-course.vercel.app"><b>nosql-course.vercel.app</b></a> · <a href="docs/presentation/NoSQL-Course-Presentation.pdf">Presentation (PDF)</a> · <a href="docs/DEVELOPMENT.md">Developer guide</a>

<a href="docs/presentation/NoSQL-Course-Presentation.pdf"><img src="docs/screens/00-presentation-cover.png" width="560" alt="Cover of the project presentation"></a>

</div>
