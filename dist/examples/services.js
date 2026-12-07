import { block, exampleTest, specFile } from './format.js';

export const serviceExamples = {
  http: {
    title: 'Kiểm tra giá niêm yết trước khi mở bán',
    context: 'Trước khi mở bán, nhóm đã chốt giá bàn phím mã 1 là 750.000 ₫. Gọi trực tiếp API danh mục để kiểm tra mức giá này trước khi chạy test giỏ hàng qua giao diện, vốn mất nhiều thời gian hơn.',
    blocks: [exampleTest('API niêm yết đúng giá bàn phím mã 1', 'request', `
const response = await request.get('/api/products.json');
expect(response.status()).toBe(200);
expect(response.headers()['content-type']).toContain('application/json');

const products: { id: number; name: string; price: number }[] = await response.json();
const matches = products.filter(product => product.id === 1);
expect(matches).toHaveLength(1);
expect(matches[0]).toMatchObject({ name: 'Bàn phím cơ', price: 750000 });`)],
    expected: 'API trả về JSON và có đúng một sản phẩm mang ID 1. Nếu giá sai, báo cáo cho biết giá API thực sự trả về, kể cả khi danh mục trên trang vẫn tải bình thường.',
  },
  mock: {
    title: 'Danh mục phục hồi sau một lần dịch vụ trả 503',
    context: 'Nếu lần tải danh mục đầu tiên thất bại, khách cần biết có lỗi và có thể bấm thử lại. Chỉ giả lập lỗi cho lần gọi đầu. Lần bấm thứ hai sẽ lấy dữ liệu từ API của demo.',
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
    context: 'Trang gửi nhiều yêu cầu khi vừa mở. Bạn muốn biết riêng lần bấm “Gọi API” lấy về bao nhiêu sản phẩm. Hãy bắt đầu chờ GET danh mục trước khi bấm, rồi so dữ liệu trả về với thông báo trên trang.',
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
    expected: 'Nếu máy chủ trả 503, test dừng ở bước kiểm tra mã HTTP. Nếu phản hồi đúng nhưng giao diện hiện thiếu dòng, test dừng ở bước kiểm tra hiển thị. Vì vậy, ví dụ bắt phản hồi theo URL và phương thức rồi mới kiểm tra mã HTTP.',
  },
  data: {
    title: 'Mỗi worker tự tạo một đơn nháp rồi dọn bản ghi của mình',
    context: 'Hai nhánh CI chạy trên cùng môi trường thử. Nếu cùng dùng một đơn nháp, nhánh này có thể xóa đơn mà nhánh kia đang kiểm tra. Hãy tạo mã tham chiếu riêng cho mỗi lần chạy và giữ ID mà API trả về.',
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
    expected: 'Khi chạy song song, mỗi test có một reference riêng, đọc đúng đơn nháp của mình rồi xóa chính đơn đó sau khi kiểm tra.',
  },
  'http-contract': {
    title: 'Chặn thay đổi kiểu price làm hỏng phép cộng ở giỏ hàng',
    context: 'Danh mục vẫn có thể hiển thị tên sản phẩm dù API trả price dưới dạng chuỗi. Giỏ hàng cần giá là số nguyên không âm theo đồng Việt Nam. Mỗi sản phẩm cũng phải có tên và một ID duy nhất.',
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
    expected: 'Máy chủ có thể thêm trường mô tả mà test vẫn đạt. Nếu giá 750000 bị đổi thành chuỗi, tên rỗng hoặc hai sản phẩm trùng ID, báo cáo cho biết điều kiện nào bị vi phạm.',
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
    context: 'Trang chi tiết bị trắng khi người dùng mở một mã hàng đã gỡ. Trong hợp đồng giả định của bài, mã hợp lệ phải trả về sản phẩm. Với mã đã gỡ, trường product phải là null và phản hồi có lỗi PRODUCT_NOT_FOUND.',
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
    expected: 'Cả hai yêu cầu có thể trả HTTP 200. Để biết trường hợp nào thành công, các test kiểm tra dữ liệu trong data, đường dẫn tới trường gặp lỗi và mã lỗi quy định trong hợp đồng.',
  },
  fixtures: {
    title: 'Cấp cho mỗi test một checklist đã sẵn sàng',
    context: 'Nhiều test đều bắt đầu bằng việc mở danh sách và thêm “Soát release”. Bạn có thể viết bước chuẩn bị đó một lần trong fixture. Mỗi test vẫn có trang riêng, nên test xóa việc sẽ không làm mất dữ liệu của test đánh dấu hoàn thành.',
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
    expected: 'Hai test phải đạt khi chạy riêng, chạy cùng lúc hoặc đổi thứ tự. Nếu thêm việc thất bại, báo cáo chỉ tới fixture chuẩn bị dữ liệu trước khi test bắt đầu đánh dấu hoặc xóa việc.',
  },
  auth: {
    title: 'Dùng lại phiên đăng nhập của kế toán trong một context mới',
    context: 'Nhóm cần chạy lại nhiều test đọc hóa đơn. Họ muốn đăng nhập một lần rồi mở được hóa đơn trong một BrowserContext mới bằng phiên đã lưu. Biểu mẫu đăng nhập trong phòng lab chỉ đổi nội dung DOM. Để chạy ví dụ này, cần ứng dụng có phiên đăng nhập thật.',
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
    expected: 'Trong BrowserContext mới, trang hóa đơn mở thẳng. Nếu bị chuyển về trang đăng nhập, hãy xem test đã lưu storageState lúc nào và ứng dụng lưu phiên ở đâu. Ví dụ chỉ giữ trạng thái trong bộ nhớ của lần chạy đó.',
  },
  pom: {
    title: 'Gom thao tác giỏ hàng dùng chung cho nhiều spec',
    context: 'Dòng sản phẩm nào cũng có nút “Thêm vào giỏ”. Đưa cách tìm nút ở đúng dòng vào một hàm dùng chung. Trong test, đồng đội vẫn đọc được tên từng món đã mua và tổng tiền cần kiểm tra.',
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
    expected: 'Test gọi add hai lần, mỗi lần chọn một sản phẩm. Tổng mong đợi 1.070.000 ₫ nằm ngay trong test để người duyệt đối chiếu với giá niêm yết.',
  },
  parameter: {
    title: 'Chạy riêng từng quy tắc chuẩn hóa mã ưu đãi',
    context: 'Khách dán mã giảm giá từ email nên mã có thể viết thường hoặc có khoảng trắng ở hai đầu. Viết một kịch bản nhập mã rồi đặt tên riêng cho mỗi dạng đầu vào để dễ nhận ra dạng nào bị từ chối.',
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
    expected: 'Báo cáo có ba test riêng. Với đơn 600.000 ₫, cả ba cách nhập mã đều phải giảm 60.000 ₫.',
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
    expected: 'Người xem không bấm được nút phê duyệt. Quản lý bấm được một lần, sau đó nút bị khóa. Đây là kết quả trên giao diện mô phỏng. Quyền mà máy chủ thực thi cần được kiểm tra riêng trong môi trường của dự án.',
  },
  'acceptance-criteria': {
    title: 'Chuyển câu “đơn đủ 500 nghìn được giảm 10%” thành tiêu chí kiểm được',
    context: 'Khi bàn yêu cầu, người phụ trách sản phẩm xác nhận đơn đúng 500.000 ₫ cũng được giảm. Ghi con số này vào phiếu yêu cầu và thêm trường hợp đúng ngưỡng vào nhóm smoke test chạy trên mỗi PR.',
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
    context: 'Mã chỉ có tác dụng khi nhập đúng và đơn đạt ngưỡng. Mỗi lần thử, hãy đổi riêng số tiền hoặc mã để biết điều kiện nào ảnh hưởng đến kết quả. Thêm đơn 500.005 ₫ để kiểm tra cách làm tròn khi số tiền giảm lẻ nửa đồng.',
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
    expected: 'Báo cáo có năm trường hợp. Với đơn 500.005 ₫, số tiền giảm là 50.000,5 ₫, làm tròn thành 50.001 ₫. Khách phải trả 450.004 ₫. Viết sẵn con số này trong test để đối chiếu với phép tính của ứng dụng.',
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
    expected: 'Kết quả cần có đúng một dòng, số tiền giảm 50.000 ₫ và số phải trả 450.000 ₫. Nếu thấy hai dòng cùng mã, hãy xem thao tác tạo đơn có bị gửi hai lần không. Nếu không thấy dòng nào, kiểm tra lại môi trường, mã tham chiếu và thời điểm ghi dữ liệu.',
  },
};
