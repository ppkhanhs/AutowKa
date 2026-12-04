const base = (id, title, level, icon, tone, desc, task, hint, code, checks, preview=id) =>
  ({id,title,level,icon,tone,desc,task,hint,code,checks,preview});

export const labs = [
  base('login','Đăng nhập thành công','Cơ bản','terminal','violet','Điền form, tìm nút theo role và kiểm tra trang sau đăng nhập.',
    'Đăng nhập với qa@example.test và academy123. Kiểm tra heading “Khu vực thành viên” hiển thị.',
    'Dùng getByLabel cho Email và Mật khẩu. Dùng toBeVisible trên heading sau click.',
    `await page.getByLabel('Email').fill('qa@example.test');
await page.getByLabel('Mật khẩu').fill('academy123');
await page.getByRole('button', { name: 'Đăng nhập' }).click();
await expect(page.getByRole('heading', { name: 'Khu vực thành viên' })).toBeVisible();`,
    [['member','toBeVisible']]),
  base('invalid','Đăng nhập sai mật khẩu','Cơ bản','target','pink','Thiết kế negative test và xác nhận nội dung lỗi.',
    'Dùng email qa@example.test với mật khẩu sai. Kiểm tra status lỗi “Email hoặc mật khẩu không đúng”.',
    'Thử nhập “wrong” vào Mật khẩu và dùng toHaveText trên role status.',
    `await page.getByLabel('Email').fill('qa@example.test');
await page.getByLabel('Mật khẩu').fill('wrong');
await page.getByRole('button', { name: 'Đăng nhập' }).click();
await expect(page.getByRole('status')).toHaveText('Email hoặc mật khẩu không đúng');`,
    [['login-status','toHaveText','Email hoặc mật khẩu không đúng']], 'login'),
  base('dynamic','Nội dung tải bất đồng bộ','Cơ bản','timer','blue','Đợi dữ liệu xuất hiện bằng web-first assertion.',
    'Nhấn “Tải dữ liệu” và chờ status chuyển thành “Dữ liệu đã sẵn sàng”. Sau đó kiểm tra nút “Xem kết quả” đã được bật.',
    'Dùng toHaveText để đợi thông báo. Dùng toBeEnabled trên nút bị khóa ban đầu.',
    `await page.getByRole('button', { name: 'Tải dữ liệu' }).click();
await expect(page.getByRole('status')).toHaveText('Dữ liệu đã sẵn sàng');
await expect(page.getByRole('button', { name: 'Xem kết quả' })).toBeEnabled();`,
    [['load-status','toHaveText','Dữ liệu đã sẵn sàng'], ['show-results','toBeEnabled']]),
  base('form','Biểu mẫu hồ sơ','Cơ bản','file','teal','Điền input, chọn vai trò và xác nhận checkbox.',
    'Nhập “An Nguyễn”, chọn vai trò QA Engineer, đồng ý điều khoản và kiểm tra thông báo “Đã lưu hồ sơ: An Nguyễn (QA Engineer)”.',
    'Dùng selectOption("qa") cho Vai trò và check() cho checkbox.',
    `await page.getByLabel('Họ tên').fill('An Nguyễn');
await page.getByLabel('Vai trò').selectOption('qa');
await page.getByLabel('Đồng ý điều khoản').check();
await page.getByRole('button', { name: 'Lưu hồ sơ' }).click();
await expect(page.getByRole('status')).toHaveText('Đã lưu hồ sơ: An Nguyễn (QA Engineer)');`,
    [['profile-status','toHaveText','Đã lưu hồ sơ: An Nguyễn (QA Engineer)']]),
  base('todo','Danh sách công việc','Cơ bản','quiz','violet','Thêm công việc bằng Enter và kiểm tra số lượng.',
    'Thêm “Viết test đầu tiên” bằng ô Việc mới. Kiểm tra mục mới hiển thị và có 2 mục trong danh sách.',
    'Dùng press("Enter") sau khi fill. Dùng getByRole("listitem") với toHaveCount(2).',
    `await page.getByLabel('Việc mới').fill('Viết test đầu tiên');
await page.getByLabel('Việc mới').press('Enter');
await expect(page.getByText('Viết test đầu tiên', { exact: true })).toBeVisible();
await expect(page.getByRole('listitem')).toHaveCount(2);`,
    [['todo-title','toBeVisible','Viết test đầu tiên'], ['todo-item','toHaveCount',2]]),
  base('shop','Giỏ hàng & Checkout','Trung cấp','layers','pink','Lọc card đúng sản phẩm, kiểm tra tổng tiền rồi đặt hàng.',
    'Thêm “Bàn phím cơ”. Kiểm tra “Tổng tiền: 750.000 ₫” rồi nhấn “Đặt hàng” và kiểm tra “Đặt hàng thành công”.',
    'Dùng getByRole("listitem").filter({ hasText: "Bàn phím cơ" }) để tìm đúng nút.',
    `const item = page.getByRole('listitem').filter({ hasText: 'Bàn phím cơ' });
await item.getByRole('button', { name: 'Thêm vào giỏ' }).click();
await expect(page.getByTestId('total')).toHaveText('Tổng tiền: 750.000 ₫');
await page.getByRole('button', { name: 'Đặt hàng' }).click();
await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');`,
    [['total','toHaveText','Tổng tiền: 750.000 ₫'], ['order-status','toHaveText','Đặt hàng thành công']]),
  base('table','Tìm kiếm trong bảng dữ liệu','Trung cấp','search','blue','Lọc dữ liệu rồi kiểm tra số dòng và trạng thái.',
    'Tìm “Mai Linh”. Xác nhận bảng có 2 dòng tính cả tiêu đề và ô trạng thái “Đang hoạt động” hiển thị trong đúng dòng.',
    'Dùng getByRole("row") để đếm. Dùng filter({ hasText: "Mai Linh" }) rồi getByRole("cell").',
    `await page.getByLabel('Tìm thành viên').fill('Mai Linh');
await expect(page.getByRole('row')).toHaveCount(2);
const row = page.getByRole('row').filter({ hasText: 'Mai Linh' });
await expect(row.getByRole('cell', { name: 'Đang hoạt động' })).toBeVisible();`,
    [['member-row','toHaveCount',2], ['member-state','toBeVisible','Đang hoạt động']]),
  base('network','API chậm và lỗi HTTP','Trung cấp','network','teal','Chọn kịch bản 503 và kiểm tra thông báo lỗi của client.',
    'Chọn phản hồi lỗi 503, nhấn “Gọi API”, rồi kiểm tra status “Không thể tải dữ liệu”.',
    'Dùng selectOption("error") và toHaveText. Thử đổi phản hồi sang 200 để quan sát khác biệt.',
    `await page.getByLabel('Phản hồi mô phỏng').selectOption('error');
await page.getByRole('button', { name: 'Gọi API' }).click();
await expect(page.getByRole('status')).toHaveText('Không thể tải dữ liệu');`,
    [['api-status','toHaveText','Không thể tải dữ liệu']]),
  base('frame','Biểu mẫu trong iframe','Trung cấp','panel','violet','Dùng frameLocator để thao tác xuyên tài liệu nhúng.',
    'Trong iframe “Biểu mẫu nhúng”, điền mã 2468 rồi xác nhận. Kiểm tra báo “Đã xác nhận” trong frame.',
    'Tạo biến với page.frameLocator(\'iframe[title="Biểu mẫu nhúng"]\'). Định vị với getByLabel trong biến đó.',
    `const frame = page.frameLocator('iframe[title="Biểu mẫu nhúng"]');
await frame.getByLabel('Mã xác nhận').fill('2468');
await frame.getByRole('button', { name: 'Xác nhận mã' }).click();
await expect(frame.getByRole('status')).toHaveText('Đã xác nhận');`,
    [['frame-status','toHaveText','Đã xác nhận']]),
  base('upload','Upload & download','Trung cấp','download','blue','Gán tệp mẫu và kiểm tra tên mà UI nhận được.',
    'Gán tệp tên notes.txt vào “Tệp đính kèm” và kiểm tra status “Đã chọn: notes.txt”. Dùng link trong demo để thử tải CSV.',
    'Bộ chạy web tạo một tệp mẫu từ tên. Spec tải xuống dùng Buffer như bài học Upload và download.',
    `await page.getByLabel('Tệp đính kèm').setInputFiles('notes.txt');
await expect(page.getByRole('status')).toHaveText('Đã chọn: notes.txt');`,
    [['file-status','toHaveText','Đã chọn: notes.txt']]),
  base('keyboard','Điều hướng bằng bàn phím','Trung cấp','keyboard','teal','Kiểm tra thứ tự focus và kích hoạt nút bằng Enter.',
    'Đưa focus vào “Email nhận tin”, nhập email hợp lệ rồi nhấn Tab. Kiểm tra focus ở “Đăng ký”, kích hoạt bằng Enter và xác nhận “Đã đăng ký nhận tin”.',
    'Dùng focus(), press("Tab"), toBeFocused() và press("Enter") trên nút.',
    `const email = page.getByLabel('Email nhận tin');
await email.focus();
await email.fill('qa@example.test');
await email.press('Tab');
const button = page.getByRole('button', { name: 'Đăng ký' });
await expect(button).toBeFocused();
await button.press('Enter');
await expect(page.getByRole('status')).toHaveText('Đã đăng ký nhận tin');`,
    [['subscribe','toBeFocused'], ['keyboard-status','toHaveText','Đã đăng ký nhận tin']]),
  base('discount','Giá trị biên của mã giảm giá','Trung cấp','target','teal','So sánh hai giá trị sát nhau và kiểm tra cả thông báo lẫn tổng tiền.',
    'Thử SAVE10 với 499999 đồng. Xác minh “Đơn hàng chưa đạt 500.000 ₫” và tổng 499.999 ₫. Thử tiếp với đúng 500000 đồng, xác minh “Áp dụng mã SAVE10” và tổng 450.000 ₫.',
    'Tạo biến locator cho ô tạm tính, nút và vùng tổng. Mỗi lần đổi tạm tính cần bấm “Áp dụng mã” trước assertion.',
    `const amount = page.getByLabel('Tạm tính (VND)');
const apply = page.getByRole('button', { name: 'Áp dụng mã' });
const total = page.getByTestId('payable');
await page.getByLabel('Mã ưu đãi').fill('SAVE10');
await amount.fill('499999');
await apply.click();
await expect(page.getByRole('status')).toHaveText('Đơn hàng chưa đạt 500.000 ₫');
await expect(total).toHaveText('Tổng thanh toán: 499.999 ₫');
await amount.fill('500000');
await apply.click();
await expect(page.getByRole('status')).toHaveText('Áp dụng mã SAVE10');
await expect(total).toHaveText('Tổng thanh toán: 450.000 ₫');`,
    [['discount-status','toHaveText','Đơn hàng chưa đạt 500.000 ₫'], ['payable','toHaveText','Tổng thanh toán: 499.999 ₫'],
      ['discount-status','toHaveText','Áp dụng mã SAVE10'], ['payable','toHaveText','Tổng thanh toán: 450.000 ₫']]),
  base('permissions','Phân quyền trên giao diện','Trung cấp','layers','blue','Dùng hai vai trò mô phỏng để kiểm tra luồng phê duyệt hoàn tiền.',
    'Chọn Người xem và xác nhận nút phê duyệt bị khóa. Chuyển sang Quản lý, xác nhận có thể bấm nút rồi kiểm tra thông báo “Yêu cầu đã được phê duyệt”.',
    'Dùng selectOption với viewer và manager. Kiểm tra đây là phân quyền trên giao diện mô phỏng. API của ứng dụng thật cần test quyền riêng.',
    `const role = page.getByLabel('Vai trò thử nghiệm');
const approve = page.getByRole('button', { name: 'Phê duyệt hoàn tiền' });
await role.selectOption('viewer');
await expect(approve).toBeDisabled();
await role.selectOption('manager');
await expect(approve).toBeEnabled();
await approve.click();
await expect(page.getByRole('status')).toHaveText('Yêu cầu đã được phê duyệt');`,
    [['approve-refund','toBeDisabled'], ['approve-refund','toBeEnabled'],
      ['refund-status','toHaveText','Yêu cầu đã được phê duyệt']]),
  base('api-recovery','Phục hồi giao diện sau lỗi 503','Trung cấp','network','teal','Kiểm tra người dùng có thể gọi lại API và thấy danh sách đầy đủ.',
    'Gọi API với chế độ 503 và kiểm tra “Không thể tải dữ liệu”. Đổi sang 200, gọi lại và kiểm tra “Đã tải 3 sản phẩm” cùng 3 phần tử trong danh sách.',
    'Hãy assert lỗi trước khi đổi chế độ. Dùng toHaveCount(3) sau khi kiểm tra trạng thái thành công.',
    `const mode = page.getByLabel('Phản hồi mô phỏng');
const load = page.getByRole('button', { name: 'Gọi API' });
const status = page.getByRole('status');
await mode.selectOption('error');
await load.click();
await expect(status).toHaveText('Không thể tải dữ liệu');
await mode.selectOption('ok');
await load.click();
await expect(status).toHaveText('Đã tải 3 sản phẩm');
await expect(page.getByRole('listitem')).toHaveCount(3);`,
    [['api-status','toHaveText','Không thể tải dữ liệu'], ['api-status','toHaveText','Đã tải 3 sản phẩm'],
      ['api-product','toHaveCount',3]], 'network'),
  base('api-contract','Hợp đồng dữ liệu danh mục','Trung cấp','book','blue','Kiểm tra status, kiểu nội dung, trường bắt buộc và giá trị khi dùng Playwright Test.',
    'Gọi GET /api/products.json. Xác minh HTTP thành công, content type JSON, có sản phẩm, ID kiểu số và duy nhất, tên kiểu chuỗi, giá kiểu số không âm. Chạy spec bằng Playwright Test trên máy.',
    'Dùng page.request trong spec tải về. Kiểm tra mỗi dòng trước khi kiểm tra tính duy nhất của ID.',
    `const url = new URL('/api/products.json', page.url()).href;
const response = await page.request.get(url);
await expect(response).toBeOK();
expect(response.headers()['content-type']).toContain('application/json');
const products = await response.json();
expect(Array.isArray(products)).toBe(true);
expect(products.length).toBeGreaterThan(0);
for (const product of products) {
  expect(product).toMatchObject({
    id: expect.any(Number), name: expect.any(String), price: expect.any(Number),
  });
  expect(product.price).toBeGreaterThanOrEqual(0);
}
expect(new Set(products.map(product => product.id)).size).toBe(products.length);`, [], 'network'),
  base('popup','Popup hóa đơn','Nâng cao','panel','orange','Đợi tab mới bằng sự kiện popup trong Playwright Test.',
    'Mở hóa đơn trong tab mới và kiểm tra heading “Hóa đơn mẫu”. Kịch bản này dùng sự kiện browser trong Playwright Test.',
    'Đăng ký page.waitForEvent("popup") trước khi click.',
    `const pending = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Mở hóa đơn' }).click();
const popup = await pending;
await expect(popup.getByRole('heading', { name: 'Hóa đơn mẫu' })).toBeVisible();`, []),
  base('dialog','Hộp thoại xác nhận','Nâng cao','help','pink','Xử lý JavaScript confirm với sự kiện dialog.',
    'Nhấn “Xóa bản nháp”, accept hộp thoại và kiểm tra thông báo “Đã xóa bản nháp”. Kịch bản này dùng sự kiện browser trong Playwright Test.',
    'Dùng page.once("dialog", async dialog => { await dialog.accept(); }) trước click.',
    `page.once('dialog', async dialog => { await dialog.accept(); });
await page.getByRole('button', { name: 'Xóa bản nháp' }).click();
await expect(page.getByRole('status')).toHaveText('Đã xóa bản nháp');`, []),
];

export const labPath = lab => 'practice.html?scenario=' + encodeURIComponent(lab.preview);

export function writeSpec(lab, source) {
  const body = lab.id === 'upload'
    ? source.replace(/\.setInputFiles\((['"])([a-zA-Z0-9_.-]+)\1\)/g, (_, quote, name) =>
      '.setInputFiles({ name: ' + quote + name + quote + ", mimeType: 'text/plain', buffer: Buffer.from('Playwright Academy') })")
    : source;
  return [
    "import { test, expect } from '@playwright/test';", '',
    'test(' + JSON.stringify(lab.title) + ', async ({ page }) => {',
    "  const base = process.env.BASE_URL ?? 'http://localhost:4173';",
    '  await page.goto(new URL(' + JSON.stringify(labPath(lab)) + ', base).href);',
    ...body.split('\n').map(line => '  ' + line), '});', '',
  ].join('\n');
}
