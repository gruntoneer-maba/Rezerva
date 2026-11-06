// The .rzb backup file: Android's Java code and this reference must read each other's files.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const rzb = require('./rzb');

const ROOT = path.join(__dirname, '..', '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'rzb-'));
const pwFile = p => { const f = path.join(TMP, 'pw-' + crypto.randomBytes(4).toString('hex')); fs.writeFileSync(f, p, 'utf8'); return f; };
const java = (...a) => execFileSync('java', ['-cp', TMP, 'ie.rezerva.app.BackupCli', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

test('compile the Android backup code', () => {
  execFileSync('javac', ['-d', TMP, path.join(ROOT, 'app/src/main/java/ie/rezerva/app/BackupCodec.java'), path.join(ROOT, 'tests/java/ie/rezerva/app/BackupCli.java')], { stdio: ['ignore', 'ignore', 'inherit'] });
});

const state = JSON.stringify({ v: 2, meds: { m1: { name: 'Insulin' } }, fam: { notes: 'Ciorbă 🍲' } });
const photo = crypto.randomBytes(250000), pdf = Buffer.concat([Buffer.from('%PDF-1.7\n'), crypto.randomBytes(40000)]);
const PW = 'Grădina 7 – Kraków ✓';   // non-ASCII on purpose: every platform must hash the same UTF-8 bytes

test('Android writes, reference reads', () => {
  fs.writeFileSync(path.join(TMP, 's.json'), state); fs.writeFileSync(path.join(TMP, 'a.jpg'), photo); fs.writeFileSync(path.join(TMP, 'b.pdf'), pdf);
  java('make', pwFile(PW), path.join(TMP, 'j.rzb'), 'state.json=' + path.join(TMP, 's.json'), 'leaflets/m1-1.jpg=' + path.join(TMP, 'a.jpg'), 'leaflets/m1-2.pdf=' + path.join(TMP, 'b.pdf'));
  const file = fs.readFileSync(path.join(TMP, 'j.rzb'));
  assert.strictEqual(file.subarray(0, 4).toString(), 'RZB1'); assert.strictEqual(file.readUInt32BE(4), 210000);
  const e = rzb.unpack(rzb.open(file, PW));
  assert.deepStrictEqual(e.map(x => x[0]), ['state.json', 'leaflets/m1-1.jpg', 'leaflets/m1-2.pdf']);
  assert.strictEqual(e[0][1].toString('utf8'), state); assert.ok(e[1][1].equals(photo)); assert.ok(e[2][1].equals(pdf));
  assert.throws(() => rzb.open(file, PW + ' '), /auth|unable/i);
});

test('reference writes, Android reads; wrong password and damage are caught', () => {
  const file = rzb.seal(rzb.pack([['state.json', Buffer.from(state)], ['leaflets/x.jpg', photo]]), PW);
  fs.writeFileSync(path.join(TMP, 'n.rzb'), file);
  const lines = java('read', pwFile(PW), path.join(TMP, 'n.rzb')).split('\n');
  assert.strictEqual(lines[0], 'state.json\t' + Buffer.byteLength(state) + '\t' + Buffer.from(state).subarray(0, 16).toString('hex'));
  assert.strictEqual(lines[1], 'leaflets/x.jpg\t' + photo.length + '\t' + photo.subarray(0, 16).toString('hex'));
  assert.strictEqual(java('read', pwFile('grădina 7 – kraków ✓'), path.join(TMP, 'n.rzb')), 'BAD_PASSWORD');
  const bad = Buffer.from(file); bad[500] ^= 1; fs.writeFileSync(path.join(TMP, 'd.rzb'), bad);
  assert.strictEqual(java('read', pwFile(PW), path.join(TMP, 'd.rzb')), 'BAD_PASSWORD');
  const hdr = Buffer.from(file); hdr[10] ^= 1; fs.writeFileSync(path.join(TMP, 'h.rzb'), hdr);   // salt changed: header is authenticated
  assert.strictEqual(java('read', pwFile(PW), path.join(TMP, 'h.rzb')), 'BAD_PASSWORD');
  fs.writeFileSync(path.join(TMP, 'x.rzb'), '{"v":2}');
  assert.match(java('read', pwFile(PW), path.join(TMP, 'x.rzb')), /^BAD_FORMAT/);
});
