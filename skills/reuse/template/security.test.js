'use strict';
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const path = require('node:path');
// SKILL.md puts this test in test/ and security.js in src/, so look in both places.
const s = require(require('node:fs').existsSync(path.join(__dirname, 'security.js')) ? './security.js' : '../src/security.js');
function app(handlers) { // tiny harness: runs middleware chain over plain http
  return http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 100000) { req.destroy(); } });
    req.on('end', () => {
      req.body = Object.fromEntries(new URLSearchParams(body));
      let i = 0;
      const next = (err) => { if (err) return s.errorHandler(err, req, res, next); const h = handlers[i++]; if (!h) { res.end('ok:' + (res.locals ? res.locals.csrfToken : '')); return; } h(req, res, next); };
      next();
    });
  });
}
async function call(srv, opts, data) {
  return new Promise((resolve) => {
    const r = http.request({ port: srv.address().port, method: opts.method || 'GET', path: opts.path || '/', headers: opts.headers || {} }, (res) => { let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: b })); });
    if (data) r.write(data); r.end();
  });
}
test('headers, csrf, rate limit, passwords', async () => {
  const srv = app([s.headers(), s.csrf(), s.rateLimit({ max: 3, windowMs: 60000 })]); await new Promise((r) => srv.listen(0, r));
  const g = await call(srv, {});
  assert.match(g.headers['content-security-policy'], /default-src 'self'/); assert.equal(g.headers['x-frame-options'], 'DENY'); assert.equal(g.headers['x-content-type-options'], 'nosniff');
  const sc = g.headers['set-cookie'][0]; assert.match(sc, /HttpOnly/); assert.match(sc, /SameSite=Strict/);
  const cookie = sc.split(';')[0]; const token = g.body.slice(3);
  assert.equal((await call(srv, { method: 'POST', headers: { cookie } }, 'a=1')).status, 403);
  const post = () => call(srv, { method: 'POST', headers: { cookie, 'content-type': 'application/x-www-form-urlencoded' } }, '_csrf=' + token);
  assert.equal((await post()).status, 200); // count 2
  assert.equal((await call(srv, { method: 'POST', headers: { cookie } }, '_csrf=wrong')).status, 403); // csrf fires before the limiter, does not count
  assert.equal((await post()).status, 200); // count 3, at max
  assert.equal((await post()).status, 429); // count 4, over max
  srv.closeAllConnections(); srv.close();
  const h = s.hashPassword('pw1'); assert.ok(s.verifyPassword('pw1', h)); assert.ok(!s.verifyPassword('pw2', h)); assert.ok(!s.verifyPassword('x', 'garbage'));
});
test('bootstrapAdmin: random password, mode 600 file, never printed', () => {
  const fs = require('node:fs');
  const dir = fs.mkdtempSync(require('node:os').tmpdir() + '/adm-'); delete process.env.ADMIN_PASSWORD;
  const printed = []; const log = console.log; console.log = (...a) => printed.push(a.join(' '));
  let a; try { a = s.bootstrapAdmin(dir); } finally { console.log = log; }
  assert.ok(a.generated && a.password.length >= 12); assert.ok(s.verifyPassword(a.password, a.hash));
  const file = dir + '/admin-password.txt';
  assert.equal(fs.readFileSync(file, 'utf8').trim(), a.password);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  assert.ok(!printed.join('\n').includes(a.password), 'the password must never be printed');
});
test('errorHandler maps errors with no leak', () => {
  const out = []; const res = { headersSent: false, setHeader() {}, end: (b) => out.push([res.statusCode, b]) };
  s.errorHandler(new URIError('x'), {}, res); s.errorHandler({ type: 'entity.too.large' }, {}, res); s.errorHandler(new Error('boom at /home/x'), {}, res);
  assert.deepEqual(out, [[400, 'Bad request'], [413, 'Payload too large'], [500, 'Server error']]);
});
