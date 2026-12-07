import { database, sql } from '../backend/database.mjs';
import { authenticate, demand, identity, profile, recordVisit, RequestError, signOut } from '../backend/accounts.mjs';
import { changeAccount, dashboard } from '../backend/dashboard.mjs';
import { saveProgress } from '../backend/progress.mjs';

const methods = {
  session:'GET', register:'POST', login:'POST', logout:'POST', visit:'POST', progress:'POST',
  dashboard:'GET', 'account-status':'POST', 'registration-policy':'POST',
};
async function readBody(req) {
  const limit = 1024 * 1024;
  demand(req.headers['content-type']?.split(';')[0] === 'application/json', 415, 'Cần dữ liệu JSON.');
  demand(Number(req.headers['content-length'] || 0) <= limit, 413, 'Dữ liệu quá lớn.');
  let body = req.body;
  if (body === undefined) {
    const pieces = [];
    let size = 0;
    for await (const piece of req) {
      size += piece.length;
      demand(size <= limit, 413, 'Dữ liệu quá lớn.');
      pieces.push(piece);
    }
    body = Buffer.concat(pieces).toString('utf8');
  }
  if (typeof body === 'string' || Buffer.isBuffer(body)) {
    try { body = JSON.parse(String(body)); } catch { throw new RequestError(400, 'JSON chưa hợp lệ.'); }
  }
  demand(body && typeof body === 'object' && !Array.isArray(body), 400, 'Cần một đối tượng JSON.');
  return body;
}

export default async function academy(req, res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Vary','Cookie');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options','nosniff');
  try {
    const url = new URL(req.url,'http://localhost');
    const action = url.searchParams.get('action') || 'session';
    demand(Object.hasOwn(methods,action), 404, 'Chức năng không tồn tại.');
    if (methods[action] !== req.method) res.setHeader('Allow', methods[action]);
    demand(methods[action] === req.method, 405, 'Phương thức chưa phù hợp.');
    let body;
    if (req.method === 'POST') {
      demand(req.headers['x-academy-request'] === '1' && req.headers['sec-fetch-site'] !== 'cross-site',
        403, 'Yêu cầu phải được gửi từ học viện.');
      body = await readBody(req);
    }
    const db = await database();
    let result;
    if (action === 'visit') result = await recordVisit(db, req, res);
    else if (action === 'register' || action === 'login') result = await authenticate(db, req, res, action, body);
    else if (action === 'logout') result = await signOut(db, req, res);
    else {
      const user = await identity(db, req);
      if (action === 'session') {
        const policy = await db.execute("SELECT value FROM settings WHERE key='registration_open'");
        result = { user:user && profile(user), learning:user && { fields:JSON.parse(user.progress), best:user.best, attempts:user.attempts },
          registrationOpen:Boolean(policy.rows[0].value) };
      } else {
        demand(user, 401, 'Hãy đăng nhập để tiếp tục.');
        if (action === 'progress') result = await saveProgress(db, user, body);
        else {
          demand(user.role === 'admin', 403, 'Trang này dành cho quản trị viên.');
          if (action === 'dashboard') result = await dashboard(db, url);
          if (action === 'account-status') result = await changeAccount(db, body);
          if (action === 'registration-policy') {
            demand(typeof body.open === 'boolean', 400, 'Trạng thái đăng ký chưa hợp lệ.');
            await db.execute(sql("UPDATE settings SET value=? WHERE key='registration_open'", Number(body.open)));
            result = { ok:true };
          }
        }
      }
    }
    res.statusCode = action === 'register' ? 201 : 200;
    res.end(JSON.stringify(result));
  } catch (error) {
    const known = error instanceof RequestError;
    if (!known) console.error('Academy database request failed', error.code || error.name);
    res.statusCode = known ? error.status : 503;
    res.end(JSON.stringify({ error: known ? error.message : 'Dịch vụ tài khoản tạm thời chưa sẵn sàng. Hãy thử lại.' }));
  }
}
