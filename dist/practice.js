const params = new URLSearchParams(location.search);
const scenario = params.get('scenario') ?? 'login';
const root = document.querySelector('#demo');
const query = selector => root.querySelector(selector);
const listen = (selector, event, callback) => query(selector).addEventListener(event, callback);
const status = (key, initial='') => `<div role="status" data-testid="${key}">${initial}</div>`;
const show = (key, message, kind='success') => {
  const node = query(`[data-testid="${key}"]`);
  node.textContent = message;
  node.dataset.kind = kind;
};
const heading = (title, subtitle) => `<h1>${title}</h1><p>${subtitle}</p>`;
let cleanup = () => {};

const screens = {
  login() {
    root.innerHTML = heading('Đăng nhập', 'Chào mừng bạn đến không gian demo.') + `
      <form><label>Email<input name="email" type="email" placeholder="qa@example.test" required></label>
      <label>Mật khẩu<input name="password" type="password" required></label>
      <button>Đăng nhập</button>${status('login-status')}</form>`;
    listen('form','submit',event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      if (data.get('email') === 'qa@example.test' && data.get('password') === 'academy123') {
        root.innerHTML = '<h1 data-testid="member">Khu vực thành viên</h1><p>Đăng nhập thành công.</p><button>Đăng xuất</button>';
        listen('button','click',screens.login);
      } else show('login-status','Email hoặc mật khẩu không đúng','error');
    });
  },
  dynamic() {
    root.innerHTML = heading('Tải dữ liệu', 'Ứng dụng cập nhật sau một khoảng chờ ngắn.') + `
      <div class="buttons"><button id="load">Tải dữ liệu</button><button class="secondary" data-testid="show-results" disabled>Xem kết quả</button></div>
      ${status('load-status','Chưa tải dữ liệu')}<ul class="results" hidden><li>Báo cáo QA</li><li>Kết quả kiểm thử</li></ul>`;
    let pending;
    cleanup = () => clearTimeout(pending);
    listen('#load','click',() => {
      query('#load').disabled = true;
      query('[data-testid="show-results"]').disabled = true;
      query('.results').hidden = true;
      show('load-status','Đang tải…','neutral');
      pending = setTimeout(() => {
        query('#load').disabled = false;
        query('[data-testid="show-results"]').disabled = false;
        show('load-status','Dữ liệu đã sẵn sàng');
      },1200);
    });
    listen('[data-testid="show-results"]','click',() => { query('.results').hidden = false; });
  },
  form() {
    root.innerHTML = heading('Hồ sơ thành viên', 'Cập nhật thông tin và vai trò của bạn.') + `
      <form><label>Họ tên<input name="name" required placeholder="Nguyễn Văn An"></label>
      <label>Vai trò<select name="role"><option value="">Chọn vai trò</option><option value="qa">QA Engineer</option><option value="dev">Developer</option></select></label>
      <label class="check"><input type="checkbox" required>Đồng ý điều khoản</label>
      <button>Lưu hồ sơ</button>${status('profile-status')}</form>`;
    listen('form','submit', event => {
      event.preventDefault();
      const name = query('input[name="name"]').value.trim();
      const role = query('select');
      if (!name || !role.value) show('profile-status','Hãy nhập tên và chọn vai trò','error');
      else show('profile-status','Đã lưu hồ sơ: ' + name + ' (' + role.selectedOptions[0].textContent + ')');
    });
  },
  todo() {
    root.innerHTML = heading('Việc cần làm', 'Thêm công việc để luyện nhập liệu và kiểm tra danh sách.') + `
      <form><label>Việc mới<input name="task" placeholder="Thêm một công việc"></label><button>Thêm việc</button></form><ul class="tasks"></ul>`;
    function add(name) {
      const item = document.createElement('li');
      item.dataset.testid = 'todo-item';
      item.innerHTML = '<label class="check"><input type="checkbox"><span data-testid="todo-title"></span></label><button class="small secondary">Xóa</button>';
      item.querySelector('span').textContent = name;
      item.querySelector('button').addEventListener('click',() => item.remove());
      query('ul').append(item);
    }
    add('Cài Playwright');
    listen('form','submit',event => {
      event.preventDefault();
      const input = query('input[name="task"]');
      if (input.value.trim()) add(input.value.trim());
      input.value = '';
      input.focus();
    });
  },
  shop() {
    const products = [['Bàn phím cơ',750000],['Chuột không dây',320000],['Tai nghe',540000]];
    const currency = amount => amount.toLocaleString('vi-VN') + ' ₫';
    root.innerHTML = heading('Cửa hàng demo', 'Chọn sản phẩm và kiểm tra tổng giỏ hàng.') +
      `<ul class="products">${products.map(([name, price], index) => `<li><div><strong>${name}</strong><span>${currency(price)}</span></div><button class="small secondary" data-item="${index}">Thêm vào giỏ</button></li>`).join('')}</ul>
      <div class="summary"><strong data-testid="total"></strong><div class="buttons"><button id="checkout">Đặt hàng</button><button class="secondary" id="clear">Xóa giỏ</button></div></div>${status('order-status')}`;
    let total = 0;
    const update = () => {
      query('[data-testid="total"]').textContent = 'Tổng tiền: ' + currency(total);
      query('#checkout').disabled = total === 0;
      query('#clear').disabled = total === 0;
    };
    update();
    root.querySelectorAll('[data-item]').forEach(button => button.addEventListener('click', () => {
      total += products[Number(button.dataset.item)][1]; update(); show('order-status','');
    }));
    listen('#clear','click',() => { total = 0; update(); show('order-status','Đã xóa giỏ hàng','neutral'); });
    listen('#checkout','click',() => { total = 0; update(); show('order-status','Đặt hàng thành công'); });
  },
  table() {
    const records = [['Mai Linh','QA Engineer','Đang hoạt động'],['Tuấn Anh','Developer','Tạm dừng'],['Gia Hân','Product','Đang hoạt động']];
    root.innerHTML = heading('Danh sách thành viên', 'Nhập tên để tìm thành viên trong bảng.') + `
      <label>Tìm thành viên<input type="search" placeholder="Ví dụ Mai Linh"></label>
      <table><thead><tr><th scope="col">Tên</th><th scope="col">Vai trò</th><th scope="col">Trạng thái</th></tr></thead><tbody></tbody></table><p id="empty" hidden>Không tìm thấy thành viên.</p>`;
    const update = () => {
      const value = query('input').value.trim().toLowerCase();
      const matches = records.filter(([name]) => name.toLowerCase().includes(value));
      query('tbody').innerHTML = matches.map(([name, role, state]) =>
        `<tr data-testid="member-row"><td>${name}</td><td>${role}</td><td data-testid="member-state">${state}</td></tr>`).join('');
      query('#empty').hidden = matches.length > 0;
    };
    listen('input','input',update);
    update();
  },
  network() {
    root.innerHTML = heading('Danh mục sản phẩm', 'Mô phỏng phản hồi và kiểm tra giao diện xử lý trạng thái.') + `
      <label>Phản hồi mô phỏng<select><option value="ok">200 · Thành công</option><option value="error">503 · Dịch vụ lỗi</option><option value="slow">200 · Phản hồi chậm</option><option value="empty">200 · Danh sách rỗng</option></select></label>
      <button>Gọi API</button>${status('api-status')}<ul class="results"></ul>`;
    const abort = new AbortController();
    let timer;
    cleanup = () => { abort.abort(); clearTimeout(timer); };
    listen('button','click',async () => {
      const mode = query('select').value;
      query('ul').replaceChildren();
      query('button').disabled = true;
      show('api-status','Đang gọi API…','neutral');
      try {
        if (mode === 'slow' || mode === 'error') await new Promise(resolve => {
          timer = setTimeout(resolve, mode === 'slow' ? 1500 : 300);
          abort.signal.addEventListener('abort',resolve,{once:true});
        });
        if (abort.signal.aborted) return;
        const response = mode === 'error' ? new Response(null, {status:503}) :
          mode === 'empty' ? new Response('[]') : await fetch('api/products.json',{signal:abort.signal});
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        if (abort.signal.aborted) return;
        data.forEach(({name}) => {
          const node = document.createElement('li');
          node.dataset.testid = 'api-product';
          node.textContent = name;
          query('ul').append(node);
        });
        show('api-status',data.length ? 'Đã tải ' + data.length + ' sản phẩm' : 'Danh mục chưa có sản phẩm');
      } catch {
        if (!abort.signal.aborted) show('api-status','Không thể tải dữ liệu','error');
      } finally {
        if (!abort.signal.aborted) query('button').disabled = false;
      }
    });
  },
  discount() {
    root.innerHTML = heading('Mã giảm giá','SAVE10 giảm 10% khi tạm tính từ 500.000 ₫. Số tiền giảm làm tròn đến đồng.') + `
      <form><label>Tạm tính (VND)<input type="number" name="subtotal" min="0" max="1000000000" step="1" required></label>
      <label>Mã ưu đãi<input name="code" required></label>
      <button>Áp dụng mã</button>${status('discount-status')}</form>
      <p><strong data-testid="payable">Tổng thanh toán: 0 ₫</strong></p>`;
    listen('form','submit',event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const subtotal = Number(data.get('subtotal'));
      const validCode = String(data.get('code')).trim().toUpperCase() === 'SAVE10';
      const eligible = validCode && subtotal >= 500_000;
      const total = eligible ? subtotal - Math.round(subtotal * 0.1) : subtotal;
      const message = !validCode ? 'Mã ưu đãi không hợp lệ' :
        eligible ? 'Áp dụng mã SAVE10' : 'Đơn hàng chưa đạt 500.000 ₫';
      show('discount-status',message,eligible ? 'success' : 'error');
      query('[data-testid="payable"]').textContent = 'Tổng thanh toán: ' + total.toLocaleString('vi-VN') + ' ₫';
    });
  },
  permissions() {
    root.innerHTML = heading('Yêu cầu hoàn tiền','Chọn một vai trò mô phỏng để kiểm tra điều khiển trên giao diện.') + `
      <label>Vai trò thử nghiệm<select><option value="viewer">Người xem</option><option value="manager">Quản lý</option></select></label>
      <p>Đơn QA-2048 · Yêu cầu hoàn tiền 320.000 ₫</p>
      <button data-testid="approve-refund" disabled>Phê duyệt hoàn tiền</button>${status('refund-status','Đang chờ phê duyệt')}`;
    let approved = false;
    const update = () => { query('button').disabled = approved || query('select').value !== 'manager'; };
    listen('select','change',update);
    listen('button','click',() => {
      if (query('button').disabled) return;
      approved = true;
      update();
      show('refund-status','Yêu cầu đã được phê duyệt');
    });
  },
  frame() {
    root.innerHTML = heading('Khung xác nhận', 'Biểu mẫu bên dưới nằm trong tài liệu iframe riêng.') +
      '<iframe title="Biểu mẫu nhúng" class="nested-frame" src="practice.html?scenario=frame-inner&embed=1"></iframe>';
  },
  'frame-inner'() {
    root.innerHTML = `<form><label>Mã xác nhận<input inputmode="numeric" name="code" required placeholder="Nhập mã"></label>
      <button>Xác nhận mã</button>${status('frame-status')}</form>`;
    listen('form','submit',event => {
      event.preventDefault();
      if (query('input').value === '2468') show('frame-status','Đã xác nhận');
      else show('frame-status','Mã không đúng','error');
    });
  },
  upload() {
    root.innerHTML = heading('Tài liệu demo', 'Chọn tệp cục bộ hoặc tải một bản CSV mẫu.') + `
      <label>Tệp đính kèm<input type="file"></label>${status('file-status')}
      <a class="download" href="data:text/csv;charset=utf-8,id%2Cname%0A1%2CTest%20case%0A" download="academy.csv">Tải mẫu CSV</a>`;
    listen('input','change',() => {
      const file = query('input').files[0];
      show('file-status',file ? 'Đã chọn: ' + file.name : 'Chưa chọn tệp');
    });
  },
  keyboard() {
    root.innerHTML = heading('Nhận bản tin', 'Thử điều hướng form bằng phím Tab và Enter.') + `
      <form><label>Email nhận tin<input type="email" required placeholder="qa@example.test"></label>
      <button data-testid="subscribe">Đăng ký</button>${status('keyboard-status')}</form>`;
    listen('form','submit',event => { event.preventDefault(); show('keyboard-status','Đã đăng ký nhận tin'); });
  },
  popup() {
    root.innerHTML = heading('Lịch sử đặt hàng','Hóa đơn mẫu mở trong một tab riêng.') +
      '<a class="download" href="practice.html?scenario=invoice" target="_blank" rel="noopener">Mở hóa đơn</a>';
  },
  invoice() {
    root.innerHTML = heading('Hóa đơn mẫu','Mã đơn QA-2026 · Tổng 750.000 ₫');
  },
  dialog() {
    root.innerHTML = heading('Bản nháp','Thao tác xóa yêu cầu xác nhận trong trình duyệt.') +
      `<button class="danger">Xóa bản nháp</button>${status('delete-status')}`;
    listen('button','click',() => {
      if (window.confirm('Xóa bản nháp?')) {
        query('button').disabled = true;
        show('delete-status','Đã xóa bản nháp');
      } else show('delete-status','Đã hủy','neutral');
    });
  },
};

const selected = Object.hasOwn(screens,scenario) ? screens[scenario] : screens.login;
function reset() {
  cleanup();
  cleanup = () => {};
  selected();
}
reset();
window.academyDemo = { reset };
if (params.get('embed') === '1') document.body.classList.add('embedded');
