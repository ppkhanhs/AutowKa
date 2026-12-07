import { request } from './account-api.js';

export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[char]);

const date = timestamp => new Intl.DateTimeFormat('vi-VN',{ day:'numeric', month:'numeric', year:'numeric', timeZone:'Asia/Ho_Chi_Minh' }).format(timestamp * 1000);
const number = n => Number(n).toLocaleString('vi-VN');

export function accountPage(user, mode, registrationOpen, available) {
  if (!available) return `<div class="content-card account-card"><h1>Tài khoản</h1>
    <p>Dịch vụ tài khoản tạm thời chưa kết nối được. Bạn vẫn có thể học với chế độ khách.</p>
    <button class="button secondary" data-action="account-retry">Thử kết nối lại</button></div>`;
  if (user) return `<section class="content-card account-card"><h1>Tài khoản của tôi</h1>
    <p>Đăng nhập bằng tài khoản này trên thiết bị khác để tiếp tục học.</p>
    <dl class="account-info">
    <dt>Tên hiển thị</dt><dd>${escapeHTML(user.name)}</dd>
    <dt>Email</dt><dd>${escapeHTML(user.email)}</dd>
    <dt>Vai trò</dt><dd>${user.role === 'admin' ? 'Quản trị viên' : 'Học viên'}</dd>
    <dt>Ngày đăng ký</dt><dd>${date(user.created_at)}</dd>
    <dt>Mã tài khoản</dt><dd><code>${escapeHTML(user.id)}</code></dd></dl>
    <div class="lesson-actions"><a class="button primary" href="#progress">Xem tiến độ</a>
    ${user.role === 'admin' ? '<a class="button secondary" href="#admin">Mở trang quản trị</a>' : ''}
    <button class="button subtle" data-action="account-logout">Đăng xuất</button></div>
    <p data-account-message role="status"></p></section>`;
  const register = mode === 'register';
  return `<section class="content-card account-card"><h1>${register ? 'Đăng ký tài khoản' : 'Đăng nhập'}</h1>
    <p>${register ? 'Tạo tài khoản để lưu bài học, bài lab và điểm quiz của riêng bạn.' : 'Đăng nhập để mở tiến độ học tập đã lưu trên tài khoản.'}</p>
    ${register && !registrationOpen ? '<p class="tip">Học viện đang tạm dừng nhận đăng ký mới.</p>' : `
    <form class="account-form" id="account-form" data-mode="${register ? 'register' : 'login'}">
    ${register ? '<label>Tên hiển thị<input name="name" autocomplete="name" required maxlength="80"></label>' : ''}
    <label>Email<input name="email" type="email" autocomplete="username" required maxlength="254"></label>
    <label>Mật khẩu<input name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" required maxlength="256"
      ${register ? 'minlength="12" aria-describedby="password-hint"' : ''}></label>
    ${register ? '<small id="password-hint">Sử dụng ít nhất 12 ký tự.</small>' : ''}
    <p data-account-message role="status"></p>
    <button class="button primary">${register ? 'Tạo tài khoản' : 'Đăng nhập'}</button></form>`}
    <p class="account-switch">${register ? 'Đã có tài khoản? <a href="#account">Đăng nhập</a>' :
      registrationOpen ? 'Lần đầu đến học viện? <a href="#account/register">Đăng ký tài khoản</a>' : 'Học viện đang tạm dừng đăng ký mới.'}</p></section>`;
}

export function adminPage(user) {
  if (user?.role !== 'admin') return `<div class="content-card account-card"><h1>Quản trị học viện</h1>
    <p>Trang này dành cho quản trị viên của học viện.</p><a href="#account" class="button secondary">${user ? 'Về tài khoản' : 'Đăng nhập'}</a></div>`;
  return `<section id="admin-panel"><header class="admin-header"><div><h1>Quản trị học viện</h1>
    <p>Lượt truy cập và đăng ký tính theo ngày Việt Nam (UTC+7).</p></div>
    <label>Khoảng thời gian<select name="days"><option value="7">7 ngày gần nhất</option><option value="30">30 ngày gần nhất</option></select></label></header>
    <p class="admin-status" role="status"></p><div data-traffic></div>
    <section class="dashboard-section"><h2>Tài khoản đăng ký</h2>
    <div class="admin-controls"><form class="admin-search"><label>Tìm học viên<input name="q" type="search" maxlength="100" placeholder="Tên hoặc email"></label>
    <button class="button secondary">Tìm</button></form><div data-policy></div></div><div data-users></div></section></section>`;
}

function traffic(data) {
  const metrics = [['Lượt xem trang',data.views],['Trình duyệt truy cập',data.browsers],['Đăng ký mới',data.registrations],['Tổng tài khoản',data.total]];
  return `<div class="stats admin-stats">${metrics.map(([label,value]) =>
    `<div class="content-card"><span>${label}</span><strong>${number(value)}</strong></div>`).join('')}</div>
    <details class="traffic-detail"><summary>Thống kê từng ngày</summary>
    <p>Mỗi lần mở, tải lại hoặc chuyển trang học viện được tính một lượt xem. Trình duyệt được phân biệt bằng cookie trên thiết bị.</p>
    <div class="admin-table"><table><caption class="visually-hidden">Truy cập và đăng ký theo ngày</caption>
    <thead><tr><th>Ngày</th><th>Lượt xem</th><th>Trình duyệt</th><th>Đăng ký</th></tr></thead><tbody>
    ${data.daily.map(row => `<tr><th scope="row">${row.day.split('-').reverse().join('/')}</th><td>${number(row.views)}</td>
    <td>${number(row.browsers)}</td><td>${number(row.registrations)}</td></tr>`).join('')}</tbody></table></div></details>`;
}

function userTable(data) {
  const pages = Math.max(1,Math.ceil(data.matching / data.pageSize));
  return `<p>${number(data.matching)} tài khoản phù hợp</p>
    ${data.users.length ? `<div class="admin-table"><table><caption class="visually-hidden">Danh sách tài khoản</caption>
    <thead><tr><th>Học viên</th><th>Đăng ký</th><th>Đăng nhập gần nhất</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>
    ${data.users.map(user => `<tr><td><strong>${escapeHTML(user.name)}</strong><small>${escapeHTML(user.email)}</small></td>
    <td>${date(user.created_at)}</td><td>${date(user.last_login)}</td><td>${user.disabled ? 'Đã khóa' : 'Hoạt động'}</td>
    <td>${user.role === 'admin' ? 'Quản trị viên' : `<button class="text-button" data-user="${escapeHTML(user.id)}" data-disabled="${!user.disabled}"
      aria-label="${user.disabled ? 'Mở khóa' : 'Khóa'} ${escapeHTML(user.email)}">${user.disabled ? 'Mở khóa' : 'Khóa'}</button>`}</td></tr>`).join('')}
    </tbody></table></div>` : '<p>Không tìm thấy tài khoản. Hãy thử tên hoặc email khác.</p>'}
    <div class="admin-pagination"><button class="button secondary" data-page="-1" ${data.page <= 1 ? 'disabled' : ''}>Trang trước</button>
    <span>Trang ${data.page} / ${pages}</span><button class="button secondary" data-page="1" ${data.page >= pages ? 'disabled' : ''}>Trang sau</button></div>`;
}

export function bindDashboard(host) {
  const filters = { days:7, page:1, q:'' };
  let generation = 0;
  const message = host.querySelector('[role=status]');
  async function refresh() {
    const version = ++generation;
    message.textContent = 'Đang tải số liệu…';
    try {
      const data = await request('dashboard',{ params:filters });
      if (!host.isConnected || version !== generation) return;
      const expanded = host.querySelector('details')?.open;
      host.querySelector('[data-traffic]').innerHTML = traffic(data);
      host.querySelector('details').open = Boolean(expanded);
      host.querySelector('[data-users]').innerHTML = userTable(data);
      host.querySelector('[data-policy]').innerHTML = `<span>Đăng ký mới đang ${data.registrationOpen ? 'mở' : 'tạm dừng'}</span>
        <button class="text-button" data-open="${!data.registrationOpen}">${data.registrationOpen ? 'Tạm dừng đăng ký' : 'Mở đăng ký'}</button>`;
      message.textContent = '';
    } catch (error) {
      if (version !== generation) return;
      if ([401,403].includes(error.status)) location.reload();
      else message.textContent = error.message;
    }
  }
  host.querySelector('select').onchange = event => { filters.days = event.target.value; void refresh(); };
  host.querySelector('form').onsubmit = event => {
    event.preventDefault();
    filters.q = new FormData(event.target).get('q').trim();
    filters.page = 1; void refresh();
  };
  host.onclick = async event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { page, open, user, disabled } = button.dataset;
    if (page) { filters.page += Number(page); await refresh(); return; }
    if (open === undefined && !user) return;
    button.disabled = true;
    try {
      if (user) await request('account-status',{ body:{ id:user, disabled:disabled === 'true' } });
      else await request('registration-policy',{ body:{ open:open === 'true' } });
      await refresh();
    } catch (error) { message.textContent = error.message; button.disabled = false; }
  };
  void refresh();
}
