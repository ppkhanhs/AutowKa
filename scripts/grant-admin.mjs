import { database, sql } from '../backend/database.mjs';
import { uuidPattern } from '../backend/accounts.mjs';

const id = process.argv[2] || '';
if (!uuidPattern.test(id)) {
  console.error('Mở trang Tài khoản, sao chép mã của tài khoản quản trị rồi chạy npm run admin:grant -- <mã-tài-khoản>.');
  process.exitCode = 1;
} else {
  const db = await database();
  try {
    const result = await db.execute(sql("UPDATE users SET role='admin' WHERE id=? AND disabled=0 RETURNING email", id));
    if (!result.rows.length) {
      console.error('Không tìm thấy tài khoản đang hoạt động với mã này.');
      process.exitCode = 1;
    } else {
      console.log('Đã cấp quyền quản trị cho ' + result.rows[0].email + '. Tải lại trang Tài khoản để mở Quản trị.');
    }
  } finally { db.close(); }
}
