# Ledger Lab

Ledger Lab is a focused 90-minute interactive lesson on database transactions and recovery, built with HTML, CSS, JavaScript, Node.js, Express, and MySQL 8. Its account balances and transfer history are stored in MySQL using InnoDB transactions.

## What the demo shows

- Account rows read from MySQL and refreshed after every transfer.
- A committed money transfer that updates both balances and inserts one transfer history row.
- An intentional mid-transaction error that demonstrates MySQL rollback: the debit is undone and no history row is committed.
- The combined account balance invariant.
- A paced lesson home with learning outcomes, a 90-minute agenda, and class timer.
- A recovery walkthrough where students predict the outcome before exploring analysis, redo, and undo. It is explicitly labeled as a concept simulation, not a real crash test.
- A four-question knowledge check with feedback and a submission checklist with downloadable presentation notes.
- Projector view for presenting the lesson.

The app demonstrates a real database transaction. The recovery section is an explanation; it does not crash the server or inspect MySQL's internal recovery logs.

## Tech stack

- Front end: HTML, CSS, vanilla JavaScript
- Server/API: Node.js and Express
- Database: MySQL 8 with InnoDB
- Database driver: mysql2

## Run locally

1. Install Node.js 20 or later and MySQL 8 on your laptop. Start the MySQL server.
2. In MySQL Workbench, open `schema.sql` and run the complete script. It creates `ledger_lab`, the two tables, and the starting accounts.
3. Create a local database user (or use an existing local MySQL user) and grant it access to this project database. For example, run this in MySQL Workbench as an administrator, replacing the password:

   ```sql
   CREATE USER IF NOT EXISTS 'ledger_app'@'localhost' IDENTIFIED BY 'choose_a_local_password';
   GRANT SELECT, INSERT, UPDATE ON ledger_lab.* TO 'ledger_app'@'localhost';
   FLUSH PRIVILEGES;
   ```

4. Copy `.env.example` to `.env` and set the database user and password. Keep `.env` private; it is excluded from Git.
5. In the project folder, run:

   ```sh
   npm install
   npm start
   ```

6. Open [http://localhost:3000](http://localhost:3000).

On the development laptop where this project was prepared, MySQL 8.4 is installed, the schema and sample rows are initialized, and private local credentials are saved in `.local-mysql-credentials.txt`. That file and `.env` are excluded from Git. Use the local credentials file when connecting through MySQL Workbench; never upload it.

## Show the instructor the data

1. In MySQL Workbench, run:

   ```sql
   USE ledger_lab;
   SELECT * FROM accounts ORDER BY id;
   SELECT * FROM transfers ORDER BY id DESC;
   ```

2. In Ledger Lab, make a committed transfer. Run the same queries again in Workbench and show the changed balances and inserted transfer row.
3. Click **Fail after debit (rollback)**. The app deliberately raises an error after the debit, rolls back the transaction, and refreshes from MySQL. Run the queries again to show the unchanged account rows and transfer history.

## Database transaction behavior

For each transfer the server locks both account rows with `SELECT ... FOR UPDATE`, verifies funds, debits the sender, credits the receiver, inserts a transfer record, and commits. Any failure before commit rolls back the entire transaction.

## Deployment

This local project needs a reachable MySQL server and server-side database credentials. Do not put database passwords in front-end JavaScript or commit `.env`. For a public Vercel deployment, configure a hosted MySQL database and move these endpoints into Vercel Functions with the connection values stored as Vercel environment variables. The Vercel deployment is a separate setup step from running this local version.
