import { block, exampleTest, specFile } from './format.js';

export const interfaceExamples = {
  strategy: {
    title: 'Khách có thể đặt hàng sau khi thêm sản phẩm',
    context: 'Sau khi sửa nút đặt hàng, đội bán lẻ muốn một smoke test trả lời câu hỏi của người mua: giỏ trống có bị chặn và giỏ hợp lệ có đặt được hàng không? Công thức cộng nhiều dòng hàng có thể kiểm tra riêng ở lớp unit.',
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
    expected: 'Giỏ trống bị khóa ngay từ đầu. Sau khi chọn chuột, khách thấy 320.000 ₫, đặt được hàng và không thể gửi thêm một đơn từ giỏ vừa thanh toán.',
  },
  setup: {
    title: 'Kiểm tra máy mới của QA trong ngày đầu nhận dự án',
    context: 'Bạn vừa nhận repo demo và muốn biết Node, Chromium và web server có làm việc cùng nhau trước khi viết spec mới. Dùng ca đăng nhập có sẵn làm phép thử đầu tiên.',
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
    expected: 'Lệnh --list tìm được một ca. Khi chạy thật, runner khởi động demo nếu cần, điền form và kiểm tra khu vực thành viên. Mở HTML report để xem kết quả của Chromium.',
  },
  ts: {
    title: 'Tái sử dụng bước thêm việc nhưng giữ đúng thứ tự',
    context: 'Nhóm QA có hai đầu việc phải xuất hiện đúng thứ tự trên checklist phát hành. Một helper có kiểu Page giúp nhiều spec dùng cùng cách nhập, còn for…of chờ việc trước hoàn tất mới thêm việc sau.',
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
    expected: 'Danh sách có đúng ba dòng theo thứ tự. Nếu việc thứ hai bị bỏ sót hoặc hai việc bị đảo, assertion chỉ ra chênh lệch ngay trong mảng.',
  },
  'first-test': {
    title: 'Đăng nhập lại sau khi gõ nhầm mật khẩu',
    context: 'Bộ phận hỗ trợ nhận phản ánh rằng nhập sai một lần khiến khách khó đăng nhập lại. Hãy thực hiện cả hai lần trên cùng trang, chỉ sửa trường mật khẩu ở lần thứ hai.',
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
    expected: 'Lần đầu hiển thị lỗi. Lần hai vào được khu vực thành viên với cùng email mà không tải lại trang. Hai assertion cuối xác nhận người dùng thực sự vào được màn hình sau đăng nhập.',
  },
  'git-workflow': {
    title: 'Gửi một thay đổi nhỏ để reviewer kiểm tra ngưỡng giảm giá',
    context: 'Đội vừa nhận ticket về đơn 499.998 ₫ được áp sai mã SAVE10. Bộ demo đã có ca 499.999 ₫. Thêm đúng số tiền trong ticket để reviewer có thể chạy lại trường hợp khách gặp.',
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
    expected: 'Reviewer có thể chạy một lệnh để kiểm tra AC-02 và đối chiếu diff với ticket. Chỉ ghi “đạt” sau khi chính lần chạy đó thành công.',
  },
  'web-devtools': {
    title: 'Phân biệt API thiếu sản phẩm với UI bỏ sót một dòng',
    context: 'Nhân viên vận hành thấy danh mục có ít sản phẩm hơn dự kiến. Trong DevTools, lọc Network theo products.json và xem Response. Spec dưới đây tự đối chiếu tên trong JSON với chính các dòng người dùng nhìn thấy.',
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
    expected: 'Trên demo, cả ba tên trong Response xuất hiện theo thứ tự. Nếu status là 200 nhưng assertion cuối lỗi, so sánh mảng tên trong báo cáo với các phần tử của danh sách ở tab Elements.',
  },
  roles: {
    title: 'Kiểm tra trạng thái đúng người trong bảng thành viên',
    context: 'Hai thành viên đều đang hoạt động. Nếu spec tìm toàn trang theo chữ “Đang hoạt động”, nó vẫn có thể xanh khi trạng thái của Mai Linh sai. Khoanh phạm vi vào dòng của người cần kiểm tra.',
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
    context: 'Trong đợt thay form onboarding, có lỗi người dùng chọn QA Engineer nhưng màn hình xác nhận lại hiện Developer. Đi qua input, select và checkbox rồi kiểm tra dữ liệu hiển thị khi lưu.',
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
    expected: 'Form xác nhận đúng tên và nhãn vai trò. Nếu giá trị select đúng nhưng phần xác nhận hiển thị sai, báo cáo khoanh được lỗi vào bước xử lý sau khi gửi.',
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
    expected: 'Số dòng chuyển từ 1 sang 0 rồi trở về 3. Assertions tự đọc lại DOM trong thời hạn chờ, phù hợp cả khi đội giao diện thêm debounce cho ô tìm kiếm.',
  },
  wait: {
    title: 'Chỉ cho mở kết quả khi báo cáo đã tải xong',
    context: 'Ở màn báo cáo, nút xem kết quả xuất hiện ngay nhưng bị khóa trong khi tải. Người dùng có thể thao tác sau khi dữ liệu sẵn sàng, thời điểm này phụ thuộc tốc độ xử lý.',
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
    expected: 'Nút đổi từ khóa sang mở và hiển thị đúng hai kết quả. Nếu nút mở được nhưng danh sách rỗng, lỗi nằm ở assertion cuối.',
  },
  codegen: {
    title: 'Biến bản ghi thao tác mua chuột thành test hồi quy',
    context: 'Người kiểm thử ghi lại một lần mua chuột để bàn giao cho nhóm tự động hóa. Cửa hàng có ba nút cùng tên. Sau khi ghi, ràng buộc nút với sản phẩm rồi bổ sung assertion về số tiền.',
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
    expected: 'Đổi thứ tự sản phẩm vẫn chọn đúng chuột. Nếu giá bị cộng theo một sản phẩm khác, test dừng ngay trước khi đặt hàng.',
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
    expected: 'Thông báo lỗi và thông báo thành công đều xuất hiện bên trong iframe. Một thông báo trùng chữ ở trang cha sẽ không làm test đạt nhầm.',
  },
  pages: {
    title: 'Mở hóa đơn riêng và giữ trang lịch sử để tiếp tục làm việc',
    context: 'Nhân viên kế toán đối chiếu hóa đơn với đơn QA-2026. Liên kết mở tab mới nên test phải giữ được tham chiếu đến cả hai trang.',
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
    context: 'Hỗ trợ khách hàng cần xác nhận hai nhánh của hộp thoại xóa. Lần đầu chọn Hủy để giữ bản nháp, lần sau đồng ý xóa cũng trên bản nháp đó.',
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
    context: 'Người vận hành tải mẫu CSV, kiểm tra cột bắt buộc rồi chọn lại tệp đó trong form. Chỉ nhìn tên file sẽ bỏ sót trường hợp server trả nhầm nội dung.',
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
    expected: 'File tải được có hàng tiêu đề id,name và một hàng mẫu. Form hiển thị đúng tên sau khi chọn file. Demo minh họa bước chọn tệp trên máy.',
  },
  'responsive-locale': {
    title: 'Khách Việt dùng mã giảm giá trên màn hình rộng 390 px',
    context: 'Đội chuẩn bị chiến dịch trên điện thoại. Kiểm tra người dùng màn hình hẹp có nhập được mã và đọc tổng tiền theo định dạng VND. Cố định locale và múi giờ để tái hiện cùng môi trường.',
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
    expected: 'Tổng 450.000 ₫ nằm trong vùng nhìn và trang không buộc cuộn ngang ở độ rộng đã chọn. Demo cố định đơn vị VND; muốn kiểm tra chuyển ngày theo múi giờ, cần thêm một trường ngày vào ứng dụng đang kiểm thử.',
  },
};
