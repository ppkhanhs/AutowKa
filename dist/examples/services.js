import { block, exampleTest, specFile } from './format.js';

export const serviceExamples = {
  http: {
    title: 'Kiểm tra giá niêm yết trước khi mở bán',
    context: 'Đội thương mại chốt giá bàn phím mã 1 là 750.000 ₫ cho lần phát hành. Kiểm tra trực tiếp endpoint danh mục giúp phát hiện dữ liệu sai trước khi chạy luồng giỏ hàng đắt hơn.',
    blocks: [exampleTest('API niêm yết đúng giá bàn phím mã 1', 'request', `
const response = await request.get('/api/products.json');
expect(response.status()).toBe(200);
expect(response.headers()['content-type']).toContain('application/json');

const products: { id: number; name: string; price: number }[] = await response.json();
const matches = products.filter(product => product.id === 1);
expect(matches).toHaveLength(1);
expect(matches[0]).toMatchObject({ name: 'Bàn phím cơ', price: 750000 });`)],
    expected: 'Endpoint trả JSON thành công và chỉ có một bản ghi mang ID 1. Lỗi giá hiển thị rõ giá thực nhận ngay cả khi giao diện danh mục vẫn tải bình thường.',
  },
  mock: {
    title: 'Danh mục phục hồi sau một lần dịch vụ trả 503',
    context: 'Khi tải danh mục thất bại, khách phải thấy thông báo và có thể bấm thử lại. Giới hạn mock ở lần gọi đầu để kiểm tra lần thứ hai thực sự lấy dữ liệu từ endpoint demo.',
    scenario: 'network',
    blocks: [exampleTest('Thử lại sau HTTP 503 khôi phục danh sách', 'page', `
await page.route('**/api/products.json', route =>
  route.fulfill({ status: 503, json: { message: 'Tạm bảo trì' } }), { times: 1 });
await page.goto('/practice.html?scenario=network');
const load = page.getByRole('button', { name: 'Gọi API' });
await load.click();
await expect(page.getByRole('status')).toHaveText('Không thể tải dữ liệu');
await expect(page.getByRole('listitem')).toHaveCount(0);

await load.click();
await expect(page.getByRole('status')).toHaveText('Đã tải 3 sản phẩm');
await expect(page.getByRole('listitem')).toHaveText(['Bàn phím cơ', 'Chuột không dây', 'Tai nghe']);`)],
    expected: 'Lần đầu có thông báo lỗi và danh sách rỗng. Sau lần bấm thứ hai, lỗi được thay bằng thông báo thành công và đủ ba tên sản phẩm xuất hiện.',
  },
  response: {
    title: 'Đo đúng request phát sinh khi người dùng tải danh mục',
    context: 'Một trang gửi nhiều request khi khởi động. Để điều tra nút “Gọi API”, bắt riêng GET danh mục trước khi click rồi so số lượng sản phẩm trả về với thông báo trên màn hình.',
    scenario: 'network',
    blocks: [exampleTest('Thông báo tải khớp với phản hồi của lần bấm', 'page', `
await page.goto('/practice.html?scenario=network');
const pending = page.waitForResponse(response =>
  new URL(response.url()).pathname === '/api/products.json' &&
  response.request().method() === 'GET');
await page.getByRole('button', { name: 'Gọi API' }).click();

const response = await pending;
expect(response.status()).toBe(200);
const products = await response.json();
expect(products.length).toBeGreaterThan(0);
await expect(page.getByRole('status')).toHaveText('Đã tải ' + products.length + ' sản phẩm');
await expect(page.getByRole('listitem')).toHaveCount(products.length);`)],
    expected: 'Một HTTP 503 được báo ngay ở phép kiểm status. Nếu HTTP và JSON đều đúng mà số dòng lệch, test dừng ở phần hiển thị. Đặt điều kiện status sau khi bắt response giữ được sự phân biệt này.',
  },
  data: {
    title: 'Mỗi worker tự tạo một đơn nháp rồi dọn bản ghi của mình',
    context: 'Hai nhánh CI cùng dùng một môi trường thử. Dùng chung đơn hàng khiến một nhánh có thể xóa dữ liệu của nhánh kia. Tạo mã tham chiếu riêng cho từng lần chạy và giữ ID do API trả về.',
    project: true,
    prep: 'Mẫu dành cho staging có quyền tạo và xóa đơn thử. Đặt baseURL tới staging. Hợp đồng ví dụ dùng POST /api/drafts trả 201 và {id}, GET theo ID trả reference và status, DELETE trả 204. Điều chỉnh theo API của đội.',
    blocks: [specFile(`import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('Đơn nháp mới chỉ thuộc về case vừa chạy', async ({ request }) => {
  const reference = 'qa-' + randomUUID();
  const created = await request.post('/api/drafts', { data: { reference } });
  expect(created.status()).toBe(201);
  const { id } = await created.json();
  expect(typeof id).toBe('string');
  const url = '/api/drafts/' + encodeURIComponent(id);

  try {
    const saved = await request.get(url);
    await expect(saved).toBeOK();
    expect(await saved.json()).toMatchObject({ id, reference, status: 'draft' });
  } finally {
    // Dọn đúng đơn vừa tạo, kể cả khi kiểm tra nội dung bị lỗi.
    expect((await request.delete(url)).status()).toBe(204);
  }
});`)],
    expected: 'Những lần chạy song song dùng reference khác nhau. Mỗi lần đọc đúng bản ghi của mình và dọn nó khi kết thúc phần xác minh.',
  },
  'http-contract': {
    title: 'Chặn thay đổi kiểu price làm hỏng phép cộng ở giỏ hàng',
    context: 'Ứng dụng vẫn hiển thị được tên khi API vô tình trả price là chuỗi. Nhóm frontend cần biết mọi sản phẩm đều có ID duy nhất, tên có nội dung và giá nguyên không âm theo hợp đồng VND.',
    blocks: [exampleTest('Danh mục giữ hợp đồng mà giỏ hàng sử dụng', 'request', `
const response = await request.get('/api/products.json');
await expect(response).toBeOK();
expect(response.headers()['content-type']).toContain('application/json');
const items = await response.json();
expect(Array.isArray(items)).toBe(true);
expect(items.length).toBeGreaterThan(0);

const ids = new Set<number>();
for (const item of items) {
  expect(item).toMatchObject({ id: expect.any(Number), name: expect.any(String) });
  expect(item.name.trim().length).toBeGreaterThan(0);
  expect(Number.isInteger(item.price), 'Giá VND của ID ' + item.id).toBe(true);
  expect(item.price).toBeGreaterThanOrEqual(0);
  expect(ids.has(item.id), 'ID bị lặp: ' + item.id).toBe(false);
  ids.add(item.id);
}`)],
    expected: 'Thêm trường mô tả không làm gãy test. Đổi 750000 sang chuỗi, gửi tên rỗng hoặc trùng ID đều làm test báo đúng điều kiện vi phạm.',
  },
  'har-replay': {
    title: 'Ghi lại danh mục một lần rồi phát lại cho lần kiểm tra UI',
    context: 'Đội frontend cần tái hiện danh mục mà QA đã thấy. Ví dụ ghi riêng GET sản phẩm của demo vào HAR, sau đó mở một phiên độc lập dùng lại chính bản ghi.',
    scenario: 'network',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

test('Danh mục hiển thị lại từ HAR đã ghi', async ({ browser, page, baseURL }, testInfo) => {
  const har = testInfo.outputPath('catalog.har');
  const url = '**/api/products.json';
  const recording = await browser.newContext({ baseURL });
  try {
    await recording.routeFromHAR(har, { url, update: true, updateContent: 'embed' });
    const live = await recording.newPage();
    await live.goto('/practice.html?scenario=network');
    await live.getByRole('button', { name: 'Gọi API' }).click();
    await expect(live.getByRole('listitem')).toHaveCount(3);
  } finally {
    await recording.close(); // HAR được ghi xong khi context đóng.
  }

  await page.routeFromHAR(har, { url, notFound: 'abort' });
  await page.goto('/practice.html?scenario=network');
  await page.getByRole('button', { name: 'Gọi API' }).click();
  await expect(page.getByRole('listitem')).toHaveText(['Bàn phím cơ', 'Chuột không dây', 'Tai nghe']);
});`)],
    expected: 'Phiên thứ hai nhận đúng ba sản phẩm từ HAR. Khi cần tái hiện ở nhiều lần chạy khác nhau, giữ lại HAR đã kiểm tra và dùng riêng phần phát lại. Trang HTML và JavaScript vẫn lấy từ server demo.',
  },
  'graphql-contract': {
    title: 'Một truy vấn sản phẩm trả HTTP 200 nhưng có lỗi nghiệp vụ',
    context: 'Màn chi tiết hiển thị trắng khi backend nhận một mã hàng đã gỡ. Theo hợp đồng giả định của đội, mã hợp lệ trả sản phẩm, còn mã đã gỡ trả product bằng null và một lỗi PRODUCT_NOT_FOUND.',
    project: true,
    prep: 'Cần dịch vụ staging có POST /graphql, trường Query.product(id: ID!) cho phép null, sản phẩm SKU-1 tên Bàn phím cơ và mã REMOVED đã gỡ. Thiết lập baseURL và quyền đọc theo dự án.',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

const query = 'query Product($id: ID!) { product(id: $id) { id name } }';
for (const id of ['SKU-1', 'REMOVED']) {
  test('Tra cứu sản phẩm ' + id, async ({ request }) => {
    const response = await request.post('/graphql', { data: { query, variables: { id } } });
    expect(response.status()).toBe(200);
    const payload = await response.json();

    if (id === 'SKU-1') {
      expect(payload.errors).toBeUndefined();
      expect(payload.data.product).toEqual({ id, name: 'Bàn phím cơ' });
    } else {
      expect(payload.data.product).toBeNull();
      expect(payload.errors).toContainEqual(expect.objectContaining({
        path: ['product'],
        extensions: expect.objectContaining({ code: 'PRODUCT_NOT_FOUND' }),
      }));
    }
  });
}`)],
    expected: 'Cả hai request có thể trả 200. Hai test phân biệt thành công với lỗi bằng data, đường dẫn trường lỗi và mã lỗi đã thỏa thuận với backend.',
  },
  fixtures: {
    title: 'Cấp cho mỗi test một checklist đã sẵn sàng',
    context: 'Nhiều spec của đội bắt đầu bằng việc mở checklist và thêm “Soát release”. Gom thao tác chuẩn bị vào fixture. Mỗi test vẫn nhận một trang riêng nên thao tác xóa ở test này không làm mất việc ở test kia.',
    scenario: 'todo',
    blocks: [specFile(`import { test as base, expect, type Locator } from '@playwright/test';

const test = base.extend<{ releaseTask: Locator }>({
  releaseTask: async ({ page }, use) => {
    await page.goto('/practice.html?scenario=todo');
    await page.getByLabel('Việc mới').fill('Soát release');
    await page.getByRole('button', { name: 'Thêm việc' }).click();
    const row = page.getByRole('listitem').filter({ hasText: 'Soát release' });
    await expect(row).toHaveCount(1);
    await use(row);
    // Dữ liệu nằm trong DOM của page; fixture page sẽ đóng sau test.
  },
});

test('Có thể đánh dấu hoàn thành', async ({ releaseTask }) => {
  const checkbox = releaseTask.getByRole('checkbox');
  await checkbox.check();
  await expect(checkbox).toBeChecked();
});

test('Có thể xóa việc vừa tạo', async ({ releaseTask }) => {
  await releaseTask.getByRole('button', { name: 'Xóa' }).click();
  await expect(releaseTask).toHaveCount(0);
});`)],
    expected: 'Hai test đạt khi chạy riêng, cùng lúc hoặc đổi thứ tự. Nếu bước thêm việc hỏng, runner chỉ ra lỗi ở fixture trước khi vào logic từng test.',
  },
  auth: {
    title: 'Dùng lại phiên đăng nhập của kế toán trong một context mới',
    context: 'Bộ regression chỉ đọc hóa đơn. QA muốn đăng nhập một lần và xác nhận phiên đó dùng được ở một trình duyệt context khác. Demo đăng nhập của Academy chỉ lưu trạng thái trong DOM, nên ví dụ này dành cho ứng dụng có phiên thật.',
    project: true,
    prep: 'Staging cần /login, trang bảo vệ /invoices và phiên bằng cookie hoặc localStorage. Khai báo QA_EMAIL, QA_PASSWORD cho tài khoản thử và cấu hình baseURL. Điều chỉnh nhãn cùng heading theo ứng dụng.',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

test('Phiên kế toán mở được danh sách hóa đơn', async ({ page, browser, baseURL }) => {
  const { QA_EMAIL, QA_PASSWORD } = process.env;
  if (!QA_EMAIL || !QA_PASSWORD) throw new Error('Cần QA_EMAIL và QA_PASSWORD');
  await page.goto('/login');
  await page.getByLabel('Email').fill(QA_EMAIL);
  await page.getByLabel('Mật khẩu').fill(QA_PASSWORD);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('heading', { name: 'Trang kế toán' })).toBeVisible();

  const state = await page.context().storageState();
  const accounting = await browser.newContext({ baseURL, storageState: state });
  try {
    const invoices = await accounting.newPage();
    await invoices.goto('/invoices');
    await expect(invoices.getByRole('heading', { name: 'Hóa đơn' })).toBeVisible();
  } finally {
    await accounting.close();
  }
});`)],
    expected: 'Context mới mở thẳng trang hóa đơn. Nếu trang chuyển về đăng nhập, kiểm tra thời điểm chụp storageState và cơ chế lưu phiên thực tế. Ví dụ giữ state trong bộ nhớ cho một lần chạy.',
  },
  pom: {
    title: 'Gom thao tác giỏ hàng dùng chung cho nhiều spec',
    context: 'Nút “Thêm vào giỏ” lặp ở mọi dòng. Đội muốn việc chọn đúng dòng nằm ở một chỗ, còn người review spec vẫn đọc được sản phẩm nào đã mua và số tiền cần kiểm tra.',
    scenario: 'shop',
    blocks: [block('tests/pages/cart.ts', `import { type Page } from '@playwright/test';

export class Cart {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/practice.html?scenario=shop');
  }

  async add(name: string) {
    const row = this.page.getByRole('listitem').filter({ hasText: name });
    await row.getByRole('button', { name: 'Thêm vào giỏ' }).click();
  }

  get total() {
    return this.page.getByTestId('total');
  }
}`), specFile(`import { test, expect } from '@playwright/test';
import { Cart } from './pages/cart';

test('Cộng bàn phím và chuột vào cùng một giỏ', async ({ page }) => {
  const cart = new Cart(page);
  await cart.open();
  await cart.add('Bàn phím cơ');
  await cart.add('Chuột không dây');
  await expect(cart.total).toHaveText('Tổng tiền: 1.070.000 ₫');
});`)],
    expected: 'Hai thao tác dùng cùng phương thức add nhưng chọn hai dòng khác nhau. Tổng 1.070.000 ₫ nằm trực tiếp trong spec để reviewer đối chiếu với giá niêm yết.',
  },
  parameter: {
    title: 'Chạy riêng từng quy tắc chuẩn hóa mã ưu đãi',
    context: 'Khách thường dán mã từ email có chữ thường hoặc khoảng trắng. Cùng một luồng nhập mã nhưng mỗi biến thể cần tên test riêng để đội biết chính xác đầu vào nào bị hỏng.',
    scenario: 'discount',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

const inputs = [
  { name: 'chữ hoa', code: 'SAVE10' },
  { name: 'chữ thường', code: 'save10' },
  { name: 'khoảng trắng hai đầu', code: ' SAVE10 ' },
];
for (const input of inputs) {
  test('Chấp nhận mã có ' + input.name, async ({ page }) => {
    await page.goto('/practice.html?scenario=discount');
    await page.getByLabel('Tạm tính (VND)').fill('600000');
    await page.getByLabel('Mã ưu đãi').fill(input.code);
    await page.getByRole('button', { name: 'Áp dụng mã' }).click();

    await expect(page.getByRole('status')).toHaveText('Áp dụng mã SAVE10');
    await expect(page.getByTestId('payable')).toHaveText('Tổng thanh toán: 540.000 ₫');
  });
}`)],
    expected: 'Report liệt kê ba test độc lập. Với cùng đơn 600.000 ₫, cả ba dạng mã đều giảm 60.000 ₫.',
  },
  'role-matrix': {
    title: 'Người xem và quản lý xử lý cùng một yêu cầu hoàn tiền',
    context: 'Trước đợt phát hành, nhóm hỗ trợ cần xác nhận người xem chỉ đọc trạng thái, còn quản lý được phê duyệt đúng một lần. Mỗi dòng ma trận chạy trong phiên UI mô phỏng riêng của demo.',
    scenario: 'permissions',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

for (const role of ['viewer', 'manager']) {
  test('Quyền phê duyệt trên giao diện của ' + role, async ({ page }) => {
    await page.goto('/practice.html?scenario=permissions');
    await page.getByLabel('Vai trò thử nghiệm').selectOption(role);
    const approve = page.getByRole('button', { name: 'Phê duyệt hoàn tiền' });
    const status = page.getByRole('status');
    await expect(status).toHaveText('Đang chờ phê duyệt');

    if (role === 'viewer') {
      await expect(approve).toBeDisabled();
    } else {
      await expect(approve).toBeEnabled();
      await approve.click();
      await expect(status).toHaveText('Yêu cầu đã được phê duyệt');
      await expect(approve).toBeDisabled();
    }
  });
}`)],
    expected: 'Hai dòng ma trận cho kết quả khác nhau trên cùng điều khiển. Kết quả này xác nhận hành vi giao diện mô phỏng. Việc backend thực thi quyền cần được xác minh riêng ở môi trường dự án.',
  },
  'acceptance-criteria': {
    title: 'Chuyển câu “đơn đủ 500 nghìn được giảm 10%” thành tiêu chí kiểm được',
    context: 'Trong refinement, PO xác nhận “đủ” bao gồm chính xác 500.000 ₫. Viết ví dụ số cụ thể ngay trong ticket rồi đưa ca sát ngưỡng này vào smoke test của pull request.',
    scenario: 'discount',
    blocks: [block('Tiêu chí trong ticket', `AC-01 · Đơn vừa đủ ngưỡng
Cho giỏ hàng có tạm tính 500.000 ₫.
Khi khách áp dụng mã SAVE10,
thì màn hình xác nhận đã áp dụng mã và tổng thanh toán còn 450.000 ₫.`),
    specFile(`import { test, expect } from '@playwright/test';

test('AC-01 · Đơn đúng 500.000 đồng được hưởng ưu đãi', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/practice.html?scenario=discount');
  await page.getByLabel('Tạm tính (VND)').fill('500000');
  await page.getByLabel('Mã ưu đãi').fill('SAVE10');
  await page.getByRole('button', { name: 'Áp dụng mã' }).click();

  // Hai bằng chứng riêng: thông báo cho khách và số tiền họ phải trả.
  await expect(page.getByRole('status')).toHaveText('Áp dụng mã SAVE10');
  await expect(page.getByTestId('payable')).toHaveText('Tổng thanh toán: 450.000 ₫');
});`)],
    expected: 'Nếu lập trình viên dùng điều kiện lớn hơn 500.000 thay vì lớn hơn hoặc bằng, AC-01 thất bại ngay tại ngưỡng. ID xuất hiện trong report để PO tra ngược về ticket.',
  },
  boundaries: {
    title: 'Phân biệt sai ngưỡng, sai mã và sai cách làm tròn',
    context: 'Hai điều kiện quyết định giảm giá là mã hợp lệ và tổng đạt ngưỡng. Chọn các đầu vào chỉ khác một yếu tố mỗi lần, rồi thêm 500.005 ₫ để đi qua điểm làm tròn nửa đồng.',
    scenario: 'discount',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

const cases = [
  ['499999', 'SAVE10', 'Đơn hàng chưa đạt 500.000 ₫', '499.999'],
  ['500000', 'SAVE10', 'Áp dụng mã SAVE10', '450.000'],
  ['500001', 'SAVE10', 'Áp dụng mã SAVE10', '450.001'],
  ['500000', 'WRONG', 'Mã ưu đãi không hợp lệ', '500.000'],
  ['500005', 'SAVE10', 'Áp dụng mã SAVE10', '450.004'],
];
for (const [subtotal, code, message, total] of cases) {
  test(subtotal + ' đồng với ' + code, async ({ page }) => {
    await page.goto('/practice.html?scenario=discount');
    await page.getByLabel('Tạm tính (VND)').fill(subtotal);
    await page.getByLabel('Mã ưu đãi').fill(code);
    await page.getByRole('button', { name: 'Áp dụng mã' }).click();
    await expect(page.getByRole('status')).toHaveText(message);
    await expect(page.getByTestId('payable')).toHaveText('Tổng thanh toán: ' + total + ' ₫');
  });
}`)],
    expected: 'Có năm dòng kết quả. Với 500.005 ₫, số giảm 50.000,5 ₫ được làm tròn thành 50.001 ₫ nên khách trả 450.004 ₫. Dữ liệu kỳ vọng viết sẵn giúp phát hiện lỗi làm tròn trong ứng dụng.',
  },
  'sql-verification': {
    title: 'Đối soát một đơn thử khi UI đúng nhưng báo cáo doanh thu lệch',
    context: 'Khách thấy 450.000 ₫ sau khi dùng mã nhưng kế toán nghi bản ghi đơn vẫn lưu 500.000 ₫. Lấy mã tham chiếu của lần checkout vừa chạy để tra đúng đơn và phát hiện cả trường hợp tạo trùng.',
    project: true,
    prep: 'Dùng tài khoản chỉ đọc trên PostgreSQL của môi trường thử. Ví dụ giả định bảng orders có các cột bên dưới, số tiền theo đồng. Thay QA-RUN-2048 bằng mã tham chiếu riêng của đơn thử.',
    blocks: [block('PostgreSQL', `BEGIN TRANSACTION READ ONLY;

SELECT id, client_reference, subtotal_vnd, discount_vnd, payable_vnd,
       COUNT(*) OVER () AS matching_orders
FROM orders
WHERE client_reference = 'QA-RUN-2048'
ORDER BY id;

COMMIT;`), block('Dòng kỳ vọng cho lần chạy mẫu', `client_reference  subtotal_vnd  discount_vnd  payable_vnd  matching_orders
QA-RUN-2048       500000        50000         450000       1`)],
    expected: 'Một dòng duy nhất, số giảm 50.000 và số phải trả 450.000. Hai dòng cùng mã gợi ý cần điều tra gửi lặp. Nếu không có dòng, đối chiếu lại môi trường, mã tham chiếu và thời điểm ghi trước khi kết luận.',
  },
};
