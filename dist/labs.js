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
