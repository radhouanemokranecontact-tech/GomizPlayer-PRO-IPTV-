'use strict';
/*
 * Recording scheduler. Entries live in store.data.schedules and survive restarts.
 * The clock and the start/stop functions are injected so the logic is testable.
 */
const crypto = require('crypto');
const fs = require('fs');

const MAX_ENTRIES = 200;
const MAX_DURATION_MS = 12 * 3600 * 1000;

/** Shared validation used by both the main process and the renderer-facing IPC. */
function validateScheduleInput(input, now = Date.now()) {
  const url = String((input && input.url) || '');
  if (!/^https?:\/\//i.test(url)) throw new Error('Invalid stream URL');
  const startAt = Number(input.startAt), endAt = Number(input.endAt);
  if (!Number.isFinite(startAt) || !Number.isFinite(endAt)) throw new Error('Invalid times');
  if (endAt <= startAt) throw new Error('End must be after start');
  if (endAt - startAt > MAX_DURATION_MS) throw new Error('Maximum duration is 12 hours');
  if (endAt <= now) throw new Error('Time is in the past');
  return {
    id: crypto.randomBytes(6).toString('hex'),
    name: String(input.name || 'Channel').slice(0, 120),
    url, headers: (input.headers && typeof input.headers === 'object') ? input.headers : {},
    key: String(input.key || '').slice(0, 80),
    startAt, endAt, state: 'scheduled', error: '', createdAt: now,
    actualStartAt: null, actualEndAt: null
  };
}

function fileIsUsable(file) {
  if (!file || typeof file !== 'string') return false;
  try {
    const st = fs.statSync(file);
    return st.isFile() && st.size > 0;
  } catch (_) { return false; }
}

class Scheduler {
  constructor({ load, save, startFn, stopFn, isActive, now, tickMs, onStateChange, onError }) {
    this.isActive = isActive || null;
    this.load = load; this.save = save; this.startFn = startFn; this.stopFn = stopFn;
    this.onStateChange = onStateChange || null;
    this.onError = onError || (() => {});
    this.now = now || (() => Date.now());
    this.tickMs = tickMs || 15000;
    this.timer = null; this.busy = false; this.activeId = null; this.generation = 0;
    this.inFlight = new Set(); // actions already started/stopped, independent of generation
  }

  list() { return (this.load() || []).slice().sort((a, b) => a.startAt - b.startAt); }

  add(input) {
    const entry = validateScheduleInput(input, this.now());
    const all = this.load() || [];
    if (all.filter((e) => e.state === 'scheduled' || e.state === 'recording' || e.state === 'queued').length >= MAX_ENTRIES) throw new Error('Too many schedules');
    all.push(entry); this.save(all);
    return entry;
  }

  async remove(id) {
    const all = this.load() || [];
    const e = all.find((x) => x.id === id);
    if (!e) return false;
    if (e.state === 'recording' && this.activeId === id) {
      // Await the async stop so a failure cannot become an unhandled rejection
      // and no ffmpeg process outlives a removed schedule.
      this.activeId = null;
      this.inFlight.add(id);
      try { await this.stopFn(e); } catch (_) {} finally { this.inFlight.delete(id); }
    }
    this.save(all.filter((x) => x.id !== id));
    this.wake();
    return true;
  }

  /** Dynamic delay: wake up close to the next start/end, otherwise tickMs. */
  nextTickDelay() {
    const now = this.now();
    let nearest = Infinity;
    for (const e of (this.load() || [])) {
      if (!['scheduled', 'recording', 'queued'].includes(e.state)) continue;
      // A queued entry cannot start while another recording owns the slot.
      if (this.activeId && e.state === 'queued') continue;
      if ((e.state === 'scheduled' || e.state === 'queued') && e.startAt <= now) return 250;
      for (const t of [e.startAt, e.endAt]) {
        const d = t - now;
        if (d >= 0 && d < nearest) nearest = d;
      }
    }
    if (nearest === Infinity) return this.tickMs;
    if (nearest <= 0) return 250;
    return Math.max(250, Math.min(this.tickMs, nearest));
  }

  /** One scheduling step. Safe to call repeatedly. */
  async tick() {
    if (this.busy) return;
    this.busy = true;
    const gen = this.generation || 0;
    const alive = () => this.generation === gen;
    try {
      const all = this.load() || []; let changed = false; const now = this.now();
      for (const e of all) {
        if (this.inFlight.has(e.id)) continue; // never duplicate an action already awaited
        if (e.state === 'recording') {
          const active = this.activeId === e.id && (!this.isActive || this.isActive(e));
          if (now < e.endAt && this.activeId === e.id && !active) {
            e.state = 'failed'; e.error = 'stopped-early'; e.actualEndAt = now; this.activeId = null; changed = true;
          } else if (now >= e.endAt) {
            if (!alive()) break;
            this.inFlight.add(e.id);
            let stopped = true;
            try { await this.stopFn(e); } catch (err) { stopped = false; e.error = 'stop-failed: ' + (err && err.message || err); }
            finally { this.inFlight.delete(e.id); }
            // Keep bookkeeping: the side effect already happened. A generation
            // change must not leave activeId stale or skip the state write.
            e.actualEndAt = now;
            if (stopped && fileIsUsable(e.file)) {
              e.state = 'done';
            } else if (stopped) {
              e.state = 'failed';
              e.error = e.error || (fileIsUsable(e.file) ? '' : 'missing-or-empty-file');
            } else {
              e.state = 'failed'; // never claim done when the process could not be stopped
            }
            changed = true;
            if (this.activeId === e.id) this.activeId = null;
          }
        } else if (e.state === 'scheduled' || e.state === 'queued') {
          if (now >= e.endAt) { e.state = 'missed'; e.error = ''; changed = true; }
          else if (now >= e.startAt) {
            if (this.activeId) {
              if (e.state !== 'queued') { e.state = 'queued'; e.error = ''; changed = true; }
              continue;
            }
            if (!alive()) break;
            this.inFlight.add(e.id);
            let r; try { r = await this.startFn(e); } catch (err) { r = { error: String(err && err.message || err) }; }
            finally { this.inFlight.delete(e.id); }
            if (r && r.ok) {
              e.state = 'recording'; e.file = r.path || ''; e.actualStartAt = this.now(); e.error = ''; this.activeId = e.id;
            } else {
              e.state = 'failed'; e.error = String((r && r.error) || 'start failed').slice(0, 200);
            }
            changed = true;
          }
        }
      }
      // keep history bounded
      const finished = all.filter((x) => x.state === 'done' || x.state === 'failed' || x.state === 'missed');
      let out = all;
      if (finished.length > 50) { const drop = new Set(finished.sort((a, b) => a.endAt - b.endAt).slice(0, finished.length - 50).map((x) => x.id)); out = all.filter((x) => !drop.has(x.id)); changed = true; }
      if (changed) {
        // Merge with the latest store: a wake()/add() during an awaited
        // start/stop must not be clobbered, but the completed action must be
        // persisted even if the generation changed.
        const latest = this.load() || [];
        const hadIds = new Set(all.map((x) => x.id));
        const outIds = new Set(out.map((x) => x.id));
        const removedIds = new Set([...hadIds].filter((id) => !outIds.has(id)));
        const byId = new Map(latest.map((x) => [x.id, x]));
        for (const x of out) byId.set(x.id, x);
        for (const id of removedIds) byId.delete(id);
        const merged = [...byId.values()];
        this.save(merged);
        if (this.onStateChange) { try { this.onStateChange(merged); } catch (_) {} }
      }
    } catch (err) {
      // F-14: never swallow scheduler errors silently.
      try { this.onError(err); } catch (_) {}
    } finally { this.busy = false; }
  }

  start() {
    if (this.timer) return;
    const gen = (this.generation || 0) + 1;
    this.generation = gen;
    const run = async () => {
      await this.tick();
      // A wake()/stop() during tick() may have replaced the timer chain.
      if (this.generation !== gen || !this.timer) return;
      this.timer = setTimeout(run, this.nextTickDelay());
      if (this.timer.unref) this.timer.unref();
    };
    this.timer = setTimeout(run, 0);
    if (this.timer.unref) this.timer.unref();
  }

  /** Re-evaluate the timer immediately after a schedule changes. */
  wake() {
    this.generation = (this.generation || 0) + 1; // invalidates an in-flight run
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.start();
  }

  stop() { this.generation = (this.generation || 0) + 1; if (this.timer) clearTimeout(this.timer); this.timer = null; }

  /** After a restart no recording can still be running: demote stale entries,
   *  and only mark them done when the output file is actually usable. */
  recoverAfterRestart() {
    const all = this.load() || []; let changed = false;
    for (const e of all) {
      if (e.state !== 'recording') continue;
      if (this.now() >= e.endAt) {
        if (fileIsUsable(e.file)) { e.state = 'done'; }
        else { e.state = 'failed'; e.error = 'missing-or-empty-file-after-restart'; }
      } else {
        e.state = 'scheduled';
      }
      e.actualEndAt = this.now();
      changed = true;
    }
    if (changed) this.save(all);
  }
}

module.exports = { Scheduler, MAX_DURATION_MS, validateScheduleInput };
