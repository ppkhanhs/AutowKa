import { lessons } from '../dist/content.js';
import { labs } from '../dist/labs.js';
import { demand, uuidPattern } from './accounts.mjs';
import { sql } from './database.mjs';

const lessonIds = new Set(lessons.map(item => item.id));
const labIds = new Set(labs.map(item => item.id));
function validField(key, value) {
  if (key === 'last') return lessonIds.has(value);
  if (key === 'lastLab') return labIds.has(value);
  const [type,id,extra] = key.split('.');
  if (!id || extra !== undefined) return false;
  if (type === 'drafts') return labIds.has(id) && (value === null || (typeof value === 'string' && value.length <= 14000));
  const validId = type === 'labs' ? labIds.has(id) : ['lessons','bookmarks'].includes(type) && lessonIds.has(id);
  return validId && (value === true || value === null);
}

export async function saveProgress(db, user, change) {
  demand(change.userId === user.id, 409, 'Tài khoản trên trình duyệt đã thay đổi. Hãy tải lại trang.');
  const { fields, attempts, best, id } = change;
  demand(uuidPattern.test(id) && fields && typeof fields === 'object' && !Array.isArray(fields) &&
    Object.entries(fields).every(([key,value]) => validField(key,value)) &&
    Number.isInteger(attempts) && attempts >= 0 && attempts <= 100000 &&
    Number.isInteger(best) && best >= 0 && best <= 100, 400, 'Dữ liệu tiến độ chưa hợp lệ.');
  await db.batch([
    sql(`UPDATE users SET progress=json_patch(progress,?), attempts=attempts+?, best=max(best,?)
      WHERE id=? AND disabled=0 AND NOT EXISTS (
        SELECT 1 FROM progress_receipts WHERE user_id=? AND change_id=?)`,
      JSON.stringify(fields), attempts, best, user.id, user.id, id),
    sql('INSERT OR IGNORE INTO progress_receipts(user_id,change_id) VALUES(?,?)', user.id, id),
  ], 'write');
  return { ok:true };
}
