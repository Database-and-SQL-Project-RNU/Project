require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = Number(process.env.PORT || 3000);
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'ledger_app',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ledger_lab',
  waitForConnections: true,
  connectionLimit: 8,
  queueLimit: 0,
  decimalNumbers: true,
  timezone: 'Z',
});

app.use(express.json({ limit: '20kb' }));
app.use(express.static(__dirname));

app.get('/api/health', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() AS databaseName, NOW(3) AS serverTime');
    res.json({ ok: true, database: rows[0].databaseName, serverTime: rows[0].serverTime });
  } catch (error) {
    res.status(503).json({ error: 'Cannot connect to MySQL. Check that the server is running and .env has valid connection settings.' });
  }
});

app.get('/api/state', async (_req, res) => {
  try {
    const [[accounts], [transfers], [counts], [clock]] = await Promise.all([
      pool.query('SELECT id, name, account_type AS type, balance, updated_at AS updatedAt FROM accounts ORDER BY id'),
      pool.query(`SELECT t.id, t.from_account_id AS fromId, t.to_account_id AS toId,
                         sender.name AS fromName, receiver.name AS toName, t.amount,
                         t.created_at AS createdAt
                  FROM transfers t
                  JOIN accounts sender ON sender.id = t.from_account_id
                  JOIN accounts receiver ON receiver.id = t.to_account_id
                  ORDER BY t.id DESC LIMIT 12`),
      pool.query('SELECT COUNT(*) AS transferCount FROM transfers'),
      pool.query('SELECT NOW(3) AS serverTime, DATABASE() AS databaseName'),
    ]);
    const totalBalance = accounts.reduce((sum, row) => sum + Number(row.balance), 0);
    res.json({ accounts, transfers, transferCount: Number(counts[0].transferCount), totalBalance, serverTime: clock[0].serverTime, database: clock[0].databaseName });
  } catch (error) {
    console.error('State query failed:', error.message);
    res.status(503).json({ error: 'Could not read the MySQL tables. Import schema.sql and check your database settings.' });
  }
});

app.post('/api/transfers', async (req, res) => {
  const fromId = Number(req.body?.fromId);
  const toId = Number(req.body?.toId);
  const amount = Number(req.body?.amount);
  const simulateFailure = req.body?.simulateFailure === true;
  if (!Number.isInteger(fromId) || !Number.isInteger(toId) || fromId < 1 || toId < 1 || fromId === toId) {
    return res.status(400).json({ error: 'Choose two different valid accounts.' });
  }
  if (!Number.isFinite(amount) || amount <= 0 || Math.round(amount * 100) !== amount * 100) {
    return res.status(400).json({ error: 'Enter an amount greater than zero with no more than two decimal places.' });
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [accounts] = await connection.execute(
      'SELECT id, name, balance FROM accounts WHERE id IN (?, ?) ORDER BY id FOR UPDATE',
      [fromId, toId],
    );
    if (accounts.length !== 2) throw new RequestError(404, 'One or both accounts do not exist.');
    const sender = accounts.find((account) => account.id === fromId);
    const receiver = accounts.find((account) => account.id === toId);
    if (Number(sender.balance) < amount) throw new RequestError(409, 'The sender does not have enough funds. MySQL made no changes.');

    const [debit] = await connection.execute(
      'UPDATE accounts SET balance = balance - ?, updated_at = NOW(3) WHERE id = ? AND balance >= ?',
      [amount, fromId, amount],
    );
    if (debit.affectedRows !== 1) throw new RequestError(409, 'The debit could not be applied. The transaction was rolled back.');

    // This intentional error proves that the database rolls back the earlier debit too.
    if (simulateFailure) throw new RequestError(409, 'Intentional demo failure after debit. MySQL rolled the debit back; the account rows are unchanged.');

    const [credit] = await connection.execute(
      'UPDATE accounts SET balance = balance + ?, updated_at = NOW(3) WHERE id = ?',
      [amount, toId],
    );
    if (credit.affectedRows !== 1) throw new RequestError(409, 'The credit could not be applied. The transaction was rolled back.');
    const [insert] = await connection.execute(
      'INSERT INTO transfers (from_account_id, to_account_id, amount, status) VALUES (?, ?, ?, \'COMMITTED\')',
      [fromId, toId, amount],
    );
    await connection.commit();
    res.status(201).json({ transferId: insert.insertId, fromName: sender.name, toName: receiver.name, amount, status: 'COMMITTED' });
  } catch (error) {
    await connection.rollback();
    if (error instanceof RequestError) return res.status(error.status).json({ error: error.message });
    console.error('Transfer failed:', error.message);
    res.status(500).json({ error: 'MySQL rejected the transfer. The transaction was rolled back.' });
  } finally {
    connection.release();
  }
});

app.get('/{*path}', (_req, res) => res.sendFile(`${__dirname}/index.html`));

app.listen(port, () => console.log(`Ledger Lab running at http://localhost:${port}`));

class RequestError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
