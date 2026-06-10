/**
 * queue.js — Parallel job queue for test runs
 *
 * Allows up to MAX_WORKERS concurrent Playwright processes.
 * Additional runs are held in a FIFO queue until a slot opens.
 *
 * Usage:
 *   const queue = require('./queue');
 *   queue.enqueue({ runId: 'ABC1', run: () => executeRun(...) });
 *   queue.getStatus(); // → { active: [...], queued: [...], maxConcurrent: 4 }
 */

require('dotenv').config();

const MAX_CONCURRENT = parseInt(process.env.MAX_WORKERS || '4');

/** @type {{ runId: string, run: () => Promise<void>, queuedAt: Date }[]} */
const pending = [];

/** @type {Map<string, { runId: string, startedAt: Date }>} */
const active = new Map();

// ── Drain: start jobs up to the concurrency limit ────────────────────────────
function drain() {
  while (active.size < MAX_CONCURRENT && pending.length > 0) {
    const job = pending.shift();
    active.set(job.runId, { runId: job.runId, startedAt: new Date() });

    console.log(`⚡ Queue: starting ${job.runId}  (active=${active.size}/${MAX_CONCURRENT}, still queued=${pending.length})`);

    job.run()
      .catch(err => console.error(`Queue: job ${job.runId} threw:`, err.message))
      .finally(() => {
        active.delete(job.runId);
        console.log(`✔  Queue: finished ${job.runId}  (active=${active.size}/${MAX_CONCURRENT})`);
        drain(); // pick up next waiting job
      });
  }
}

/**
 * Add a job to the queue.
 * @param {{ runId: string, run: () => Promise<void> }} job
 */
function enqueue(job) {
  if (!job.runId || typeof job.run !== 'function') {
    throw new Error('queue.enqueue: job must have { runId, run }');
  }
  pending.push({ ...job, queuedAt: new Date() });
  drain();
}

/**
 * Current queue state (safe to expose via API).
 */
function getStatus() {
  return {
    active:         Array.from(active.values()).map(j => ({
                      runId:     j.runId,
                      startedAt: j.startedAt.toISOString(),
                    })),
    queued:         pending.map(j => ({
                      runId:    j.runId,
                      queuedAt: j.queuedAt.toISOString(),
                    })),
    maxConcurrent:  MAX_CONCURRENT,
    activeCount:    active.size,
    pendingCount:   pending.length,
  };
}

/** True if a runId is currently executing (not just queued). */
function isActive(runId) {
  return active.has(runId);
}

/** True if a runId is in the pending queue (not yet started). */
function isPending(runId) {
  return pending.some(j => j.runId === runId);
}

/** Cancel a queued (not yet started) run. Returns true if found and removed. */
function cancel(runId) {
  const idx = pending.findIndex(j => j.runId === runId);
  if (idx !== -1) {
    pending.splice(idx, 1);
    console.log(`🚫 Queue: cancelled queued run ${runId}`);
    return true;
  }
  return false;
}

module.exports = { enqueue, getStatus, isActive, isPending, cancel };
