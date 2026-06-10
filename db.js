/**
 * db.js — PostgreSQL persistence layer for QA Test Runner
 *
 * Tables:
 *   runs       — one row per test execution
 *   run_logs   — streaming output lines per run
 *
 * All public functions are async and throw on DB errors.
 */

require('dotenv').config();
const { Pool } = require('pg');

// ── Connection pool ───────────────────────────────────────────────────────────
// Neon (and most cloud providers) require SSL. We force rejectUnauthorized:false
// so self-signed / intermediate certs don't block the connection.
const dbUrl = process.env.DATABASE_URL;
const sslConfig = { rejectUnauthorized: false };

const pool = new Pool(
  dbUrl
    ? { connectionString: dbUrl, ssl: sslConfig }
    : {
        host:     process.env.PGHOST     || 'localhost',
        port:     parseInt(process.env.PGPORT || '5432'),
        database: process.env.PGDATABASE || 'qa_runner',
        user:     process.env.PGUSER     || 'postgres',
        password: process.env.PGPASSWORD || '',
        ssl:      process.env.PGSSL === 'true' ? sslConfig : false,
      }
);

pool.on('error', (err) => {
  console.error('PostgreSQL pool error:', err.message);
});

// ── Schema ────────────────────────────────────────────────────────────────────
const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS runs (
    run_id         TEXT        PRIMARY KEY,
    environment    TEXT        NOT NULL,
    module         TEXT        NOT NULL,
    spec_file      TEXT        NOT NULL,
    headed         BOOLEAN     DEFAULT false,
    status         TEXT        NOT NULL DEFAULT 'running',
    passed         INTEGER     DEFAULT 0,
    failed         INTEGER     DEFAULT 0,
    skipped        INTEGER     DEFAULT 0,
    total          INTEGER     DEFAULT 0,
    duration       INTEGER     DEFAULT 0,
    started_at     TIMESTAMPTZ DEFAULT NOW(),
    finished_at    TIMESTAMPTZ,
    triggered_by   TEXT        DEFAULT 'manual',
    trigger_source TEXT
  );

  CREATE TABLE IF NOT EXISTS run_logs (
    id      BIGSERIAL   PRIMARY KEY,
    run_id  TEXT        NOT NULL REFERENCES runs(run_id) ON DELETE CASCADE,
    type    TEXT        NOT NULL,
    text    TEXT        NOT NULL,
    ts      BIGINT      NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_run_logs_run_id   ON run_logs(run_id);
  CREATE INDEX IF NOT EXISTS idx_runs_started_at   ON runs(started_at DESC);
  CREATE INDEX IF NOT EXISTS idx_runs_environment  ON runs(environment);
  CREATE INDEX IF NOT EXISTS idx_runs_module       ON runs(module);
  CREATE INDEX IF NOT EXISTS idx_runs_status       ON runs(status);
`;

async function init() {
  try {
    await pool.query(SCHEMA_SQL);
    console.log('✔  PostgreSQL schema ready');
  } catch (err) {
    console.error('✖  DB schema init failed:');
    console.error('   code   :', err.code);
    console.error('   message:', err.message || String(err));
    console.error('   detail :', err.detail || '—');
    console.error('   hint   :', err.hint   || '—');
    throw err;
  }
}

// ── Writes ────────────────────────────────────────────────────────────────────

async function createRun({ run_id, environment, module, spec_file, headed, triggered_by, trigger_source }) {
  await pool.query(
    `INSERT INTO runs (run_id, environment, module, spec_file, headed, triggered_by, trigger_source)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [run_id, environment, module, spec_file, !!headed, triggered_by || 'manual', trigger_source || null]
  );
}

async function updateRun(run_id, updates) {
  const keys   = Object.keys(updates);
  const values = Object.values(updates);
  const set    = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
  await pool.query(`UPDATE runs SET ${set} WHERE run_id = $1`, [run_id, ...values]);
}

async function appendLog(run_id, type, text, ts) {
  await pool.query(
    `INSERT INTO run_logs (run_id, type, text, ts) VALUES ($1, $2, $3, $4)`,
    [run_id, type, text, ts]
  );
}

// ── Reads ─────────────────────────────────────────────────────────────────────

/**
 * List runs with optional filters. Returns newest first.
 */
async function getRuns({ environment, module, status, limit = 100, offset = 0 } = {}) {
  const conditions = [];
  const values     = [];
  let   idx        = 1;

  if (environment) { conditions.push(`environment = $${idx++}`); values.push(environment); }
  if (module)      { conditions.push(`module = $${idx++}`);      values.push(module); }
  if (status)      { conditions.push(`status = $${idx++}`);      values.push(status); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  values.push(parseInt(limit), parseInt(offset));

  const result = await pool.query(
    `SELECT * FROM runs ${where} ORDER BY started_at DESC LIMIT $${idx++} OFFSET $${idx++}`,
    values
  );
  return result.rows;
}

/**
 * Count runs matching optional filters.
 */
async function countRuns({ environment, module, status } = {}) {
  const conditions = [];
  const values     = [];
  let   idx        = 1;

  if (environment) { conditions.push(`environment = $${idx++}`); values.push(environment); }
  if (module)      { conditions.push(`module = $${idx++}`);      values.push(module); }
  if (status)      { conditions.push(`status = $${idx++}`);      values.push(status); }

  const where  = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(`SELECT COUNT(*) AS cnt FROM runs ${where}`, values);
  return parseInt(result.rows[0].cnt);
}

async function getRun(run_id) {
  const result = await pool.query(`SELECT * FROM runs WHERE run_id = $1`, [run_id]);
  return result.rows[0] || null;
}

async function getRunLogs(run_id) {
  const result = await pool.query(
    `SELECT type, text, ts FROM run_logs WHERE run_id = $1 ORDER BY ts ASC, id ASC`,
    [run_id]
  );
  return result.rows;
}

/**
 * Aggregate stats across all completed runs.
 */
async function getStats() {
  const result = await pool.query(`
    SELECT
      COUNT(*)                                          AS total_runs,
      COUNT(*) FILTER (WHERE status = 'passed')        AS passed_runs,
      COUNT(*) FILTER (WHERE status = 'failed')        AS failed_runs,
      COUNT(*) FILTER (WHERE status = 'error')         AS error_runs,
      COALESCE(ROUND(AVG(duration) FILTER (WHERE status IN ('passed','failed'))), 0) AS avg_duration,
      COALESCE(SUM(passed),  0)                        AS total_passed_tests,
      COALESCE(SUM(failed),  0)                        AS total_failed_tests
    FROM runs
  `);
  return result.rows[0];
}

/**
 * Daily pass/fail trend for the last N days.
 */
async function getTrend(days = 30) {
  const result = await pool.query(`
    SELECT
      DATE(started_at AT TIME ZONE 'UTC')              AS day,
      COUNT(*)                                         AS total,
      COUNT(*) FILTER (WHERE status = 'passed')        AS passed,
      COUNT(*) FILTER (WHERE status = 'failed')        AS failed
    FROM runs
    WHERE started_at > NOW() - ($1 || ' days')::INTERVAL
      AND status IN ('passed', 'failed')
    GROUP BY day
    ORDER BY day ASC
  `, [days]);
  return result.rows;
}

/**
 * Per-module stats: pass rate, run count, avg duration.
 */
async function getModuleStats() {
  const result = await pool.query(`
    SELECT
      module,
      COUNT(*)                                             AS total_runs,
      COUNT(*) FILTER (WHERE status = 'passed')            AS passed_runs,
      COALESCE(ROUND(
        100.0 * COUNT(*) FILTER (WHERE status = 'passed')
               / NULLIF(COUNT(*) FILTER (WHERE status IN ('passed','failed')), 0)
      ), 0)                                                AS pass_rate,
      COALESCE(ROUND(AVG(duration) FILTER (WHERE status IN ('passed','failed'))), 0) AS avg_duration
    FROM runs
    GROUP BY module
    ORDER BY total_runs DESC
  `);
  return result.rows;
}

module.exports = {
  pool,
  init,
  createRun,
  updateRun,
  appendLog,
  getRuns,
  countRuns,
  getRun,
  getRunLogs,
  getStats,
  getTrend,
  getModuleStats,
};
