const fs = require('fs');
const os = require('os');
const path = require('path');
// Spy on fsync so the durability claim is actually exercised.
const realFsync = fs.fsyncSync;
let fsyncCalls = 0;
fs.fsyncSync = function (...args) { fsyncCalls += 1; return realFsync.apply(this, args); };
const { UpdateGuard } = require(path.join(__dirname, '..', 'src', 'main', 'update-guard.js'));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gomiz-guard-'));
const g = new UpdateGuard(dir, '1.0.10');

function ok(n) { console.log('PASS ' + n); }
function fail(n) { console.log('FAIL ' + n); process.exitCode = 1; }

g.noteStartup('1.0.10');
if (g.getState().lastVersion === '1.0.10') ok('noteStartup records version'); else fail('noteStartup');

const dataFile = path.join(dir, 'gomizplayer.json');
fs.writeFileSync(dataFile, '{"settings":{}}', 'utf8');
const snap = g.snapshotBeforeUpdate(dataFile);
if (snap && fs.existsSync(snap)) ok('snapshotBeforeUpdate creates a file'); else fail('snapshotBeforeUpdate');

g.noteHealthy('1.0.10');
if (g.getState().crashes === 0) ok('noteHealthy resets crash counter'); else fail('noteHealthy');

g.noteStartup('1.0.11');
g.noteCrash('1.0.11');
g.noteCrash('1.0.11');
if (g.shouldOfferRollback()) ok('rollback offered after 2 crashes + version change'); else fail('rollback detection');

g.dismissRollback();
if (!g.shouldOfferRollback()) ok('dismiss clears rollback state'); else fail('dismissRollback');

// Durable atomic writes: no truncated .tmp file may survive a save.
const stateFile = path.join(dir, 'update-guard.json');
const fsyncBefore = fsyncCalls;
g.noteHealthy('1.0.11');
if (fsyncCalls > fsyncBefore) ok('save fsyncs before rename'); else fail('save did not fsync');
if (!fs.existsSync(stateFile + '.tmp')) ok('atomic save leaves no .tmp file'); else fail('atomic save left .tmp');
const parsed = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
if (parsed.lastGoodVersion === '1.0.11' && parsed.crashes === 0) ok('durable save keeps complete state'); else fail('durable state content');
