import { block, exampleTest, specFile } from './format.js';

export const interfaceExamples = {
  strategy: {
    title: 'Khách có thể đặt hàng sau khi thêm sản phẩm',
    context: 'Nhóm bán hàng vừa sửa nút “Đặt hàng”. Trước khi phát hành, họ muốn kiểm tra nhanh hai việc: khách chưa thể đặt khi giỏ trống và đặt được ngay khi đã thêm hàng. Các cách cộng giá nhiều dòng có thể kiểm tra riêng bằng unit test.',
    scenario: 'shop',
    blocks: [exampleTest('Giỏ có hàng mới được đặt', 'page', `
await page.goto('/practice.html?scenario=shop');
const checkout = page.getByRole('button', { name: 'Đặt hàng' });
await expect(checkout).toBeDisabled();

const mouse = page.getByRole('listitem').filter({ hasText: 'Chuột không dây' });
await mouse.getByRole('button', { name: 'Thêm vào giỏ' }).click();
await expect(page.getByTestId('total')).toHaveText('Tổng tiền: 320.000 ₫');
await checkout.click();

await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');
await expect(checkout).toBeDisabled();`)],
    expected: 'Ban đầu khách chưa bấm được “Đặt hàng”. Thêm chuột xong, khách thấy tổng 320.000 ₫ và đặt được hàng. Sau khi đặt, nút lại bị khóa vì giỏ đã trống.',
  },
  setup: {
    title: 'Kiểm tra máy mới của QA trong ngày đầu nhận dự án',
    context: 'Ngày đầu nhận dự án, bạn cần biết máy mình đã cài đúng Node.js và Chromium, đồng thời chạy được trang demo hay chưa. Hãy chạy test đăng nhập có sẵn trước khi viết test mới.',
    prep: 'Giải nén bộ demo, mở terminal tại thư mục có package-lock.json. Các lệnh dưới đây cũng dùng được trong repo Academy.',
    blocks: [block('Terminal', `node --version
npm ci
npx playwright --version
npx playwright install chromium

# Xem runner có tìm thấy ca đăng nhập trong đúng project
npx playwright test tests/practice.spec.ts --project=chromium --grep "đăng nhập thành công" --list

# Chạy chính ca vừa liệt kê với trình duyệt hiển thị
npx playwright test tests/practice.spec.ts --project=chromium --grep "đăng nhập thành công" --headed
npx playwright show-report`)],
    expected: 'Lệnh --list liệt kê đúng một test. Khi chạy test đó, Playwright khởi động demo nếu cần, điền biểu mẫu rồi kiểm tra màn hình thành viên. Bạn có thể mở báo cáo HTML để xem kết quả trên Chromium.',
  },
  ts: {
    title: 'Tái sử dụng bước thêm việc nhưng giữ đúng thứ tự',
    context: 'Nhóm QA thêm hai việc vào danh sách chuẩn bị phát hành. “Soát báo cáo smoke” phải đứng trước “Xác nhận phát hành”. Hàm addTask nhận một Page để nhiều test có thể dùng chung cách thêm việc. Vòng lặp for...of dùng await để thêm lần lượt.',
    scenario: 'todo',
    blocks: [specFile(`import { test, expect, type Page } from '@playwright/test';

async function addTask(page: Page, title: string): Promise<void> {
  await page.getByLabel('Việc mới').fill(title);
  await page.getByRole('button', { name: 'Thêm việc' }).click();
}

test('Giữ thứ tự các việc trong checklist phát hành', async ({ page }) => {
  await page.goto('/practice.html?scenario=todo');
  const tasks = ['Soát báo cáo smoke', 'Xác nhận phát hành'];
  for (const title of tasks) {
    await addTask(page, title);
  }

  // Demo có sẵn việc đầu tiên ngay khi mở trang.
  await expect(page.getByTestId('todo-title')).toHaveText(['Cài Playwright', ...tasks]);
});`)],
    expected: 'Danh sách phải có việc ban đầu và hai việc mới, theo đúng thứ tự trong mảng mong đợi. Nếu thiếu một việc hoặc hai việc đổi chỗ, báo cáo sẽ chỉ ra dòng khác nhau.',
  },
  'first-test': {
    title: 'Đăng nhập lại sau khi gõ nhầm mật khẩu',
    context: 'Khách báo rằng sau một lần gõ nhầm mật khẩu, họ khó đăng nhập lại. Thử nhập sai, chờ thông báo lỗi, rồi sửa riêng mật khẩu ngay trên trang đang mở.',
    scenario: 'login',
    blocks: [exampleTest('Thành viên sửa mật khẩu và đăng nhập lại', 'page', `
await page.goto('/practice.html?scenario=login');
const password = page.getByLabel('Mật khẩu');
const submit = page.getByRole('button', { name: 'Đăng nhập' });
await page.getByLabel('Email').fill('qa@example.test');
await password.fill('nhap-nham');
await submit.click();
await expect(page.getByRole('status')).toHaveText('Email hoặc mật khẩu không đúng');

await password.fill('academy123');
await submit.click();
await expect(page.getByRole('heading', { name: 'Khu vực thành viên' })).toBeVisible();
await expect(page.getByRole('button', { name: 'Đăng xuất' })).toBeVisible();`)],
    expected: 'Lần đầu, trang báo sai thông tin đăng nhập. Lần thứ hai, khách dùng lại cùng email và vào được khu vực thành viên mà không cần tải lại trang. Tiêu đề “Khu vực thành viên” và nút “Đăng xuất” xác nhận đã chuyển màn hình.',
  },
  'git-workflow': {
    title: 'Gửi một thay đổi nhỏ để reviewer kiểm tra ngưỡng giảm giá',
    context: 'Nhóm vừa nhận báo lỗi về đơn 499.998 ₫ được áp dụng nhầm mã SAVE10. Bộ demo đã kiểm tra đơn 499.999 ₫. Hãy thêm đúng số tiền khách đã gặp để người duyệt có thể chạy lại trường hợp này.',
    prep: 'Dùng repo luyện tập đã có Git và bộ demo. Chạy git switch -c qa/coupon-threshold rồi thêm phần tử sau vào mảng discounts của tests/release.spec.ts.',
    blocks: [block('Phần tử mới trong mảng discounts', `{
  requirement: 'AC-02',
  subtotal: '499998',
  code: 'SAVE10',
  status: 'Đơn hàng chưa đạt 500.000 ₫',
  total: '499.998',
  smoke: false,
},`), block('Terminal', `# Chạy riêng ca mới rồi kiểm tra diff trước khi commit
npm ci
npx playwright install chromium
npx playwright test tests/release.spec.ts --grep "499998" --project=chromium
git diff -- tests/release.spec.ts
git add tests/release.spec.ts
git diff --cached --stat
git diff --cached
git commit -m "test: cover coupon below minimum subtotal"`),
    block('Nội dung PR mẫu', `Điều kiện: Giỏ 499.998 ₫, mã SAVE10.
Kỳ vọng: Hiển thị lý do chưa đạt ngưỡng, tổng vẫn là 499.998 ₫.
Tái hiện: npx playwright test tests/release.spec.ts --grep "499998"
Bằng chứng: Điền kết quả chạy thực tế và liên kết đến báo cáo của PR.`)],
    expected: 'Người duyệt có thể chạy riêng AC-02 rồi so phần mã vừa thay đổi với nội dung phiếu báo lỗi. Ghi kết quả thực tế của lần chạy đó vào PR.',
  },
  'web-devtools': {
    title: 'Phân biệt API thiếu sản phẩm với UI bỏ sót một dòng',
    context: 'Danh mục trên màn hình có ít sản phẩm hơn nhân viên vận hành dự kiến. Trong DevTools, mở thẻ Network, tìm products.json và đọc phần Response. Test bên dưới so từng tên trong JSON với danh sách trên trang.',
    scenario: 'network',
    blocks: [exampleTest('Danh mục hiển thị đủ tên từ phản hồi GET', 'page', `
await page.goto('/practice.html?scenario=network');
const pending = page.waitForResponse(response =>
  new URL(response.url()).pathname === '/api/products.json' &&
  response.request().method() === 'GET');
await page.getByRole('button', { name: 'Gọi API' }).click();

const response = await pending;
expect(response.status()).toBe(200);
const products: { name: string }[] = await response.json();
expect(products.length).toBeGreaterThan(0);
await expect(page.getByRole('listitem')).toHaveText(products.map(p => p.name));`)],
    expected: 'Cả ba tên sản phẩm trong phản hồi phải xuất hiện đúng thứ tự. Nếu HTTP trả 200 mà phép so sánh cuối thất bại, hãy đối chiếu mảng tên trong báo cáo với các dòng nhìn thấy ở thẻ Elements.',
  },
  roles: {
    title: 'Kiểm tra trạng thái đúng người trong bảng thành viên',
    context: 'Trong bảng có hai người cùng mang trạng thái “Đang hoạt động”. Tìm dòng chữ đó trên toàn trang có thể làm test đạt ngay cả khi trạng thái của Mai Linh sai. Trước hết, hãy tìm đúng dòng có tên Mai Linh.',
    scenario: 'table',
    blocks: [exampleTest('Mai Linh có đúng vai trò và trạng thái', 'page', `
await page.goto('/practice.html?scenario=table');
const member = page.getByRole('row').filter({
  has: page.getByRole('cell', { name: 'Mai Linh', exact: true }),
});
await expect(member.getByRole('cell', { name: 'QA Engineer' })).toBeVisible();
await expect(member.getByTestId('member-state')).toHaveText('Đang hoạt động');

await page.getByLabel('Tìm thành viên').fill('Tuấn Anh');
await expect(member).toHaveCount(0);
const remaining = page.getByRole('row', { name: /Tuấn Anh/ });
await expect(remaining.getByTestId('member-state')).toHaveText('Tạm dừng');`)],
    expected: 'Trước khi lọc, vai trò và trạng thái phải thuộc cùng dòng Mai Linh. Sau khi lọc, dòng đó biến mất và trạng thái hiển thị thuộc về Tuấn Anh.',
  },
  actions: {
    title: 'Lưu hồ sơ sau khi hoàn thành các trường bắt buộc',
    context: 'Sau đợt sửa biểu mẫu hồ sơ, có người chọn QA Engineer nhưng lại thấy Developer trên màn hình xác nhận. Hãy điền tên, chọn vai trò, đánh dấu đồng ý điều khoản rồi xem thông báo sau khi lưu.',
    scenario: 'form',
    blocks: [exampleTest('Lưu đúng họ tên và vai trò vừa chọn', 'page', `
await page.goto('/practice.html?scenario=form');
await page.getByLabel('Họ tên').fill('Nguyễn An');
const role = page.getByLabel('Vai trò');
await role.selectOption({ label: 'QA Engineer' });
await expect(role).toHaveValue('qa');

const terms = page.getByRole('checkbox', { name: 'Đồng ý điều khoản' });
await terms.check();
await expect(terms).toBeChecked();
await page.getByRole('button', { name: 'Lưu hồ sơ' }).click();
await expect(page.getByRole('status')).toHaveText('Đã lưu hồ sơ: Nguyễn An (QA Engineer)');`)],
    expected: 'Thông báo phải có đúng tên và vai trò vừa chọn. Nếu ô chọn đã có giá trị qa nhưng thông báo vẫn hiện Developer, hãy kiểm tra bước xử lý sau khi gửi biểu mẫu.',
  },
  expect: {
    title: 'Tìm kiếm liên tiếp phải xóa kết quả cũ',
    context: 'Bộ phận chăm sóc khách hàng tìm đúng một nhân viên rồi tìm một tên không tồn tại. Giao diện từng báo “không tìm thấy” trong khi vẫn giữ dòng kết quả cũ.',
    scenario: 'table',
    blocks: [exampleTest('Kết quả cũ biến mất khi tìm kiếm không khớp', 'page', `
await page.goto('/practice.html?scenario=table');
const search = page.getByLabel('Tìm thành viên');
const rows = page.getByTestId('member-row');
await search.fill('Mai');
await expect(rows).toHaveCount(1);
await expect(rows.first()).toContainText('Mai Linh');

await search.fill('XYZ-404');
await expect(rows).toHaveCount(0);
await expect(page.getByText('Không tìm thấy thành viên.')).toBeVisible();
await search.clear();
await expect(rows).toHaveCount(3);`)],
    expected: 'Bảng lần lượt có 1 dòng, 0 dòng rồi trở lại 3 dòng khi xóa nội dung tìm kiếm. Các phép kiểm tra chờ bảng cập nhật nên vẫn dùng được nếu giao diện đợi người dùng ngừng gõ rồi mới lọc (debounce).',
  },
  wait: {
    title: 'Chỉ cho mở kết quả khi báo cáo đã tải xong',
    context: 'Trên trang báo cáo, người dùng thấy nút “Xem kết quả” ngay khi mở trang. Họ chỉ bấm được nút sau khi dữ liệu tải xong. Thời gian tải có thể khác nhau giữa các lần chạy.',
    scenario: 'dynamic',
    blocks: [exampleTest('Mở được báo cáo sau khi tải xong', 'page', `
await page.goto('/practice.html?scenario=dynamic');
const open = page.getByRole('button', { name: 'Xem kết quả' });
await expect(open).toBeDisabled();
await page.getByRole('button', { name: 'Tải dữ liệu' }).click();

await expect(open).toBeEnabled();
await open.click();
await expect(page.getByRole('listitem')).toHaveText([
  'Báo cáo QA',
  'Kết quả kiểm thử',
]);`)],
    expected: 'Sau khi bấm được “Xem kết quả”, người dùng phải thấy đúng hai mục. Nếu nút đã bật mà danh sách vẫn trống, phép kiểm tra danh sách sẽ báo lỗi.',
  },
  codegen: {
    title: 'Biến bản ghi thao tác mua chuột thành test hồi quy',
    context: 'Bạn ghi lại một lần mua chuột để đồng đội dùng làm test hồi quy. Ba sản phẩm đều có nút “Thêm vào giỏ”. Khi sửa bản ghi, hãy tìm dòng “Chuột không dây” trước khi bấm nút và kiểm tra cả số tiền đã cộng.',
    scenario: 'shop',
    prep: 'Từ thư mục bộ demo, chạy node server.mjs. Mở terminal thứ hai để chạy codegen, ghi thao tác rồi đóng Inspector. File spec phía dưới là bản đã chỉnh để chạy lại.',
    blocks: [block('Terminal', `npx playwright codegen "http://127.0.0.1:4173/practice.html?scenario=shop"`),
    exampleTest('Bản ghi mua chuột kiểm tra được đúng giá', 'page', `
await page.goto('/practice.html?scenario=shop');
// Nút có cùng tên trên ba dòng. Tên hàng xác định đúng dòng cần bấm.
const mouse = page.getByRole('listitem').filter({ hasText: 'Chuột không dây' });
await mouse.getByRole('button', { name: 'Thêm vào giỏ' }).click();
await expect(page.getByTestId('total')).toHaveText('Tổng tiền: 320.000 ₫');

await page.getByRole('button', { name: 'Đặt hàng' }).click();
await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');`)],
    expected: 'Dù danh sách đổi thứ tự, test vẫn chọn đúng chuột. Nếu giỏ cộng giá của sản phẩm khác, test báo lỗi ở tổng tiền, trước bước đặt hàng.',
  },
  frames: {
    title: 'Nhập lại mã xác nhận trong biểu mẫu nhúng',
    context: 'Một bước xác nhận của đối tác hiển thị trong iframe. Đội cần bảo đảm khách sửa được mã gõ nhầm ngay trong cùng khung. Demo dùng mã thử cố định 2468.',
    scenario: 'frame',
    blocks: [exampleTest('Biểu mẫu nhúng cho phép sửa mã xác nhận', 'page', `
await page.goto('/practice.html?scenario=frame');
const form = page.frameLocator('iframe[title="Biểu mẫu nhúng"]');
const code = form.getByLabel('Mã xác nhận');
const submit = form.getByRole('button', { name: 'Xác nhận mã' });
await code.fill('1111');
await submit.click();
await expect(form.getByRole('status')).toHaveText('Mã không đúng');

await code.fill('2468');
await submit.click();
await expect(form.getByRole('status')).toHaveText('Đã xác nhận');`)],
    expected: 'Cả hai thông báo, mã sai và xác nhận thành công, đều phải xuất hiện trong iframe. Nếu trang bên ngoài cũng có dòng chữ tương tự, test vẫn chỉ đọc thông báo trong khung.',
  },
  pages: {
    title: 'Mở hóa đơn riêng và giữ trang lịch sử để tiếp tục làm việc',
    context: 'Kế toán mở hóa đơn để đối chiếu với đơn QA-2026. Vì hóa đơn mở ở tab mới, test cần theo dõi cả tab hóa đơn lẫn tab lịch sử đặt hàng.',
    scenario: 'popup',
    blocks: [exampleTest('Hóa đơn mở ở tab riêng với đúng mã và số tiền', 'page', `
await page.goto('/practice.html?scenario=popup');
const opened = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Mở hóa đơn' }).click();
const invoice = await opened;
await expect(invoice.getByRole('heading')).toHaveText('Hóa đơn mẫu');
await expect(invoice.getByText('Mã đơn QA-2026 · Tổng 750.000 ₫')).toBeVisible();

await invoice.close();
await expect(page.getByRole('heading')).toHaveText('Lịch sử đặt hàng');
await expect(page.getByRole('link', { name: 'Mở hóa đơn' })).toBeVisible();`)],
    expected: 'Tab mới chứa đúng hóa đơn 750.000 ₫. Đóng hóa đơn xong, trang lịch sử vẫn cho phép mở lại chứng từ.',
  },
  dialogs: {
    title: 'Người dùng có thể đổi ý trước khi xóa bản nháp',
    context: 'Người dùng có thể bấm “Xóa bản nháp” rồi đổi ý. Hãy thử hủy ở lần đầu, sau đó bấm xóa lần nữa và đồng ý. Cả hai lần đều thao tác trên cùng một bản nháp.',
    scenario: 'dialog',
    blocks: [exampleTest('Hủy rồi xác nhận xóa bản nháp', 'page', `
await page.goto('/practice.html?scenario=dialog');
const remove = page.getByRole('button', { name: 'Xóa bản nháp' });
let prompt = '';
page.once('dialog', async dialog => {
  prompt = dialog.message();
  await dialog.dismiss();
});
await remove.click();
expect(prompt).toBe('Xóa bản nháp?');
await expect(page.getByRole('status')).toHaveText('Đã hủy');
await expect(remove).toBeEnabled();

page.once('dialog', dialog => dialog.accept());
await remove.click();
await expect(page.getByRole('status')).toHaveText('Đã xóa bản nháp');
await expect(remove).toBeDisabled();`)],
    expected: 'Nút xóa còn dùng được sau khi hủy. Khi đồng ý, trạng thái báo đã xóa và nút bị khóa để tránh gửi lại thao tác.',
  },
  files: {
    title: 'Kiểm tra mẫu CSV trước khi chọn làm tệp đính kèm',
    context: 'Nhân viên vận hành tải mẫu CSV, kiểm tra tên các cột rồi chọn chính tệp đó trong biểu mẫu. Tên tệp có thể vẫn đúng ngay cả khi máy chủ gửi nhầm nội dung.',
    scenario: 'upload',
    blocks: [specFile(`import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('Mẫu CSV có đúng cột và chọn lại được trong form', async ({ page }, testInfo) => {
  await page.goto('/practice.html?scenario=upload');
  const pending = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Tải mẫu CSV' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('academy.csv');

  const file = testInfo.outputPath('academy.csv');
  await download.saveAs(file);
  const rows = (await readFile(file, 'utf8')).trim().split(/\\r?\\n/);
  expect(rows).toEqual(['id,name', '1,Test case']);

  await page.getByLabel('Tệp đính kèm').setInputFiles(file);
  await expect(page.getByRole('status')).toHaveText('Đã chọn: academy.csv');
});`)],
    expected: 'Tệp CSV có dòng tiêu đề id,name và một dòng dữ liệu mẫu. Sau khi chọn lại tệp, biểu mẫu hiển thị đúng tên. Bài này kiểm tra đến bước chọn tệp trên máy.',
  },
  'responsive-locale': {
    title: 'Khách Việt dùng mã giảm giá trên màn hình rộng 390 px',
    context: 'Nhóm chuẩn bị chạy chương trình khuyến mãi trên điện thoại. Hãy thử nhập mã ở độ rộng 390 px và xem khách có đọc được tổng tiền bằng đồng Việt Nam hay không. Cố định locale và múi giờ để đồng đội thử lại trong cùng điều kiện.',
    scenario: 'discount',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });

test('Đọc được tổng sau ưu đãi trên màn hình hẹp', async ({ page }) => {
  await page.goto('/practice.html?scenario=discount');
  await page.getByLabel('Tạm tính (VND)').fill('500000');
  await page.getByLabel('Mã ưu đãi').fill('SAVE10');
  await page.getByRole('button', { name: 'Áp dụng mã' }).click();

  const total = page.getByTestId('payable');
  await expect(total).toHaveText('Tổng thanh toán: 450.000 ₫');
  await expect(total).toBeInViewport();
  const fits = await page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(fits).toBe(true);
});`)],
    expected: 'Khách thấy tổng 450.000 ₫ trong vùng nhìn và không cần cuộn ngang. Demo luôn hiển thị tiền VND. Để kiểm tra ngày thay đổi theo múi giờ, ứng dụng cần có trường ngày để đối chiếu.',
  },
};
