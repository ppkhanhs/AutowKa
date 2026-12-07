import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { sql, now } from './database.mjs';

const derive = promisify(scrypt);
export const digest = value => createHash('sha256').update(value).digest('hex');
const token = () => randomBytes(32).toString('hex');
const sessionLifetime = 14 * 86400;
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class RequestError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function demand(condition, status, message) {
  if (!condition) throw new RequestError(status, message);
}

export function cookie(req, key) {
  const item = (req.headers.cookie || '').split(';').map(value => value.trim()).find(value => value.startsWith(key + '='));
  return item?.slice(key.length + 1) || '';
}
export function setCookie(req, res, key, value, age) {
  const secure = process.env.VERCEL || process.env.NODE_ENV === 'production' || req.socket?.encrypted;
  const line = key + '=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + age + (secure ? '; Secure' : '');
  res.appendHeader('Set-Cookie', line);
}
export async function identity(db, req) {
  const raw = cookie(req, 'academy_session');
  if (!/^[a-f0-9]{64}$/.test(raw)) return null;
  const result = await db.execute(sql(`SELECT u.id,u.email,u.name,u.role,u.created_at,u.progress,u.best,u.attempts
    FROM sessions s JOIN users u ON u.id=s.user_id
    WHERE s.token=? AND s.expires>? AND u.disabled=0`, digest(raw), now()));
  return result.rows[0] || null;
}
export function profile(user) {
  const { id, email, name, role, created_at } = user;
  return { id, email, name, role, created_at };
}

async function keyFor(password, salt) {
  return derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
}
async function limitAuth(db, req, action, email) {
  const time = now();
  const ip = (process.env.VERCEL && req.headers['x-vercel-forwarded-for']) || req.socket?.remoteAddress || 'local';
  const window = action === 'register' ? 3600 : 900;
  const bucket = Math.floor(time / window);
  const keys = [digest([action, 'ip', ip, bucket].join('|'))];
  if (action === 'login') keys.push(digest([action, 'email', email, bucket].join('|')));
  const counts = await db.batch([
    sql('DELETE FROM auth_limits WHERE expires<=?', time),
    sql('DELETE FROM sessions WHERE expires<=?', time),
    ...keys.map(key => sql(`INSERT INTO auth_limits VALUES(?,1,?) ON CONFLICT(bucket)
      DO UPDATE SET hits=hits+1 RETURNING hits`, key, (bucket + 1) * window)),
  ], 'write');
  demand(counts[2].rows[0].hits <= (action === 'register' ? 20 : 120) &&
    (keys.length === 1 || counts[3].rows[0].hits <= 25), 429, 'Có nhiều yêu cầu liên tiếp. Vui lòng thử lại sau.');
}

export async function authenticate(db, req, res, action, body) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body.password;
  demand(email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 400, 'Hãy nhập địa chỉ email hợp lệ.');
  demand(typeof password === 'string' && password.length > 0 && password.length <= 256, 400, 'Mật khẩu cần có từ 1 đến 256 ký tự.');
  await limitAuth(db, req, action, email);
  const time = now();
  const session = token();
  if (action === 'register') {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    demand(name.length >= 1 && name.length <= 80, 400, 'Tên hiển thị cần có từ 1 đến 80 ký tự.');
    demand(password.length >= 12, 400, 'Đặt mật khẩu có ít nhất 12 ký tự.');
    const salt = randomBytes(16).toString('hex');
    const hash = salt + ':' + (await keyFor(password, salt)).toString('hex');
    const id = randomUUID();
    const results = await db.batch([
      sql(`INSERT INTO users (id,email,name,password_hash,created_at,last_login)
        SELECT ?,?,?,?,?,? WHERE (SELECT value FROM settings WHERE key='registration_open')=1
        ON CONFLICT(email) DO NOTHING`, id, email, name, hash, time, time),
      sql(`INSERT INTO sessions(token,user_id,expires) SELECT ?,id,? FROM users WHERE id=?`, digest(session), time + sessionLifetime, id),
      "SELECT value FROM settings WHERE key='registration_open'",
    ], 'write');
    demand(results[2].rows[0].value, 403, 'Học viện đang tạm dừng đăng ký.');
    demand(results[0].rowsAffected === 1, 409, 'Email này đã được đăng ký. Hãy dùng trang đăng nhập.');
  } else {
    const row = (await db.execute(sql('SELECT id,password_hash,disabled FROM users WHERE email=?', email))).rows[0];
    const [salt, hex] = (row?.password_hash || '00000000000000000000000000000000:' + '00'.repeat(64)).split(':');
    const match = timingSafeEqual(await keyFor(password, salt), Buffer.from(hex, 'hex'));
    demand(row && match && !row.disabled, 401, 'Thông tin đăng nhập chưa đúng hoặc tài khoản đã bị khóa.');
    const [issued] = await db.batch([
      sql('INSERT INTO sessions(token,user_id,expires) SELECT ?,id,? FROM users WHERE id=? AND disabled=0',
        digest(session), time + sessionLifetime, row.id),
      sql('UPDATE users SET last_login=? WHERE id=? AND disabled=0', time, row.id),
    ], 'write');
    demand(issued.rowsAffected, 401, 'Tài khoản đã bị khóa.');
  }
  setCookie(req, res, 'academy_session', session, sessionLifetime);
  return { ok: true };
}

export async function signOut(db, req, res) {
  await db.execute(sql('DELETE FROM sessions WHERE token=?', digest(cookie(req, 'academy_session'))));
  setCookie(req, res, 'academy_session', '', 0);
  return { ok: true };
}

export async function recordVisit(db, req, res) {
  let browser = cookie(req, 'academy_browser');
  if (!/^[a-f0-9]{64}$/.test(browser)) {
    browser = token();
    setCookie(req, res, 'academy_browser', browser, 365 * 86400);
  }
  await db.execute(sql(`INSERT INTO visits(day,browser,views) VALUES(date('now','+7 hours'),?,1)
    ON CONFLICT(day,browser) DO UPDATE SET views=views+1`, digest(browser)));
  return { ok: true };
}
