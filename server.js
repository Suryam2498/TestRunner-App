/**
 * QA Test Runner — Backend Server
 * Runs Playwright specs on demand and streams output to the frontend via SSE.
 *
 * Start: node server.js  (or npm start)
 * URL:   http://localhost:3333
 */

const express  = require('express');
const { spawn, execSync } = require('child_process');
const path     = require('path');
const crypto   = require('crypto');
const os       = require('os');

// On Windows use npx.cmd; on Mac/Linux use npx
const NPX = os.platform() === 'win32' ? 'npx.cmd' : 'npx';

const app  = express();
const PORT = 3333;

// ── Spec files live in the same folder as server.js ──────────────────────────
const SPEC_DIR = __dirname;

// ── Module → spec file mapping ────────────────────────────────────────────────
const MODULES = {
  'Complaint Registration (V1)': {
    file:        'V1-complaint-registration.spec.ts',
    description: 'SC number search, Registration Form, all tabs, SLA display, negative validation',
    totalTests:  16,
  },
  'Without SC Registration (V2)': {
    file:        'V2-without-sc-registration.spec.ts',
    description: 'New complaint without SC — cascade dropdowns, complaint number capture',
    totalTests:  14,
  },
  'Complaint Type Config': {
    file:        'ComplaintTypConfig.spec.ts',
    description: 'CRUD — Create / Update / Delete / Search / E2E lifecycle for Complaint Types',
    totalTests:  19,
  },
  'Status Workflow Config': {
    file:        'StatusWorkflow.spec.ts',
    description: 'CRUD — Create / Update / Delete / Search / E2E lifecycle for Status records',
    totalTests:  15,
  },
};

// ── Environment config (URL + credentials) ────────────────────────────────────
// Dev and Prod are placeholders — fill in credentials when available.
const ENVIRONMENTS = {
  Stage: {
    baseUrl:  'https://stage.mpower.in',
    username: 'test',
    password: 'Product@321#',
    ready:    true,
  },
  Dev: {
    baseUrl:  'https://dev.mpower.in',
    username: '',          // TODO: add credentials
    password: '',
    ready:    false,       // will be blocked at run time
  },
  Prod: {
    baseUrl:  'https://prod.mpower.in',
    username: '',          // TODO: add credentials
    password: '',
    ready:    false,
  },
};

// ── In-memory results store (persists for the lifetime of the server process) ─
const runs = [];
let   activeRun = null;

// ── SSE client registry ───────────────────────────────────────────────────────
const sseClients = new Map(); // runId → res

// ─────────────────────────────────────────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function sendSSE(runId, event, data) {
  const client = sseClients.get(runId);
  if (client) {
    client.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }
}

// Strip all ANSI escape codes (colours, cursor movement, clear-line, etc.)
// eslint-disable-next-line no-control-regex
const ANSI_RE = /\x1b\[[0-9;]*[A-Za-z]|\x1b\][^\x07]*\x07|\r/g;
function stripAnsi(str) { return str.replace(ANSI_RE, ''); }

function parseResults(output) {
  const passed  = parseInt(output.match(/(\d+)\s+passed/)?.[1]  || '0');
  const failed  = parseInt(output.match(/(\d+)\s+failed/)?.[1]  || '0');
  const skipped = parseInt(output.match(/(\d+)\s+skipped/)?.[1] || '0');
  return { passed, failed, skipped, total: passed + failed + skipped };
}

// ─────────────────────────────────────────────────────────────────────────────
// API: stream live output
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/stream/:runId', (req, res) => {
  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection',    'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders();

  const { runId } = req.params;
  sseClients.set(runId, res);

  // Send buffered output for reconnects
  const run = runs.find(r => r.runId === runId);
  if (run) {
    run.outputLines.forEach(line =>
      res.write(`event: output\ndata: ${JSON.stringify(line)}\n\n`)
    );
    if (run.status !== 'running') {
      res.write(`event: complete\ndata: ${JSON.stringify(run)}\n\n`);
    }
  }

  req.on('close', () => sseClients.delete(runId));
});

// ─────────────────────────────────────────────────────────────────────────────
// API: get all module metadata
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/modules', (req, res) => res.json(MODULES));

// ─────────────────────────────────────────────────────────────────────────────
// API: get run history
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/runs', (req, res) => {
  // Strip bulky outputLines for the summary list
  const summary = runs.map(({ outputLines, ...r }) => r);
  res.json(summary);
});

// ─────────────────────────────────────────────────────────────────────────────
// API: get single run (with output)
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/runs/:runId', (req, res) => {
  const run = runs.find(r => r.runId === req.params.runId);
  run ? res.json(run) : res.status(404).json({ error: 'Run not found' });
});

// ─────────────────────────────────────────────────────────────────────────────
// API: start a test run
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/run', (req, res) => {
  if (activeRun) {
    return res.status(409).json({ error: 'A test run is already in progress. Please wait.' });
  }

  const { environment, module: moduleName, headed, scNumber } = req.body;

  if (!MODULES[moduleName]) {
    return res.status(400).json({ error: `Unknown module: "${moduleName}"` });
  }
  if (!ENVIRONMENTS[environment]) {
    return res.status(400).json({ error: `Unknown environment: "${environment}"` });
  }
  if (!ENVIRONMENTS[environment].ready) {
    return res.status(400).json({ error: `"${environment}" environment is not configured yet. Credentials are missing — only Stage is available right now.` });
  }

  const runId    = crypto.randomBytes(4).toString('hex').toUpperCase();
  const specFile = MODULES[moduleName].file;
  const isHeaded = headed === 'Yes';

  const run = {
    runId,
    environment,
    module:     moduleName,
    specFile,
    headed:     isHeaded,
    startTime:  new Date().toISOString(),
    endTime:    null,
    status:     'running',
    passed:     0,
    failed:     0,
    skipped:    0,
    total:      0,
    duration:   0,
    outputLines: [],
  };

  activeRun = run;
  runs.unshift(run);

  res.json({ runId, message: 'Test run started' });

  // ── Spawn Playwright ──────────────────────────────────────────────────────
  // dot reporter = minimal output (. per pass, F per fail, no cursor-movement codes)
  // Full detail is in the Playwright HTML report (npx playwright show-report)
  const playwrightArgs = ['playwright', 'test', specFile, '--reporter=dot'];
  if (isHeaded) playwrightArgs.push('--headed');

  const envCfg = ENVIRONMENTS[environment];
  const env = {
    ...process.env,
    TEST_ENV:      environment,
    BASE_URL:      envCfg.baseUrl,
    TEST_USERNAME: envCfg.username,
    TEST_PASSWORD: envCfg.password,
    FORCE_COLOR:   '0',
    PWDEBUG:       '',
    // SC_NUMBER — only set if provided (spec has its own default fallback)
    ...(scNumber ? { SC_NUMBER: scNumber } : {}),
  };

  console.log(`\n▶ [${runId}] ${environment} | ${moduleName} | headed=${isHeaded}`);
  console.log(`  spec file : ${specFile}`);
  console.log(`  cwd       : ${SPEC_DIR}`);
  console.log(`  npx bin   : ${NPX}`);
  console.log(`  SC_NUMBER : ${scNumber || '(using spec default)'}`);
  console.log(`  cmd       : ${NPX} ${playwrightArgs.join(' ')}\n`);

  // npx.cmd requires shell:true on Windows (.cmd files can't run without cmd.exe)
  const proc = spawn(NPX, playwrightArgs, {
    cwd:   SPEC_DIR,
    env,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const pushLine = (text, type) => {
    const line = { type, text, ts: Date.now() };
    run.outputLines.push(line);
    sendSSE(runId, 'output', line);
  };

  proc.stdout.on('data', d => {
    const text = stripAnsi(d.toString('utf8'));
    if (text.trim()) pushLine(text, 'stdout');
  });
  proc.stderr.on('data', d => {
    const text = stripAnsi(d.toString('utf8'));
    if (text.trim()) pushLine(text, 'stderr');
  });

  proc.on('close', code => {
    run.endTime   = new Date().toISOString();
    run.status    = code === 0 ? 'passed' : 'failed';
    run.duration  = Math.round((new Date(run.endTime) - new Date(run.startTime)) / 1000);

    const fullOutput = run.outputLines.map(l => l.text).join('');
    const parsed     = parseResults(fullOutput);
    Object.assign(run, parsed);

    activeRun = null;

    console.log(`✔ [${runId}] Done — ${run.status} | ${run.passed}p ${run.failed}f ${run.duration}s`);
    sendSSE(runId, 'complete', {
      status:   run.status,
      passed:   run.passed,
      failed:   run.failed,
      skipped:  run.skipped,
      total:    run.total,
      duration: run.duration,
    });

    setTimeout(() => {
      const c = sseClients.get(runId);
      if (c) { c.end(); sseClients.delete(runId); }
    }, 3000);
  });

  proc.on('error', err => {
    pushLine(`\nERROR: ${err.message}\n`, 'stderr');
    run.status   = 'error';
    run.endTime  = new Date().toISOString();
    run.duration = Math.round((new Date(run.endTime) - new Date(run.startTime)) / 1000);
    activeRun = null;
    sendSSE(runId, 'complete', { status: 'error', error: err.message });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// API: server health
// ─────────────────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({
  status:       'ok',
  activeRun:    activeRun ? { runId: activeRun.runId, module: activeRun.module } : null,
  totalRuns:    runs.length,
  specDir:      SPEC_DIR,
  environments: Object.fromEntries(
    Object.entries(ENVIRONMENTS).map(([k, v]) => [k, { ready: v.ready, baseUrl: v.baseUrl }])
  ),
}));

// ─────────────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════════╗`);
  console.log(`║  🧪  QA Test Runner  →  localhost:${PORT}  ║`);
  console.log(`║  Spec dir: ${path.basename(SPEC_DIR).padEnd(30)}║`);
  console.log(`╚══════════════════════════════════════════╝\n`);
});
