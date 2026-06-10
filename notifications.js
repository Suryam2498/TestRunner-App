/**
 * notifications.js — Slack, Email (SMTP), and outbound CI/CD webhook alerts
 *
 * All channels are opt-in via .env.  If the required env var is absent,
 * the channel is silently skipped.
 *
 * Usage:
 *   const { notifyAll } = require('./notifications');
 *   await notifyAll(runRow);          // fires all configured channels
 */

require('dotenv').config();

const nodemailer = require('nodemailer');
const http       = require('http');
const https      = require('https');

// ─────────────────────────────────────────────────────────────────────────────
// Internal HTTP POST helper
// ─────────────────────────────────────────────────────────────────────────────
function postJSON(url, payload) {
  return new Promise((resolve, reject) => {
    let parsed;
    try { parsed = new URL(url); } catch { return reject(new Error(`Invalid URL: ${url}`)); }

    const body    = JSON.stringify(payload);
    const options = {
      hostname: parsed.hostname,
      port:     parsed.port || (parsed.protocol === 'https:' ? '443' : '80'),
      path:     parsed.pathname + parsed.search,
      method:   'POST',
      headers:  {
        'Content-Type':   'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const mod = parsed.protocol === 'https:' ? https : http;
    const req = mod.request(options, (res) => {
      res.resume(); // drain
      if (res.statusCode >= 400) {
        return reject(new Error(`HTTP ${res.statusCode} from ${parsed.hostname}`));
      }
      resolve();
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Formatters
// ─────────────────────────────────────────────────────────────────────────────
function icon(run)  { return run.status === 'passed' ? '✅' : run.status === 'failed' ? '❌' : '⚠️'; }
function color(run) { return run.status === 'passed' ? '#22c55e' : '#ef4444'; }
function dur(run)   { const s = run.duration || 0; return s < 60 ? `${s}s` : `${Math.floor(s/60)}m ${s%60}s`; }

// ─────────────────────────────────────────────────────────────────────────────
// Slack
// ─────────────────────────────────────────────────────────────────────────────
async function notifySlack(run) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) return;

  const payload = {
    attachments: [
      {
        color: color(run),
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*${icon(run)} QA Run ${run.status.toUpperCase()}* — \`${run.run_id}\``,
            },
          },
          {
            type: 'section',
            fields: [
              { type: 'mrkdwn', text: `*Module*\n${run.module}` },
              { type: 'mrkdwn', text: `*Environment*\n${run.environment}` },
              { type: 'mrkdwn', text: `*Passed*\n${run.passed ?? 0}` },
              { type: 'mrkdwn', text: `*Failed*\n${run.failed ?? 0}` },
              { type: 'mrkdwn', text: `*Total*\n${run.total ?? 0}` },
              { type: 'mrkdwn', text: `*Duration*\n${dur(run)}` },
            ],
          },
          {
            type: 'context',
            elements: [
              {
                type: 'mrkdwn',
                text: `Triggered by: *${run.triggered_by || 'manual'}* | Started: ${new Date(run.started_at).toUTCString()}`,
              },
            ],
          },
        ],
      },
    ],
  };

  await postJSON(webhookUrl, payload);
  console.log(`📣 Slack notified [${run.run_id}]`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Email (SMTP via nodemailer)
// ─────────────────────────────────────────────────────────────────────────────
async function notifyEmail(run) {
  const host = process.env.SMTP_HOST;
  const to   = process.env.NOTIFY_EMAIL_TO;
  if (!host || !to) return;

  const transporter = nodemailer.createTransport({
    host,
    port:   parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const subject = `${icon(run)} QA Run ${run.status.toUpperCase()} — ${run.module} [${run.environment}] — ${run.run_id}`;

  const rows = [
    ['Run ID',      `<code>${run.run_id}</code>`],
    ['Module',      run.module],
    ['Environment', run.environment],
    ['Status',      `<b style="color:${color(run)}">${run.status.toUpperCase()}</b>`],
    ['Passed',      `<span style="color:#22c55e">${run.passed ?? 0}</span>`],
    ['Failed',      `<span style="color:#ef4444">${run.failed ?? 0}</span>`],
    ['Total',       run.total ?? 0],
    ['Duration',    dur(run)],
    ['Triggered by', run.triggered_by || 'manual'],
    ['Started at',  new Date(run.started_at).toUTCString()],
  ].map(([k, v]) =>
    `<tr><td style="padding:8px 12px;border:1px solid #e5e7eb;font-weight:600;background:#f9fafb;width:140px">${k}</td>` +
    `<td style="padding:8px 12px;border:1px solid #e5e7eb;font-family:monospace">${v}</td></tr>`
  ).join('');

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto">
      <div style="background:${color(run)};padding:20px 24px;border-radius:8px 8px 0 0">
        <h2 style="color:#fff;margin:0;font-size:18px">${icon(run)} QA Run ${run.status.toUpperCase()}</h2>
      </div>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-top:none">${rows}</table>
      <p style="color:#6b7280;font-size:12px;margin-top:16px">mPower CIS — QA Test Automation Runner</p>
    </div>
  `;

  await transporter.sendMail({
    from:    process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });

  console.log(`📧 Email sent [${run.run_id}] → ${to}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Outbound CI/CD webhook
// ─────────────────────────────────────────────────────────────────────────────
async function notifyWebhook(run) {
  const url = process.env.WEBHOOK_URL;
  if (!url) return;

  await postJSON(url, {
    event:          'run.complete',
    run_id:         run.run_id,
    module:         run.module,
    environment:    run.environment,
    status:         run.status,
    passed:         run.passed  ?? 0,
    failed:         run.failed  ?? 0,
    skipped:        run.skipped ?? 0,
    total:          run.total   ?? 0,
    duration:       run.duration ?? 0,
    headed:         run.headed   ?? false,
    triggered_by:   run.triggered_by || 'manual',
    trigger_source: run.trigger_source || null,
    started_at:     run.started_at,
    finished_at:    run.finished_at,
  });

  console.log(`🔗 Outbound webhook fired [${run.run_id}]`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Send all configured channels (errors are caught per channel)
// ─────────────────────────────────────────────────────────────────────────────
async function notifyAll(run) {
  const results = await Promise.allSettled([
    notifySlack(run),
    notifyEmail(run),
    notifyWebhook(run),
  ]);

  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      const channel = ['Slack', 'Email', 'Webhook'][i];
      console.error(`Notification error [${channel}]:`, r.reason?.message || r.reason);
    }
  });
}

module.exports = { notifyAll, notifySlack, notifyEmail, notifyWebhook };
