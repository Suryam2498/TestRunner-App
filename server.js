/**
 * QA Test Runner — Enterprise Backend (v2)
 * PostgreSQL persistence + parallel queue + Slack/Email/Webhook notifications
 * Start: node server.js  |  URL: http://localhost:3333
 */

require('dotenv').config();

const express       = require('express');
const { spawn }     = require('child_process');
const path          = require('path');
const crypto        = require('crypto');
const os            = require('os');
const db            = require('./db');
const queue         = require('./queue');
const { notifyAll } = require('./notifications');

const NPX  = os.platform() === 'win32' ? 'npx.cmd' : 'npx';
const app  = express();
const PORT = parseInt(process.env.PORT || '3333');
const SPEC_DIR = __dirname;

// Module registry
const MODULES = {
  'Complaint Registration (V1)': {
    file: 'V1-complaint-registration.spec.ts',
    description: 'SC number search, Registration Form, all tabs, SLA display, negative validation',
    totalTests: 16,
  },
  'Without SC Registration (V2)': {
    file: 'V2-without-sc-registration.spec.ts',
    description: 'New complaint without SC — cascade dropdowns, complaint number capture',
    totalTests: 14,
  },
  'Complaint Type Config': {
    file: 'ComplaintTypConfig.spec.ts',
    description: 'CRUD — Create / Update / Delete / Search / E2E lifecycle for Complaint Types',
    totalTests: 19,
  },
  'Status Workflow Config': {
    file: 'StatusWorkflow.spec.ts',
    description: 'CRUD — Create / Update / Delete / Search / E2E lifecycle for Status records',
    totalTests: 15,
  },
};

// Environment registry — credentials come from .env
const ENVIRONMENTS = {
  Stage: { baseUrl: process.env.STAGE_BASE_URL || 'https://stage.mpower.in', ready: true },
  Dev:   { baseUrl: process.env.DEV_BASE_URL   || 'https://dev.mpower.in',   ready: !!(process.env.DEV_USERNAME)  },
  Prod:  { baseUrl: process.env.PROD_BASE_URL  || 'https://prod.mpower.in',  ready: !!(process.env.PROD_USERNAME) },
};

function getEnvCreds(environment) {
  const map = {
    Stage: { username: process.env.STAGE_USERNAME || 'test', password: process.env.STAGE_PASSWORD || 'Product@321#' },
    Dev:   { username: process.env.DEV_USERNAME   || '',     password: process.env.DEV_PASSWORD   || '' },
    Prod:  { username: process.env.PROD_USERNAME  || '',     password: process.env.PROD_PASSWORD  || '' },
  };
  return map[environment] || { username: '', password: '' };
}

// SSE client registry and live log buffers
const sseClients  = new Map(); // runId -> res
const liveBuffers = new Map(); // runId -> line[]

// Helpers
function sendSSE(runId, event, data) {
  const client = sseClients.get(runId);
  if (client) client.write('event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n');
}

const ANSI_RE = /\x1b\[[0-9;]*[A-Za-z]|\x1b\][^\x07]*\x07|\r/g;
function stripAnsi(str) { return str.replace(ANSI_RE, ''); }

function parseResults(output) {
  const passed  = parseInt((output.match(/(\d+)\s+passed/)  || [])[1] || '0');
  const failed  = parseInt((output.match(/(\d+)\s+failed/)  || [])[1] || '0');
  const skipped = parseInt((output.match(/(\d+)\s+skipped/) || [])[1] || '0');
  return { passed, failed, skipped, total: passed + failed + skipped };
}

// Core executor: runs one spec file, streams output to SSE + DB
async function executeRun({ runId, environment, moduleName, specFile, isHeaded, scNumber, triggeredBy }) {
  const buf = [];
  liveBuffers.set(runId, buf);

  async function pushLine(text, type) {
    const line = { type, text, ts: Date.now() };
    buf.push(line);
    sendSSE(runId, 'output', line);
    db.appendLog(runId, type, text, line.ts).catch(() => {});
  }

  const envCfg = ENVIRONMENTS[environment];
  const creds  = getEnvCreds(environment);
  const spawnEnv = Object.assign({}, process.env, {
    TEST_ENV:      environment,
    BASE_URL:      envCfg.baseUrl,
    TEST_USERNAME: creds.username,
    TEST_PASSWORD: creds.password,
    FORCE_COLOR:   '0',
    PWDEBUG:       '',
  });
  if (scNumber) spawnEnv.SC_NUMBER = scNumber;

  const args = ['playwright', 'test', specFile, '--reporter=dot'];
  if (isHeaded) args.push('--headed');

  console.log('>> [' + runId + '] ' + environment + ' | ' + moduleName + ' | headed=' + isHeaded + ' | by=' + (triggeredBy || 'manual'));

  const proc = spawn(NPX, args, { cwd: SPEC_DIR, env: spawnEnv, shell: true, stdio: ['ignore', 'pipe', 'pipe'] });

  proc.stdout.on('data', function(d) { var t = stripAnsi(d.toString('utf8')); if (t.trim()) pushLine(t, 'stdout'); });
  proc.stderr.on('data', function(d) { var t = stripAnsi(d.toString('utf8')); if (t.trim()) pushLine(t, 'stderr'); });

  await new Promise(function(resolve) {
    proc.on('close', async function(code) {
      var status     = code === 0 ? 'passed' : 'failed';
      var finishedAt = new Date().toISOString();
      var fullOutput = buf.map(function(l) { return l.text; }).join('');
      var parsed     = parseResults(fullOutput);

      var runRow   = await db.getRun(runId);
      var started  = runRow ? new Date(runRow.started_at) : new Date();
      var duration = Math.round((new Date(finishedAt) - started) / 1000);

      await db.updateRun(runId, { status: status, passed: parsed.passed, failed: parsed.failed, skipped: parsed.skipped, total: parsed.total, duration: duration, finished_at: finishedAt });

      console.log('OK [' + runId + '] ' + status + ' | ' + parsed.passed + 'p ' + parsed.failed + 'f ' + duration + 's');
      sendSSE(runId, 'complete', { status: status, passed: parsed.passed, failed: parsed.failed, skipped: parsed.skipped, total: parsed.total, duration: duration });

      var fullRun = await db.getRun(runId).catch(function() { return null; });
      if (fullRun) notifyAll(fullRun).catch(function(e) { console.error('Notify error:', e.message); });

      liveBuffers.delete(runId);
      setTimeout(function() {
        var c = sseClients.get(runId);
        if (c) { c.end(); sseClients.delete(runId); }
      }, 3000);
      resolve();
    });

    proc.on('error', async function(err) {
      await pushLine('\nProcess error: ' + err.message + '\n', 'stderr');
      await db.updateRun(runId, { status: 'error', finished_at: new Date().toISOString() }).catch(function() {});
      sendSSE(runId, 'complete', { status: 'error', error: err.message });
      liveBuffers.delete(runId);
      resolve();
    });
  });
}

// Shared run creation (used by /api/run and /api/trigger)
async function createAndEnqueueRun({ environment, moduleName, headed, scNumber, triggeredBy, triggerSource }) {
  if (!MODULES[moduleName])        throw Object.assign(new Error('Unknown module: "' + moduleName + '"'), { status: 400 });
  if (!ENVIRONMENTS[environment])  throw Object.assign(new Error('Unknown environment: "' + environment + '"'), { status: 400 });
  if (!ENVIRONMENTS[environment].ready) throw Object.assign(new Error('"' + environment + '" environment is not configured. Add credentials to .env.'), { status: 400 });
  if (queue.getStatus().pendingCount >= 20) throw Object.assign(new Error('Queue is full. Try again later.'), { status: 429 });

  var runId    = crypto.randomBytes(4).toString('hex').toUpperCase();
  var specFile = MODULES[moduleName].file;
  var isHeaded = headed === 'Yes';

  await db.createRun({ run_id: runId, environment: environment, module: moduleName, spec_file: specFile, headed: isHeaded, triggered_by: triggeredBy || 'manual', trigger_source: triggerSource || null });

  queue.enqueue({ runId: runId, run: function() { return executeRun({ runId: runId, environment: environment, moduleName: moduleName, specFile: specFile, isHeaded: isHeaded, scNumber: scNumber, triggeredBy: triggeredBy }); } });

  var qStatus   = queue.getStatus();
  var isPending = queue.isPending(runId);

  return { runId: runId, message: isPending ? 'Queued at position ' + qStatus.pendingCount : 'Test run started', queued: isPending, queuePos: isPending ? qStatus.pendingCount : 0, activeCount: qStatus.activeCount };
}

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// POST /api/run
app.post('/api/run', async function(req, res) {
  var body = req.body;
  try {
    var result = await createAndEnqueueRun({ environment: body.environment, moduleName: body.module, headed: body.headed, scNumber: body.scNumber, triggeredBy: 'manual' });
    res.json(result);
  } catch (err) { res.status(err.status || 500).json({ error: err.message }); }
});

// POST /api/trigger — inbound CI/CD webhook
app.post('/api/trigger', async function(req, res) {
  var apiKey = process.env.API_KEY;
  if (apiKey && req.headers['x-api-key'] !== apiKey) {
    return res.status(401).json({ error: 'Unauthorized — invalid or missing x-api-key header' });
  }
  var body         = req.body;
  var triggerSource = req.headers['x-trigger-source'] || req.headers['user-agent'] || 'unknown';
  try {
    var result = await createAndEnqueueRun({ environment: body.environment, moduleName: body.module, headed: body.headed || 'No', scNumber: body.scNumber || '', triggeredBy: 'webhook', triggerSource: triggerSource });
    res.json(result);
  } catch (err) { res.status(err.status || 500).json({ error: err.message }); }
});

// DELETE /api/queue/:runId — cancel a queued run
app.delete('/api/queue/:runId', async function(req, res) {
  var runId     = req.params.runId;
  var cancelled = queue.cancel(runId);
  if (cancelled) {
    await db.updateRun(runId, { status: 'cancelled', finished_at: new Date().toISOString() }).catch(function() {});
    res.json({ message: 'Run ' + runId + ' cancelled' });
  } else {
    res.status(404).json({ error: 'Run ' + runId + ' not found in queue' });
  }
});

// GET /api/stream/:runId — SSE live output
app.get('/api/stream/:runId', async function(req, res) {
  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection',    'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders();

  var runId  = req.params.runId;
  sseClients.set(runId, res);

  var liveBuf = liveBuffers.get(runId);
  if (liveBuf) {
    liveBuf.forEach(function(line) { res.write('event: output\ndata: ' + JSON.stringify(line) + '\n\n'); });
  } else {
    try {
      var run  = await db.getRun(runId);
      var logs = await db.getRunLogs(runId);
      if (run) {
        logs.forEach(function(l) { res.write('event: output\ndata: ' + JSON.stringify({ type: l.type, text: l.text, ts: l.ts }) + '\n\n'); });
        if (run.status !== 'running') {
          res.write('event: complete\ndata: ' + JSON.stringify({ status: run.status, passed: run.passed, failed: run.failed, skipped: run.skipped, total: run.total, duration: run.duration }) + '\n\n');
        }
      }
    } catch (e) { /* run not found */ }
  }
  req.on('close', function() { sseClients.delete(runId); });
});

// GET /api/modules
app.get('/api/modules', function(req, res) { res.json(MODULES); });

// GET /api/runs
app.get('/api/runs', async function(req, res) {
  try {
    var q      = req.query;
    var limit  = parseInt(q.limit  || '100');
    var offset = parseInt(q.offset || '0');
    var rows   = await db.getRuns({ environment: q.env, module: q.module, status: q.status, limit: limit, offset: offset });
    var total  = await db.countRuns({ environment: q.env, module: q.module, status: q.status });
    res.json({ runs: rows, total: total, limit: limit, offset: offset });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/runs/:runId
app.get('/api/runs/:runId', async function(req, res) {
  try {
    var run = await db.getRun(req.params.runId);
    if (!run) return res.status(404).json({ error: 'Run not found' });
    var logs = await db.getRunLogs(req.params.runId);
    res.json(Object.assign({}, run, { outputLines: logs }));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/stats
app.get('/api/stats', async function(req, res) {
  try {
    var stats       = await db.getStats();
    var trend       = await db.getTrend(30);
    var moduleStats = await db.getModuleStats();
    res.json({ stats: stats, trend: trend, moduleStats: moduleStats });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/queue
app.get('/api/queue', function(req, res) { res.json(queue.getStatus()); });

// GET /api/health
app.get('/api/health', async function(req, res) {
  var dbOk = true;
  try { await db.pool.query('SELECT 1'); } catch (e) { dbOk = false; }
  res.json({
    status:       dbOk ? 'ok' : 'degraded',
    version:      '2.0.0',
    db:           dbOk ? 'connected' : 'disconnected',
    queue:        queue.getStatus(),
    environments: Object.keys(ENVIRONMENTS).reduce(function(acc, k) {
      acc[k] = { ready: ENVIRONMENTS[k].ready, baseUrl: ENVIRONMENTS[k].baseUrl };
      return acc;
    }, {}),
  });
});

// Start
async function start() {
  await db.init();
  app.listen(PORT, function() {
    var notifs = ['SLACK_WEBHOOK_URL','SMTP_HOST','WEBHOOK_URL'].map(function(k,i) {
      return process.env[k] ? ['Slack','Email','Webhook'][i] : null;
    }).filter(Boolean).join(', ') || 'none configured';
    console.log('\n QA Test Runner v2  ->  http://localhost:' + PORT);
    console.log(' Max parallel workers : ' + queue.getStatus().maxConcurrent);
    console.log(' Notifications        : ' + notifs + '\n');
  });
}

start().catch(function(err) {
  console.error('Fatal startup error:', err.message || String(err));
  process.exit(1);
});
