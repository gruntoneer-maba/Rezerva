/* The .rzb backup format in Node: used by the Windows app, and to check that the Android (Java) and
   iPhone (Swift) code produce and read the same files. See BackupCodec.java for the layout. */
const crypto = require('crypto');

function pack(entries) {
  const parts = [Buffer.from('RZC1')];
  for (const [name, data] of entries) {
    const n = Buffer.from(name, 'utf8'), h = Buffer.alloc(2), l = Buffer.alloc(4);
    h.writeUInt16BE(n.length); l.writeUInt32BE(data.length);
    parts.push(h, n, l, Buffer.from(data));
  }
  return Buffer.concat(parts);
}
function unpack(b) {
  if (b.length < 4 || b.subarray(0, 4).toString() !== 'RZC1') throw new Error('container');
  const out = []; let p = 4;
  while (p < b.length) {
    if (out.length >= 100000 || p + 2 > b.length) throw new Error('truncated');
    const nl = b.readUInt16BE(p); p += 2;
    if (p + nl + 4 > b.length) throw new Error('truncated');
    const name = b.subarray(p, p + nl).toString('utf8'); p += nl;
    const dl = b.readUInt32BE(p); p += 4;
    if (dl > b.length - p) throw new Error('truncated');
    out.push([name, b.subarray(p, p + dl)]); p += dl;
  }
  return out;
}
// OWASP 2023 figure for PBKDF2-HMAC-SHA256. Older files (210 000) still open: the count is in the header.
const ITERATIONS = 600000, MIN_IT = 1000, MAX_IT = 5000000;
function seal(plain, password, iterations = ITERATIONS) {
  const salt = crypto.randomBytes(16), nonce = crypto.randomBytes(12), header = Buffer.alloc(36);
  header.write('RZB1', 0); header.writeUInt32BE(iterations, 4); salt.copy(header, 8); nonce.copy(header, 24);
  const key = crypto.pbkdf2Sync(Buffer.from(password, 'utf8'), salt, iterations, 32, 'sha256');
  const c = crypto.createCipheriv('aes-256-gcm', key, nonce); c.setAAD(header);
  return Buffer.concat([header, c.update(plain), c.final(), c.getAuthTag()]);
}
function open(file, password) {
  if (file.length < 36 + 16 || file.subarray(0, 4).toString() !== 'RZB1') throw new Error('format');
  const it = file.readUInt32BE(4);
  // A crafted file must not make the (synchronous) key derivation run for hours.
  if (it < MIN_IT || it > MAX_IT) throw new Error('format');
  const salt = file.subarray(8, 24), nonce = file.subarray(24, 36), header = file.subarray(0, 36);
  const key = crypto.pbkdf2Sync(Buffer.from(password, 'utf8'), salt, it, 32, 'sha256');
  const d = crypto.createDecipheriv('aes-256-gcm', key, nonce, { authTagLength: 16 });
  d.setAAD(header); d.setAuthTag(file.subarray(file.length - 16));
  return Buffer.concat([d.update(file.subarray(36, file.length - 16)), d.final()]);
}
module.exports = { pack, unpack, seal, open, ITERATIONS };
