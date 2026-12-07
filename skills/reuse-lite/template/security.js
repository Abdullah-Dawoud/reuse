'use strict';
// Drop-in security floor for Node. Works as Express middleware (req, res, next) or with plain http.
// Add this file to the project (src/security.js) and wire it as SKILL.md says. No dependencies.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

// 1. Headers. Call app.use(headers()) first.
function headers(extra = {}) {
  const csp = extra.csp || "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; form-action 'self'; base-uri 'self'; frame-ancestors 'none'";
  return (req, res, next) => {
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  };
}

// 2. Cookies. Always HttpOnly + SameSite=Lax; Secure when the request is https
// (set app.set('trust proxy', 1) behind a proxy) or COOKIE_SECURE=1.
function serializeCookie(req, name, value, { maxAge = 60 * 60 * 24 * 7, sameSite = 'Lax' } = {}) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.COOKIE_SECURE === '1';
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=${sameSite}; Max-Age=${maxAge}` + (secure ? '; Secure' : '');
}
function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 1) continue;
    try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* bad cookie ignored */ }
  }
  return out;
}

// 3. CSRF, double-submit cookie. app.use(csrf()) after the body parser.
// Templates print <input type="hidden" name="_csrf" value="<%= csrfToken %>"> in every POST form.
// A POST without a matching token gets 403 (fails closed).
function csrf({ cookieName = 'csrf' } = {}) {
  return (req, res, next) => {
    const cookies = parseCookies(req);
    let token = cookies[cookieName];
    if (!/^[A-Za-z0-9_-]{32,64}$/.test(token || '')) {
      token = crypto.randomBytes(24).toString('base64url');
      res.append ? res.append('Set-Cookie', serializeCookie(req, cookieName, token, { sameSite: 'Strict' }))
                 : res.setHeader('Set-Cookie', serializeCookie(req, cookieName, token, { sameSite: 'Strict' }));
      req.csrfFresh = true;
    }
    res.locals = res.locals || {};
    res.locals.csrfToken = token;
    req.csrfToken = token;
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const sent = String((req.body && req.body._csrf) || req.headers['x-csrf-token'] || '');
    const a = Buffer.from(sent), b = Buffer.from(token);
    if (req.csrfFresh || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.statusCode = 403;
      return res.end('Forbidden');
    }
    next();
  };
}

// 4. Rate limit for guessable endpoints (login, coupon, order lookup). Returns 429.
function rateLimit({ windowMs = 60_000, max = 10, key = (req) => req.ip || req.socket.remoteAddress } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), k = key(req);
    const e = hits.get(k);
    if (!e || now - e.start > windowMs) hits.set(k, { start: now, n: 1 });
    else if (++e.n > max) { res.statusCode = 429; res.setHeader('Retry-After', Math.ceil((e.start + windowMs - now) / 1000)); return res.end('Too many requests'); }
    if (hits.size > 5000) for (const [kk, v] of hits) if (now - v.start > windowMs) hits.delete(kk);
    next();
  };
}

// 5. Passwords with scrypt. Stored as "salt:hash" hex.
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return salt.toString('hex') + ':' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
}
function verifyPassword(pw, stored) {
  const [s, h] = String(stored || '').split(':');
  if (!s || !h) return false;
  const got = crypto.scryptSync(String(pw), Buffer.from(s, 'hex'), 64), want = Buffer.from(h, 'hex');
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

// 6. First-run admin: password from ADMIN_PASSWORD, else random and written once to data/admin-password.txt (mode 600).
// The value is never printed: stdout is logged, piped and captured into agent transcripts, so the file is the only way out.
// Returns { password, hash, generated }. Store only the hash in the database.
function announcePasswordFile(file) {
  // Prints the path only. This function never receives the value, so no credential can reach stdout from here.
  console.log('Admin password written to ' + file + ' (mode 600). Open that file to read it; it is not printed here.');
}
function bootstrapAdmin(dataDir = 'data') {
  let password = process.env.ADMIN_PASSWORD, generated = false;
  if (!password) {
    password = crypto.randomBytes(12).toString('base64url');
    generated = true;
    fs.mkdirSync(dataDir, { recursive: true });
    const file = path.join(dataDir, 'admin-password.txt');
    fs.writeFileSync(file, password + '\n', { mode: 0o600 });
    announcePasswordFile(file);
  }
  return { password, hash: hashPassword(password), generated };
}

// 7. Session secret: random per deployment, never a literal.
function sessionSecret() { return process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'); }

// 8. Last middleware: malformed input returns 400/413, never a stack trace. app.use(errorHandler) at the end.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (res.headersSent) return req.socket.destroy();
  const status = err && (err.status || err.statusCode);
  const code = status === 413 || (err && err.type === 'entity.too.large') ? 413 : (status >= 400 && status < 500) || err instanceof URIError ? 400 : 500;
  res.statusCode = code;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(code === 413 ? 'Payload too large' : code === 400 ? 'Bad request' : 'Server error');
}

module.exports = { headers, serializeCookie, parseCookies, csrf, rateLimit, hashPassword, verifyPassword, bootstrapAdmin, sessionSecret, errorHandler };
