const base = (id, title, level, icon, tone, desc, task, hint, code, checks, preview=id) =>
  ({id,title,level,icon,tone,desc,task,hint,code,checks,preview});

export const labs = [
  base('login','Đăng nhập thành công','Cơ bản','terminal','violet','Điền biểu mẫu, tìm nút theo vai trò và kiểm tra màn hình sau khi đăng nhập.',
    'Đăng nhập bằng email qa@example.test và mật khẩu academy123. Sau đó kiểm tra xem tiêu đề “Khu vực thành viên” đã xuất hiện chưa.',
    'Dùng getByLabel để tìm hai ô Email và Mật khẩu. Sau khi bấm đăng nhập, dùng toBeVisible để kiểm tra tiêu đề.',
    `await page.getByLabel('Email').fill('qa@example.test');
await page.getByLabel('Mật khẩu').fill('academy123');
await page.getByRole('button', { name: 'Đăng nhập' }).click();
await expect(page.getByRole('heading', { name: 'Khu vực thành viên' })).toBeVisible();`,
    [['member','toBeVisible']]),
  base('invalid','Đăng nhập sai mật khẩu','Cơ bản','target','pink','Thử đăng nhập sai mật khẩu và kiểm tra thông báo người dùng nhận được.',
    'Nhập email qa@example.test và một mật khẩu sai. Kiểm tra vùng thông báo có nội dung “Email hoặc mật khẩu không đúng”.',
    'Bạn có thể nhập “wrong” vào ô Mật khẩu. Tìm vùng thông báo theo role status rồi dùng toHaveText để kiểm tra nội dung.',
    `await page.getByLabel('Email').fill('qa@example.test');
await page.getByLabel('Mật khẩu').fill('wrong');
await page.getByRole('button', { name: 'Đăng nhập' }).click();
await expect(page.getByRole('status')).toHaveText('Email hoặc mật khẩu không đúng');`,
    [['login-status','toHaveText','Email hoặc mật khẩu không đúng']], 'login'),
  base('dynamic','Nội dung tải bất đồng bộ','Cơ bản','timer','blue','Chờ dữ liệu tải xong bằng phép kiểm tra tự thử lại của Playwright.',
    'Nhấn “Tải dữ liệu” và chờ thông báo “Dữ liệu đã sẵn sàng”. Sau đó kiểm tra nút “Xem kết quả” đã cho phép bấm.',
    'Dùng toHaveText để chờ đúng nội dung thông báo. Nút bị khóa lúc đầu, nên dùng toBeEnabled để chờ nút bật.',
    `await page.getByRole('button', { name: 'Tải dữ liệu' }).click();
await expect(page.getByRole('status')).toHaveText('Dữ liệu đã sẵn sàng');
await expect(page.getByRole('button', { name: 'Xem kết quả' })).toBeEnabled();`,
    [['load-status','toHaveText','Dữ liệu đã sẵn sàng'], ['show-results','toBeEnabled']]),
  base('form','Biểu mẫu hồ sơ','Cơ bản','file','teal','Điền tên, chọn vai trò và đánh dấu ô đồng ý điều khoản.',
    'Nhập “An Nguyễn”, chọn vai trò QA Engineer, đồng ý điều khoản và kiểm tra thông báo “Đã lưu hồ sơ: An Nguyễn (QA Engineer)”.',
    'Dùng selectOption("qa") để chọn vai trò QA Engineer và check() để đánh dấu ô đồng ý điều khoản.',
    `await page.getByLabel('Họ tên').fill('An Nguyễn');
await page.getByLabel('Vai trò').selectOption('qa');
await page.getByLabel('Đồng ý điều khoản').check();
await page.getByRole('button', { name: 'Lưu hồ sơ' }).click();
await expect(page.getByRole('status')).toHaveText('Đã lưu hồ sơ: An Nguyễn (QA Engineer)');`,
    [['profile-status','toHaveText','Đã lưu hồ sơ: An Nguyễn (QA Engineer)']]),
  base('todo','Danh sách công việc','Cơ bản','quiz','violet','Thêm công việc bằng Enter và kiểm tra số lượng.',
    'Nhập “Viết test đầu tiên” vào ô Việc mới và nhấn Enter. Kiểm tra việc vừa thêm đã hiển thị và danh sách có đúng 2 mục.',
    'Sau khi điền bằng fill, dùng press("Enter"). Đếm các mục bằng getByRole("listitem") và toHaveCount(2).',
    `await page.getByLabel('Việc mới').fill('Viết test đầu tiên');
await page.getByLabel('Việc mới').press('Enter');
await expect(page.getByText('Viết test đầu tiên', { exact: true })).toBeVisible();
await expect(page.getByRole('listitem')).toHaveCount(2);`,
    [['todo-title','toBeVisible','Viết test đầu tiên'], ['todo-item','toHaveCount',2]]),
  base('shop','Giỏ hàng & Checkout','Trung cấp','layers','pink','Chọn đúng sản phẩm trong danh sách, kiểm tra tổng tiền rồi đặt hàng.',
    'Thêm “Bàn phím cơ” vào giỏ và kiểm tra dòng “Tổng tiền: 750.000 ₫”. Nhấn “Đặt hàng” rồi kiểm tra thông báo “Đặt hàng thành công”.',
    'Tìm dòng sản phẩm bằng getByRole("listitem").filter({ hasText: "Bàn phím cơ" }), rồi tìm nút thêm hàng bên trong dòng đó.',
    `const item = page.getByRole('listitem').filter({ hasText: 'Bàn phím cơ' });
await item.getByRole('button', { name: 'Thêm vào giỏ' }).click();
await expect(page.getByTestId('total')).toHaveText('Tổng tiền: 750.000 ₫');
await page.getByRole('button', { name: 'Đặt hàng' }).click();
await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');`,
    [['total','toHaveText','Tổng tiền: 750.000 ₫'], ['order-status','toHaveText','Đặt hàng thành công']]),
  base('table','Tìm kiếm trong bảng dữ liệu','Trung cấp','search','blue','Lọc dữ liệu rồi kiểm tra số dòng và trạng thái.',
    'Tìm “Mai Linh”. Bảng phải còn 2 dòng nếu tính cả dòng tiêu đề. Kiểm tra ô “Đang hoạt động” nằm trên dòng của Mai Linh.',
    'Dùng getByRole("row") để đếm dòng. Lọc dòng với filter({ hasText: "Mai Linh" }) rồi tìm ô bên trong bằng getByRole("cell").',
    `await page.getByLabel('Tìm thành viên').fill('Mai Linh');
await expect(page.getByRole('row')).toHaveCount(2);
const row = page.getByRole('row').filter({ hasText: 'Mai Linh' });
await expect(row.getByRole('cell', { name: 'Đang hoạt động' })).toBeVisible();`,
    [['member-row','toHaveCount',2], ['member-state','toBeVisible','Đang hoạt động']]),
  base('network','API chậm và lỗi HTTP','Trung cấp','network','teal','Thử tình huống dịch vụ trả mã 503 và xem giao diện báo lỗi thế nào.',
    'Chọn phản hồi lỗi 503 rồi nhấn “Gọi API”. Kiểm tra vùng thông báo có nội dung “Không thể tải dữ liệu”.',
    'Dùng selectOption("error") để chọn tình huống lỗi và toHaveText để kiểm tra thông báo. Thử đổi sang 200 để so sánh.',
    `await page.getByLabel('Phản hồi mô phỏng').selectOption('error');
await page.getByRole('button', { name: 'Gọi API' }).click();
await expect(page.getByRole('status')).toHaveText('Không thể tải dữ liệu');`,
    [['api-status','toHaveText','Không thể tải dữ liệu']]),
  base('frame','Biểu mẫu trong iframe','Trung cấp','panel','violet','Chọn đúng iframe bằng frameLocator rồi thao tác trên biểu mẫu bên trong.',
    'Trong iframe “Biểu mẫu nhúng”, điền mã 2468 và bấm xác nhận. Kiểm tra thông báo “Đã xác nhận” ngay trong khung đó.',
    'Gán page.frameLocator(\'iframe[title="Biểu mẫu nhúng"]\') cho một biến. Gọi getByLabel trên biến đó để tìm ô nhập trong khung.',
    `const frame = page.frameLocator('iframe[title="Biểu mẫu nhúng"]');
await frame.getByLabel('Mã xác nhận').fill('2468');
await frame.getByRole('button', { name: 'Xác nhận mã' }).click();
await expect(frame.getByRole('status')).toHaveText('Đã xác nhận');`,
    [['frame-status','toHaveText','Đã xác nhận']]),
  base('upload','Upload & download','Trung cấp','download','blue','Chọn một tệp mẫu và kiểm tra tên tệp hiển thị trên trang.',
    'Chọn tệp notes.txt cho ô “Tệp đính kèm” và kiểm tra thông báo “Đã chọn: notes.txt”. Bấm liên kết trong demo để thử tải mẫu CSV xuống.',
    'Khi chạy trên web, bạn chỉ cần cung cấp tên để bộ chạy tạo tệp mẫu. Khi chạy spec tải về, nội dung tệp được tạo bằng Buffer như trong bài Upload và download tệp.',
    `await page.getByLabel('Tệp đính kèm').setInputFiles('notes.txt');
await expect(page.getByRole('status')).toHaveText('Đã chọn: notes.txt');`,
    [['file-status','toHaveText','Đã chọn: notes.txt']]),
  base('keyboard','Điều hướng bằng bàn phím','Trung cấp','keyboard','teal','Dùng Tab để di chuyển giữa các trường và Enter để bấm nút.',
    'Đặt con trỏ vào ô “Email nhận tin”, nhập email hợp lệ rồi nhấn Tab. Kiểm tra tiêu điểm đã chuyển tới nút “Đăng ký”. Nhấn Enter và kiểm tra thông báo “Đã đăng ký nhận tin”.',
    'Dùng focus() để chọn ô nhập và press("Tab") để di chuyển. Dùng toBeFocused() để kiểm tra nút đang nhận tiêu điểm rồi gọi press("Enter") trên nút.',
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
    'Nhập 499999 đồng và áp dụng SAVE10. Kiểm tra thông báo “Đơn hàng chưa đạt 500.000 ₫” và tổng tiền 499.999 ₫. Thử lại với 500000 đồng. Lần này, bạn cần thấy “Áp dụng mã SAVE10” và tổng tiền 450.000 ₫.',
    'Đặt biến cho ô tạm tính, nút áp dụng và vùng hiển thị tổng tiền. Mỗi khi đổi số tiền, nhớ bấm lại “Áp dụng mã” rồi mới kiểm tra kết quả.',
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
    'Với vai trò Người xem, kiểm tra nút phê duyệt bị khóa. Chuyển sang Quản lý, kiểm tra nút đã bật rồi bấm nút. Bạn cần thấy thông báo “Yêu cầu đã được phê duyệt”.',
    'Dùng selectOption với viewer và manager. Bài này kiểm tra nút trên giao diện mô phỏng. Để biết máy chủ của ứng dụng thật có thực thi quyền hay không, cần kiểm tra riêng qua API.',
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
  base('api-recovery','Phục hồi giao diện sau lỗi 503','Trung cấp','network','teal','Thử tải lại danh mục sau khi API báo lỗi và kiểm tra danh sách sản phẩm.',
    'Chọn chế độ 503, gọi API và kiểm tra thông báo “Không thể tải dữ liệu”. Chuyển sang 200 rồi gọi lại. Kiểm tra thông báo “Đã tải 3 sản phẩm” và đếm đủ 3 mục trong danh sách.',
    'Kiểm tra thông báo lỗi trước khi đổi chế độ. Sau khi thấy thông báo thành công, dùng toHaveCount(3) để đếm sản phẩm.',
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
  base('api-contract','Hợp đồng dữ liệu danh mục','Trung cấp','book','blue','Dùng Playwright Test để kiểm tra mã HTTP, kiểu nội dung, các trường bắt buộc và giá trị của từng sản phẩm.',
    'Gửi GET /api/products.json. Kiểm tra yêu cầu thành công, phản hồi có kiểu nội dung JSON và danh sách có sản phẩm. Mỗi ID phải là số và không trùng. Tên phải là chuỗi, giá phải là số không âm. Chạy spec bằng Playwright Test trên máy.',
    'Trong spec tải về, dùng page.request để gọi API. Kiểm tra các trường của từng sản phẩm trước, sau đó đối chiếu ID trong cả danh sách để tìm giá trị trùng.',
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
  base('popup','Popup hóa đơn','Nâng cao','panel','orange','Dùng sự kiện popup để chờ tab mới mở trong Playwright Test.',
    'Mở hóa đơn ở tab mới và kiểm tra tiêu đề “Hóa đơn mẫu” trên tab đó. Chạy bài bằng Playwright Test để nhận sự kiện mở tab của trình duyệt.',
    'Gọi page.waitForEvent("popup") trước khi bấm liên kết mở hóa đơn.',
    `const pending = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Mở hóa đơn' }).click();
const popup = await pending;
await expect(popup.getByRole('heading', { name: 'Hóa đơn mẫu' })).toBeVisible();`, []),
  base('dialog','Hộp thoại xác nhận','Nâng cao','help','pink','Dùng sự kiện dialog để xử lý hộp thoại xác nhận của trình duyệt.',
    'Nhấn “Xóa bản nháp”, đồng ý trong hộp thoại rồi kiểm tra thông báo “Đã xóa bản nháp”. Chạy bài bằng Playwright Test để nhận sự kiện hộp thoại của trình duyệt.',
    'Trước khi bấm nút xóa, đăng ký page.once("dialog", async dialog => { await dialog.accept(); }) để đồng ý khi hộp thoại xuất hiện.',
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
