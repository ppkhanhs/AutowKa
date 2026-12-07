import { demand, uuidPattern } from './accounts.mjs';
import { sql } from './database.mjs';

export async function dashboard(db, url) {
  const days = Number(url.searchParams.get('days') || 7);
  const page = Number(url.searchParams.get('page') || 1);
  const query = (url.searchParams.get('q') || '').trim().toLowerCase();
  demand([7,30].includes(days) && Number.isSafeInteger(page) && page >= 1 && page <= 100000 && query.length <= 100,
    400, 'Bộ lọc quản trị chưa hợp lệ.');
  const pageSize = 15;
  const interval = '-' + (days - 1) + ' days';
  const firstDay = "date('now','+7 hours',?)";
  const createdDay = "date(created_at,'unixepoch','+7 hours')";
  const filter = " WHERE instr(lower(email),?)>0 OR instr(lower(name),?)>0";
  const [traffic, registered, total, byDay, signupDays, users, matching, settings] = await db.batch([
    sql(`SELECT coalesce(sum(views),0) AS views, count(DISTINCT browser) AS browsers FROM visits WHERE day>=${firstDay}`, interval),
    sql(`SELECT count(*) AS n FROM users WHERE ${createdDay}>=${firstDay}`, interval),
    'SELECT count(*) AS n FROM users',
    sql(`SELECT day,sum(views) AS views,count(*) AS browsers FROM visits WHERE day>=${firstDay} GROUP BY day`, interval),
    sql(`SELECT ${createdDay} AS day,count(*) AS signups FROM users WHERE ${createdDay}>=${firstDay} GROUP BY day`, interval),
    sql('SELECT id,name,email,role,disabled,created_at,last_login FROM users' + filter + ' ORDER BY created_at DESC,id LIMIT ? OFFSET ?',
      query, query, pageSize, (page - 1) * pageSize),
    sql('SELECT count(*) AS n FROM users' + filter, query, query),
    "SELECT value,date('now','+7 hours') AS today FROM settings WHERE key='registration_open'",
  ], 'read');
  const today = Date.parse(settings.rows[0].today + 'T00:00:00Z');
  const trafficMap = new Map(byDay.rows.map(row => [row.day,row]));
  const signupMap = new Map(signupDays.rows.map(row => [row.day,row.signups]));
  const daily = Array.from({length:days}, (_,index) => {
    const day = new Date(today - index * 86400000).toISOString().slice(0,10);
    const visit = trafficMap.get(day);
    return { day, views:visit?.views || 0, browsers:visit?.browsers || 0, registrations:signupMap.get(day) || 0 };
  });
  return { ...traffic.rows[0], registrations:registered.rows[0].n, total:total.rows[0].n, daily,
    page, pageSize, matching:matching.rows[0].n, users:users.rows, registrationOpen:Boolean(settings.rows[0].value) };
}

export async function changeAccount(db, body) {
  demand(typeof body.disabled === 'boolean' && uuidPattern.test(body.id), 400, 'Chọn tài khoản học viên hợp lệ.');
  const [changed] = await db.batch([
    sql("UPDATE users SET disabled=? WHERE id=? AND role='student'", Number(body.disabled), body.id),
    sql(`DELETE FROM sessions WHERE user_id=? AND EXISTS (
      SELECT 1 FROM users WHERE id=? AND disabled=1 AND role='student')`, body.id, body.id),
  ], 'write');
  demand(changed.rowsAffected, 404, 'Chỉ có thể thay đổi trạng thái của tài khoản học viên.');
  return { ok:true };
}
