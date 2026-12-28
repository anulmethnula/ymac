import { createServer } from 'node:http';
import { createHash, timingSafeEqual, randomUUID, randomBytes } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { openCatalogueStore } from './catalogue-store.mjs';
import { openMysqlCatalogueStore } from './mysql-catalogue-store.mjs';

const adminHost = process.env.ADMIN_HOST || 'admin.ymacfootwear.com';
const adminOrigin = process.env.ADMIN_ORIGIN || `https://${adminHost}`;
const dataDir = resolve(process.env.CATALOGUE_DATA_DIR || '.catalogue-data');
const uploads = resolve(dataDir, 'uploads');
const dist = resolve('dist');
const seed = readFileSync('src/catalogue.ts', 'utf8').split('export const catalogue = ')[1].trim().replace(/;$/, '');
const initial = { products: JSON.parse(seed), categories: ['Men', 'Women', 'Kids'] };
function migrationSeed() {
  if (existsSync(resolve(dataDir, 'catalogue.sqlite'))) {
    const existing = openCatalogueStore(dataDir, initial);
    try { return existing.load(); }
    finally { existing.close(); }
  }
  const legacy = resolve(dataDir, 'catalogue.json');
  return existsSync(legacy) ? JSON.parse(readFileSync(legacy, 'utf8')) : initial;
}

const adminUsername = process.env.ADMIN_USER || 'admin';
const adminPassword = process.env.ADMIN_PASSWORD;
const store = process.env.MYSQL_URL
  ? await openMysqlCatalogueStore(process.env.MYSQL_URL, migrationSeed, { username: adminUsername, password: adminPassword })
  : openCatalogueStore(dataDir, initial);
class InvalidCatalogueChange extends Error {}
const digest = value => createHash('sha256').update(value).digest();
const expected = !store.authenticate && adminPassword
  ? digest(JSON.stringify([adminUsername, adminPassword]))
  : null;
const sessions = new Map();
const sessionLifetime = 8 * 60 * 60;
const secureCookie = adminOrigin.startsWith('https:') ? '; Secure' : '';
let attempts = 0;
let resetAttemptsAt = 0;

function sessionCookie(token, age) {
  return `ymac_admin=${token}; Max-Age=${age}; Path=/; HttpOnly; SameSite=Strict${secureCookie}`;
}

async function signIn(req, res) {
  const now = Date.now();
  if (now >= resetAttemptsAt) {
    attempts = 0;
    resetAttemptsAt = now + 60_000;
  }
  if (++attempts > 10) return json(res, 429, { error: 'Too many attempts. Try again in a minute.' });
  let input;
  try { input = await body(req); }
  catch { return json(res, 400, { error: 'Invalid sign-in request.' }); }
  const authenticated = store.authenticate
    ? await store.authenticate(input?.username, input?.password)
    : expected && timingSafeEqual(expected, digest(JSON.stringify([input?.username, input?.password])));
  if (!authenticated) {
    return json(res, 401, { error: 'Check your username and password.' });
  }
  attempts = 0;
  for (const [token, session] of sessions) if (session.expires <= now) sessions.delete(token);
  const token = randomBytes(32).toString('hex');
  sessions.set(token, { username: input.username, expires: now + sessionLifetime * 1000 });
  res.setHeader('Set-Cookie', sessionCookie(token, sessionLifetime));
  return json(res, 200, { ok: true });
}
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4' };

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function file(req, res, filename, cache) {
  const size = statSync(filename).size;
  const headers = { 'Content-Type': types[extname(filename)] || 'application/octet-stream', 'Cache-Control': cache };
  const range = extname(filename) === '.mp4' && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  if (range) {
    const start = Number(range[1]);
    const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      return res.end();
    }
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
    return req.method === 'HEAD' ? res.end() : createReadStream(filename, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...headers, 'Content-Length': size });
  return req.method === 'HEAD' ? res.end() : createReadStream(filename).pipe(res);
}

async function body(req) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 1_500_000) throw new Error('Request too large.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

function field(value, limit, label) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) throw new Error(`Enter a valid ${label}.`);
  return value.trim();
}

function update(data, change) {
  if (change.action === 'delete') {
    const index = data.products.findIndex(product => product.id === change.id);
    if (index === -1) throw new Error('Product could not be found.');
    data.products.splice(index, 1);
    return;
  }
  if (change.action === 'category') {
    const name = field(change.name, 40, 'category name');
    if (['All', ...data.categories].some(item => item.toLowerCase() === name.toLowerCase())) throw new Error('That category already exists.');
    data.categories.push(name);
    return;
  }
  if (change.action !== 'product') throw new Error('Unknown action.');
  const input = change.product;
  const existing = data.products.find(product => product.id === input.id);
  if (input.id && !existing) throw new Error('Product could not be found.');
  if (!data.categories.includes(input.category)) throw new Error('Select a category.');
  if (!['Shoes', 'Sandals', 'Slippers'].includes(input.kind)) throw new Error('Select a product type.');
  let image = existing?.image;
  let upload;
  if (input.photo !== undefined) {
    if (typeof input.photo !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(input.photo)) throw new Error('Invalid photo.');
    upload = Buffer.from(input.photo, 'base64');
    if (upload.length < 20 || upload.length > 1_000_000 ||
        upload.toString('ascii', 0, 4) !== 'RIFF' || upload.toString('ascii', 8, 12) !== 'WEBP') {
      throw new Error('Choose a valid product photo under 1 MB after optimization.');
    }
    image = `/media/uploads/${randomUUID()}.webp`;
  }
  if (!image && !existing) throw new Error('Upload a product photo.');
  const product = {
    ...existing,
    id: existing?.id || randomUUID(),
    name: field(input.name, 100, 'product name'),
    code: field(input.code, 40, 'product code'),
    category: input.category,
    kind: input.kind,
    image,
    imageSmall: upload ? undefined : existing?.imageSmall,
    color: String(input.color || '').trim().slice(0, 80),
    size: String(input.size || '').trim().slice(0, 80),
    description: String(input.description || '').trim().slice(0, 2000),
    material: typeof input.material === 'string' ? input.material.trim().slice(0, 2000) : existing?.material,
    useCustomImage: !!upload || !!existing?.useCustomImage,
  };
  if (upload) {
    mkdirSync(uploads, { recursive: true });
    writeFileSync(resolve(uploads, image.split('/').at(-1)), upload, { flag: 'wx' });
  }
  if (existing) data.products[data.products.indexOf(existing)] = product;
  else data.products.push(product);
}

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (['GET', 'HEAD'].includes(req.method) && /^\/media\/uploads\/[a-f0-9-]{36}\.webp$/.test(path)) {
      const photo = resolve(uploads, path.split('/').at(-1));
      if (existsSync(photo)) return file(req, res, photo, 'public, max-age=31536000, immutable');
      return json(res, 404, { error: 'Photo not found.' });
    }
    if ((req.headers.host || '').split(':')[0].toLowerCase() === adminHost) {
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (path === '/admin.css' || path === '/login.js') {
        return file(req, res, resolve('server', path.slice(1)), 'no-store');
      }
      if (req.method === 'POST' && (req.headers.origin !== adminOrigin || req.headers['content-type'] !== 'application/json')) {
        return json(res, 403, { error: 'Unexpected request origin.' });
      }
      if (path === '/api/login' && req.method === 'POST') return signIn(req, res);
      const token = /(?:^|;\s*)ymac_admin=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
      const session = token && sessions.get(token);
      const signedIn = session && session.expires > Date.now();
      if (path === '/' && req.method === 'GET') {
        return file(req, res, resolve('server', signedIn ? 'admin.html' : 'login.html'), 'no-store');
      }
      if (!signedIn) return json(res, 401, { error: 'Admin sign-in required.' });
      if (path === '/api/account' && req.method === 'GET') {
        return json(res, 200, { canChangePassword: !!store.changePassword });
      }
      if (path === '/api/password' && req.method === 'POST') {
        if (!store.changePassword) return json(res, 409, { error: 'Update the server password setting for this preview.' });
        let input;
        try { input = await body(req); }
        catch { return json(res, 400, { error: 'Invalid password request.' }); }
        if (typeof input?.newPassword !== 'string' || !input.newPassword.length) {
          return json(res, 400, { error: 'Enter a new password.' });
        }
        if (!await store.changePassword(session.username, input.currentPassword, input.newPassword)) {
          return json(res, 400, { error: 'Check your current password and try again.' });
        }
        for (const [key, active] of sessions) if (active.username === session.username) sessions.delete(key);
        res.setHeader('Set-Cookie', sessionCookie('', 0));
        return json(res, 200, { ok: true });
      }
      if (path === '/api/logout' && req.method === 'POST') {
        sessions.delete(token);
        res.setHeader('Set-Cookie', sessionCookie('', 0));
        return json(res, 200, { ok: true });
      }
      if (/^\/media\/(?:products|catalogue)\/[a-z0-9-]+\.webp$/i.test(path)) {
        const photo = resolve(dist, '.' + path);
        if (existsSync(photo)) return file(req, res, photo, 'private, max-age=300');
      }
      if (path === '/api/catalogue') {
        if (req.method === 'GET') return json(res, 200, await store.load());
        if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
        let change;
        try { change = await body(req); }
        catch { return json(res, 400, { error: 'Invalid request.' }); }
        try {
          const data = await store.change(catalogue => {
            try { update(catalogue, change); }
            catch (error) { throw new InvalidCatalogueChange(error.message); }
          });
          return json(res, 200, data);
        } catch (error) {
          if (error instanceof InvalidCatalogueChange) return json(res, 400, { error: error.message });
          throw error;
        }
      }
      const files = { '/admin.js': 'admin.js' };
      if (Object.hasOwn(files, path)) return file(req, res, resolve('server', files[path]), 'no-store');
      return json(res, 404, { error: 'Not found.' });
    }
    if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: 'Method not allowed.' });
    if (path === '/api/catalogue') return json(res, 200, await store.load());
    const target = resolve(dist, '.' + (path === '/' ? '/index.html' : path));
    if (!target.startsWith(dist + sep) || !existsSync(target) || !statSync(target).isFile()) return json(res, 404, { error: 'Not found.' });
    return file(req, res, target, path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300');
  } catch (error) {
    console.error(error);
    if (!res.headersSent) json(res, 500, { error: 'Request failed.' });
    else res.end();
  }
}).listen(Number(process.env.PORT || 8080), process.env.BIND_HOST || '127.0.0.1');
