import { careerLessons } from './career-lessons.js';

export const docs = {
  intro: ['Cài đặt Playwright', 'intro'],
  writing: ['Viết test', 'writing-tests'],
  practices: ['Best practices', 'best-practices'],
  locators: ['Locators', 'locators'],
  input: ['Thao tác với giao diện', 'input'],
  assertions: ['Assertions', 'test-assertions'],
  waiting: ['Actionability và auto-wait', 'actionability'],
  frames: ['Frames', 'frames'],
  pages: ['Pages và popup', 'pages'],
  downloads: ['Downloads', 'downloads'],
  dialogs: ['Dialogs', 'dialogs'],
  api: ['API testing', 'api-testing'],
  network: ['Network', 'network'],
  mock: ['Mock APIs và HAR', 'mock'],
  fixtures: ['Fixtures', 'test-fixtures'],
  auth: ['Authentication', 'auth'],
  pom: ['Page Object Models', 'pom'],
  parameter: ['Parameterized tests', 'test-parameterize'],
  debug: ['Running và debugging', 'running-tests'],
  trace: ['Trace Viewer', 'trace-viewer-intro'],
  retries: ['Retries', 'test-retries'],
  timeout: ['Timeouts', 'test-timeouts'],
  clock: ['Clock', 'clock'],
  ci: ['Continuous Integration', 'ci'],
  config: ['Configuration', 'test-configuration'],
  projects: ['Projects', 'test-projects'],
  sharding: ['Sharding', 'test-sharding'],
  reports: ['Reporters', 'test-reporters'],
  visual: ['Visual comparisons', 'test-snapshots'],
  a11y: ['Accessibility testing', 'accessibility-testing'],
  emulation: ['Emulation', 'emulation'],
  cli: ['CLI reference', 'test-cli'],
  codegen: ['Test generator', 'codegen'],
  annotations: ['Tags và annotations', 'test-annotations'],
  docker: ['Docker', 'docker'],
  git: ['Git tutorial', 'https://git-scm.com/docs/gittutorial'],
  istqb: ['ISTQB CTFL và thiết kế test', 'https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/'],
  graphql: ['GraphQL response', 'https://graphql.org/learn/response/'],
  sql: ['PostgreSQL SELECT', 'https://www.postgresql.org/docs/current/tutorial-select.html'],
};
export const docUrl = key => new URL(docs[key][1], 'https://playwright.dev/docs/').href;

export const modules = [
  {id:'start', title:'Nền tảng Automation', desc:'Tư duy kiểm thử, TypeScript và bài test Playwright đầu tiên.', level:'Cơ bản', icon:'rocket', tone:'violet'},
  {id:'ui', title:'Locators & Assertions', desc:'Định vị phần tử, thao tác với UI và viết kiểm tra ổn định.', level:'Cơ bản', icon:'cursor', tone:'blue'},
  {id:'browser', title:'Browser Interactions', desc:'Làm việc với iframe, popup, hộp thoại và tệp.', level:'Trung cấp', icon:'panel', tone:'teal'},
  {id:'api', title:'API & Network Testing', desc:'Kiểm tra HTTP, giả lập phản hồi và chuẩn bị dữ liệu test.', level:'Trung cấp', icon:'network', tone:'pink'},
  {id:'architecture', title:'Kiến trúc bộ test', desc:'Thiết kế fixtures, quản lý đăng nhập và tổ chức test để dễ bảo trì.', level:'Trung cấp', icon:'layers', tone:'violet'},
  {id:'work', title:'Thiết kế test theo yêu cầu', desc:'Đọc tiêu chí chấp nhận, chọn giá trị biên và đối chiếu dữ liệu khi cần.', level:'Trung cấp', icon:'quiz', tone:'teal'},
  {id:'debug', title:'Debug & Flaky Tests', desc:'Đọc trace, điều tra lỗi ngẫu nhiên và kiểm soát thời gian.', level:'Nâng cao', icon:'bug', tone:'orange'},
  {id:'ci', title:'CI/CD & Báo cáo', desc:'Chạy đa trình duyệt, chia shard và đưa báo cáo vào pipeline.', level:'Nâng cao', icon:'git', tone:'blue'},
  {id:'quality', title:'Chiến lược kiểm thử', desc:'Visual testing, accessibility, test matrix và dự án tổng hợp.', level:'Nâng cao', icon:'target', tone:'teal'},
];

// Each lesson has an explanation, a workflow, a common mistake and a working pattern.
const lessonData = [
['strategy','start','Automation testing kiểm tra điều gì?',10,'Automated test chuyển một kỳ vọng về hành vi thành phép kiểm tra có thể lặp lại. Unit test cô lập logic, integration test kiểm tra ranh giới giữa các thành phần, còn E2E xác nhận luồng quan trọng từ góc nhìn người dùng qua nhiều lớp.',
'Chọn một luồng có tác động rõ ràng như thanh toán. Ghi điều kiện đầu vào, hành động và kết quả quan sát được. Đặt các biến thể tính giá ở lớp unit hoặc API và giữ vài luồng chính tại lớp UI.',
'Đếm số lượng test dễ tạo động lực sai. Theo dõi luồng rủi ro đã được bao phủ và thời gian đội cần để hiểu một lỗi CI.',`// Given: giỏ có mặt hàng hợp lệ
// When: người mua xác nhận đơn
// Then: màn hình hiển thị mã đơn hàng`,'practices'],
['setup','start','Cài đặt Playwright Test',12,'Playwright Test cung cấp runner, fixture trình duyệt, assertions và reporter. Dự án TypeScript có thể khởi tạo bằng npm. Trình duyệt Playwright dùng cần được cài riêng, kể cả sau một số lần nâng phiên bản.',
'Kiểm tra yêu cầu Node của phiên bản trong tài liệu. Khởi tạo dự án, cài browser và chạy test mẫu. Commit package-lock.json để npm ci tái lập dependency trên CI.',
'Kiểm tra phiên bản CLI và cache browser khi môi trường báo thiếu executable. Cài browser qua CLI của cùng dự án.',`npm init playwright@latest
npx playwright install
npx playwright test --project=chromium
npx playwright show-report`,'intro'],
['ts','start','TypeScript và async/await',14,'Các hành động I/O trả về Promise. await đảm bảo thứ tự và truyền lỗi về runner. Locator là mô tả cách tìm phần tử. Việc tạo locator thông thường là đồng bộ, còn click và assertions async cần await.',
'Bắt đầu bằng biến const và object có kiểu rõ ràng. Viết hàm async có đầu vào kiểu Page. Chạy npx tsc --noEmit trong dự án có tsconfig nếu pipeline cần kiểm tra kiểu.',
'Array.forEach(async ...) không đợi callback kết thúc. Dùng for...of khi cần thứ tự và Promise.all khi các việc độc lập hoặc phải đăng ký chờ cùng một hành động.',`import { type Page } from '@playwright/test';

async function signIn(page: Page, email: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu').fill('academy123');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
}`,'writing','login'],
['first-test','start','Viết test Playwright đầu tiên',15,'Một spec khai báo test và có thể nhận fixture page. Phần Arrange đặt trạng thái ban đầu. Act thực hiện hành động. Assert diễn đạt kết quả người dùng nhìn thấy.',
'Chạy web bằng node server.mjs từ thư mục dự án. Dùng URL /practice.html?scenario=login với BASE_URL localhost hoặc Playwright baseURL. Thử đổi chuỗi mong đợi và quan sát nơi assertion thất bại.',
'Một click thành công chỉ cho biết hành động xảy ra. Hãy kiểm tra kết quả nghiệp vụ sau click.',`import { expect, test } from '@playwright/test';

test('người dùng nhìn thấy form đăng nhập', async ({ page }) => {
  await page.goto('http://localhost:4173/practice.html?scenario=login');
  await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();
});`,'writing','login'],
['roles','ui','Locator theo role, label và test id',16,'Role và accessible name mô tả ý nghĩa của giao diện. getByLabel giúp tìm ô form theo nhãn liên kết. getByTestId tạo hợp đồng ổn định khi không có tên phù hợp, ví dụ vùng status nội bộ cần phân biệt.',
'Dùng role cho nút, heading và link. Dùng label cho input. Giới hạn vùng tìm kiếm khi có nút giống nhau. Chỉ dùng CSS theo cấu trúc nếu việc định vị theo ngữ nghĩa hoặc test id không phù hợp.',
'Hai điểm bấm có cùng tên sẽ gây lỗi strictness khi thao tác. Thu hẹp phạm vi theo card hoặc row thay vì chọn vị trí tùy ý.',`const row = page.getByRole('row').filter({ hasText: 'Mai Linh' });
await expect(row.getByRole('cell', { name: 'Đang hoạt động' })).toBeVisible();`,'locators','table'],
['actions','ui','Nhập liệu, phím tắt và chọn tùy chọn',13,'fill đặt giá trị cho ô nhập. press mô phỏng một phím, hữu ích với Enter và Tab. check bảo đảm checkbox được chọn. selectOption dành cho thẻ select gốc.',
'Thực hiện thao tác đúng kiểu control. Kiểm tra giá trị hoặc thông báo sau khi lưu để xác nhận thay đổi. Thử test bằng bàn phím với tab order tự nhiên.',
'Control combobox tùy biến có thể cần click để mở rồi chọn option bằng role. selectOption chờ một select gốc.',`await page.getByLabel('Họ tên').fill('An Nguyễn');
await page.getByLabel('Vai trò').selectOption('qa');
await page.getByLabel('Đồng ý điều khoản').check();
await page.getByRole('button', { name: 'Lưu hồ sơ' }).click();`,'input','form'],
['expect','ui','Web-first assertions',15,'Các matcher như toHaveText, toHaveCount và toBeVisible đọc lại trạng thái cho đến khi điều kiện đạt hoặc hết timeout. Matcher giá trị thông thường như toBe kiểm tra giá trị đã có.',
'Dùng matcher phản ánh đúng yêu cầu. Chọn toHaveText khi cần cả chuỗi, toContainText khi cần một phần. Dùng not cho điều kiện phủ định và ghi thông báo tùy chỉnh ở kiểm tra khó hiểu.',
'Truyền kết quả isVisible() vào toBe(true) tạo phép kiểm một thời điểm. Dùng toBeVisible() cho trạng thái UI đến muộn.',`const status = page.getByRole('status');
await expect(status).toHaveText('Dữ liệu đã sẵn sàng');
await expect(page.getByText('Đang tải…')).not.toBeVisible();`,'assertions','dynamic'],
['wait','ui','Auto-waiting và UI cập nhật bất đồng bộ',15,'Playwright kiểm tra các điều kiện phù hợp với thao tác, chẳng hạn nút có thể nhìn thấy, ổn định, nhận sự kiện và được bật trước khi click. Auto-wait của thao tác và retry của assertion là hai cơ chế riêng.',
'Kích hoạt tác vụ, chờ tín hiệu nghiệp vụ như kết quả tải về hoặc nút được bật, rồi mới thực hiện bước tiếp. Khi cần chờ response, đăng ký waitForResponse trước click.',
'Chèn sleep cho giao diện tải chậm làm test vừa tốn thời gian vừa thất bại khi tốc độ thay đổi. Xác định điều kiện có ý nghĩa thay cho thời lượng cố định.',`await page.getByRole('button', { name: 'Tải dữ liệu' }).click();
await expect(page.getByRole('status')).toHaveText('Dữ liệu đã sẵn sàng');`,'waiting','dynamic'],
['codegen','ui','Ghi thao tác và tinh chỉnh locator',11,'Codegen ghi tương tác thực và gợi ý locator. Một bản ghi là điểm khởi đầu để tìm hiểu luồng, rồi cần được biên tập thành test có mục tiêu.',
'Khởi động ứng dụng và codegen. Thực hiện một luồng ngắn. Đặt tên test theo hành vi, bỏ thao tác thừa, đổi dữ liệu hard-code khi cần và tự bổ sung assertion.',
'Cảnh giác với locator dựa trên thứ tự do dữ liệu tình cờ. Mở UI mode để thử lại khi danh sách có nhiều bản ghi.',`npx playwright codegen "http://localhost:4173/practice.html?scenario=shop"
npx playwright test --ui`,'codegen','shop'],
['frames','browser','Iframe và ranh giới tài liệu',12,'Mỗi iframe có tài liệu DOM riêng. page.getByRole() tìm trong tài liệu chính. frameLocator tìm iframe và tạo phạm vi truy vấn bên trong đó.',
'Xác định một selector iframe duy nhất. Dùng getByRole hoặc getByLabel trong frame. Sau khi lưu, kiểm tra phản hồi ở frame hoặc tài liệu chính tùy hợp đồng của sản phẩm.',
'Locator ở trang ngoài không tìm được node bên trong. Kiểm tra frame có xuất hiện đúng và selector không khớp nhiều frame.',`const frame = page.frameLocator('iframe[title="Biểu mẫu nhúng"]');
await frame.getByLabel('Mã xác nhận').fill('2468');
await frame.getByRole('button', { name: 'Xác nhận mã' }).click();
await expect(frame.getByRole('status')).toHaveText('Đã xác nhận');`,'frames','frame'],
['pages','browser','Tab mới và popup',12,'Một BrowserContext có thể chứa nhiều Page. Popup sinh từ một page có thể được chờ qua sự kiện popup. Context có thể lắng nghe page khi cần bắt tab mới bất kỳ.',
'Đăng ký promise trước khi nhấp link target=_blank. Dùng page mới để kiểm tra heading và URL. Đóng tab sau khi hoàn tất nếu nó không thuộc vòng đời chuẩn của test.',
'Không suy ra tab cuối trong context.pages() ngay sau click. Sự kiện cho biết chính xác lúc trang mới xuất hiện.',`const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Mở hóa đơn' }).click();
const popup = await popupPromise;
await expect(popup.getByRole('heading', { name: 'Hóa đơn mẫu' })).toBeVisible();`,'pages','popup'],
['dialogs','browser','Alert, confirm và dialog HTML',12,'Dialog JavaScript chặn tương tác cho đến khi được xử lý. Playwright tự dismiss khi không có listener. Dialog HTML là phần tử thông thường và có thể định vị bằng role dialog.',
'Đăng ký page.once trước thao tác tạo confirm. Trong handler, accept hoặc dismiss. Sau đó xác nhận trạng thái người dùng quan sát được, chẳng hạn mục bị xóa.',
'Listener đọc message rồi bỏ qua accept/dismiss khiến click chờ. Dùng once để handler không ảnh hưởng các dialog sau.',`page.once('dialog', async dialog => { await dialog.accept(); });
await page.getByRole('button', { name: 'Xóa bản nháp' }).click();
await expect(page.getByRole('status')).toHaveText('Đã xóa bản nháp');`,'dialogs','dialog'],
['files','browser','Upload và download tệp',12,'setInputFiles gán tệp cho input type=file. Sự kiện download cho phép đợi file và lưu nó ra thư mục riêng của lần chạy. Kiểm tra tên hoặc nội dung khi chúng là yêu cầu.',
'Đưa fixture nhỏ vào dự án hoặc tạo bằng Buffer. Khi tải xuống, đặt promise trước click và lưu vào testInfo.outputPath. Giữ artifacts không chứa dữ liệu nhạy cảm.',
'Đừng dựa vào hộp chọn file của hệ điều hành. Dùng setInputFiles hoặc sự kiện filechooser đã được đăng ký trước click.',`await page.getByLabel('Tệp đính kèm').setInputFiles({
  name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('QA Academy'),
});
const pending = page.waitForEvent('download');
await page.getByRole('link', { name: 'Tải mẫu CSV' }).click();
const download = await pending;
expect(download.suggestedFilename()).toBe('academy.csv');`,'downloads','upload'],
['http','api','Test HTTP với APIRequestContext',16,'Fixture request gửi HTTP độc lập với UI và trả về APIResponse. Một test API thường kiểm tra status, một phần body, headers nếu quan trọng và tác động lên trạng thái hệ thống.',
'Dùng API test cho validation và lỗi nghiệp vụ. Chuẩn bị và dọn dữ liệu bằng API riêng của môi trường test. Với dữ liệu lab tĩnh, kiểm tra hợp đồng GET rồi thử mock lỗi ở lớp UI.',
'Status 200 không chứng minh JSON đúng. Kiểm tra ít nhất các trường nghiệp vụ quan trọng và kiểu dữ liệu cần giữ ổn định.',`const response = await request.get('/api/products.json');
await expect(response).toBeOK();
const products = await response.json();
expect(products).toEqual(expect.arrayContaining([
  expect.objectContaining({ name: 'Bàn phím cơ' }),
]));`,'api','network'],
['mock','api','Giả lập API và kiểm tra giao diện lỗi',16,'page.route đăng ký bộ xử lý cho request khớp URL. route.fulfill trả về status và dữ liệu đã định. Kỹ thuật này làm cho trạng thái lỗi, rỗng hoặc chậm có thể lặp lại.',
'Đăng ký route trước khi trang phát request. Chọn một phản hồi rõ ràng cho mỗi kịch bản. Thêm ít nhất một luồng tích hợp với backend thật ở môi trường cho phép để kiểm tra hợp đồng hai phía.',
'Nếu request đã phát trước khi mock được cài, dữ liệu thật có thể lọt vào test. Với ứng dụng dùng Service Worker, xem tài liệu network khi route không bắt được request.',`await page.route('**/api/products.json', route =>
  route.fulfill({ status: 503, json: { message: 'Unavailable' } }));
await page.goto('/practice.html?scenario=network');
await page.getByRole('button', { name: 'Gọi API' }).click();
await expect(page.getByRole('status')).toHaveText('Không thể tải dữ liệu');`,'mock','network'],
['response','api','Chờ request và response có mục đích',14,'waitForResponse đồng bộ hóa test với một response cụ thể. Khi có nhiều request cùng URL, thêm điều kiện method, status hoặc dữ liệu nhận dạng để tránh nhận nhầm.',
'Xác định endpoint do hành động kích hoạt. Khởi tạo promise, thực hiện hành động rồi await promise. Sau đó vẫn kiểm tra thông báo UI nếu UI là kết quả chính.',
'Chờ network idle có thể không kết thúc với ứng dụng polling và cũng không đồng nghĩa UI đã cập nhật. Kết hợp response cụ thể với assertion UI.',`const pending = page.waitForResponse(response =>
  response.url().endsWith('/api/products.json') &&
  response.request().method() === 'GET');
await page.getByRole('button', { name: 'Gọi API' }).click();
const result = await pending;
expect(result.status()).toBe(200);`,'network','network'],
['data','api','Seed, cleanup và dữ liệu song song',15,'Test dữ liệu cần sở hữu bản ghi của nó. Gắn định danh duy nhất giúp workers không sửa trùng. Tạo dữ liệu bằng API tiết kiệm thời gian khi việc tạo qua UI nằm ngoài mục tiêu của test.',
'Tách dữ liệu đọc dùng chung và dữ liệu ghi riêng. Đưa cleanup vào finally hoặc teardown fixture. Nếu cleanup thất bại, lưu ID để điều tra và dọn lại.',
'Khôi phục cả cơ sở dữ liệu sau từng test có thể phá dữ liệu worker khác. Xóa đúng tài nguyên do test vừa tạo.',`// Mẫu cho ứng dụng có API tạo và xóa bản ghi.
const created = await request.post('/test-data/orders', { data: { total: 200 } });
await expect(created).toBeOK();
const order = await created.json();
try {
  // Dùng order.id để kiểm tra nghiệp vụ.
} finally {
  await request.delete('/test-data/orders/' + order.id);
}`,'api'],
['fixtures','architecture','Fixtures và vòng đời test',17,'Fixture thiết lập tài nguyên, truyền nó cho test qua use rồi dọn dẹp. Fixture test-scoped phù hợp với dữ liệu cô lập. Worker-scoped phù hợp chi phí khởi tạo cao và trạng thái đã được phân vùng.',
'Mở rộng base test bằng test.extend. Chỉ dựng fixture khi test yêu cầu. Dùng finally cho tài nguyên cần cleanup sau use. Giữ fixture tên theo mục đích nghiệp vụ.',
'Biến toàn cục hoặc beforeAll mở một page dùng chung có thể làm test phụ thuộc thứ tự. Dùng page fixture mặc định cho phần lớn tác vụ.',`import { test as base, type Locator } from '@playwright/test';

export const test = base.extend<{ status: Locator }>({
  status: async ({ page }, use) => {
    await use(page.getByRole('status'));
  },
});`,'fixtures','dynamic'],
['auth','architecture','Đăng nhập, storageState và phân quyền',17,'storageState lưu trạng thái xác thực do site dùng, thường là cookies hoặc local storage. Setup project có thể tạo file rồi projects khác tải file đó. Tài khoản ghi dữ liệu nên được phân theo worker hoặc theo test.',
'Chờ tín hiệu đăng nhập hoàn tất trước khi lưu. Bỏ thư mục auth khỏi Git. Dùng state khác cho admin và user. Giữ một nhóm test đăng nhập qua UI vì bản thân luồng đăng nhập cũng cần kiểm tra.',
'storageState có thể mang phiên có quyền truy cập. Tránh đưa file vào artifacts mặc định hoặc commit. Session storage có cơ chế riêng, xem hướng dẫn xác thực.',`await expect(page.getByRole('heading', { name: 'Khu vực thành viên' })).toBeVisible();
await page.context().storageState({ path: 'playwright/.auth/user.json' });
// playwright.config.ts: use: { storageState: 'playwright/.auth/user.json' }`,'auth','login'],
['pom','architecture','Page Object Model và helper',16,'Page object gom kiến thức về màn hình và các thao tác thường được dùng. Dùng đối tượng nhỏ theo màn hình hoặc component để test đọc như nghiệp vụ và selector có một nơi bảo trì.',
'Trích các thao tác lặp lại sau khi đã có vài test. Giữ assertion đặc thù trong test. Tạo helper riêng cho luồng setup API hoặc sinh dữ liệu.',
'Một lớp cơ sở bọc mọi click khiến người đọc đi qua nhiều file trước khi hiểu hành vi. Chỉ tạo abstraction khi có lặp thực tế.',`import { type Page } from '@playwright/test';

export class ShopPage {
  constructor(private page: Page) {}
  async add(name: string) {
    const item = this.page.getByRole('listitem').filter({ hasText: name });
    await item.getByRole('button', { name: 'Thêm vào giỏ' }).click();
  }
}`,'pom','shop'],
['parameter','architecture','Data-driven và biên giá trị',14,'Parameterized test tạo nhiều test tên riêng từ cùng một mẫu. Chọn đại diện cho lớp tương đương và biên quan trọng để bộ test nhỏ nhưng có sức phát hiện lỗi.',
'Khai báo dữ liệu rõ kỳ vọng. Bao gồm trường hợp hợp lệ, không hợp lệ và biên. Đặt tên test chứa case riêng để có thể grep hoặc rerun chính xác.',
'Một test chạy mọi case trong một vòng lặp sẽ dừng ở lỗi đầu tiên và khó phân tích báo cáo. Khai báo test riêng cho từng case.',`for (const item of [
  { name: 'để trống email', email: '', expected: 'Email là bắt buộc' },
  { name: 'email sai định dạng', email: 'abc', expected: 'Email không hợp lệ' },
]) {
  test(item.name, async ({ page }) => {
    // Điền item.email, submit và kiểm tra item.expected.
  });
}`,'parameter','form'],
['debugging','debug','UI Mode, Inspector và Trace Viewer',15,'UI Mode hỗ trợ lọc test, xem bước chạy và DOM snapshot. Inspector phù hợp bước qua test có trình duyệt hiển thị. Trace Viewer hữu ích cho lỗi CI khi chỉ có artifacts.',
'Mở lỗi đầu tiên trong trace. Xem action log và DOM tại bước lỗi, sau đó đối chiếu console, network và screenshot. Dùng thông tin đó để tái hiện cục bộ bằng một test cụ thể.',
'Đừng chỉ đọc screenshot cuối. So sánh trạng thái trước và sau bước lỗi để phân biệt sai selector, dữ liệu chưa sẵn sàng và hồi đáp API lỗi.',`npx playwright test --ui
npx playwright test tests/login.spec.ts --debug
npx playwright show-trace test-results/example/trace.zip`,'trace','dynamic'],
['flake','debug','Phân loại và sửa flaky test',17,'Một flaky test lúc đỗ lúc trượt dưới cùng kỳ vọng. Nguyên nhân thường là dữ liệu cạnh tranh, thời gian, cấu hình môi trường hoặc selector không duy nhất. Retry giúp thu thêm bằng chứng và phân loại kết quả.',
'Chạy lặp với repeat-each, lưu trace, so sánh máy cục bộ với CI và thay từng yếu tố một. Sửa nguyên nhân, rồi chạy lại với nhiều workers nếu nghi va chạm.',
'Đặt retry cao có thể che dấu tỷ lệ lỗi thực. Một test đỗ ở retry vẫn cần được xem trong báo cáo.',`npx playwright test --grep "hoàn tất đơn" --repeat-each=20 --workers=1
npx playwright test --grep "hoàn tất đơn" --trace on-first-retry --retries=1`,'retries','dynamic'],
['timeouts','debug','Quản lý timeout theo từng lớp',12,'Test timeout giới hạn vòng đời test. Assertion timeout giới hạn điều kiện mong đợi. Action và navigation có timeout riêng. Tổng thời gian job CI còn có thể bị giới hạn bên ngoài runner.',
'Đọc thông báo để biết lớp timeout hết hạn. Nếu thao tác chờ nhầm phần tử, sửa locator. Nếu nghiệp vụ thực sự cần lâu hơn, đặt timeout cục bộ dựa trên kỳ vọng đã thống nhất.',
'Tăng timeout toàn dự án khiến mọi thất bại phát hiện chậm hơn. Chỉ nới khoảng thời gian ở điều kiện có lý do rõ.',`await expect(page.getByRole('status')).toHaveText('Dữ liệu đã sẵn sàng', {
  timeout: 10_000,
});`,'timeout','dynamic'],
['clock','debug','Kiểm thử thời gian với Playwright Clock',14,'Clock giúp mô phỏng thời gian cho countdown, hết hạn và debounce. setFixedTime cố định Date, còn install cho phép điều khiển các timer và tiến thời gian.',
'Cài clock trước khi ứng dụng tạo timer. Làm một thao tác tạo lịch hẹn, tiến thời gian theo kịch bản rồi kiểm tra UI. Xử lý timezone của context nếu định dạng ngày là yêu cầu.',
'Backend có đồng hồ riêng. Tiến đồng hồ trong browser không đổi thời gian máy chủ.',`await page.clock.install({ time: new Date('2026-01-01T08:00:00Z') });
await page.goto('/practice.html?scenario=dynamic');
await page.getByRole('button', { name: 'Tải dữ liệu' }).click();
await page.clock.runFor(1_500);
await expect(page.getByRole('status')).toHaveText('Dữ liệu đã sẵn sàng');`,'clock','dynamic'],
['config','ci','Cấu hình dự án và đa trình duyệt',16,'Projects chạy cùng suite trong các cấu hình như Chromium, Firefox, WebKit, mobile emulation hoặc trạng thái đăng nhập khác nhau. baseURL làm các spec độc lập môi trường; webServer khởi động ứng dụng cục bộ ổn định.',
'Chọn browser theo đối tượng sản phẩm. Dùng một project smoke trên pull request và mở rộng matrix định kỳ. Định rõ viewport, locale và timezone khi kết quả phụ thuộc chúng.',
'Device descriptor mô phỏng một số đặc tính trình duyệt và thiết bị. Hãy kiểm tra thiết bị thật cho hành vi mà engine hoặc phần cứng thực tế quyết định.',`import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
  webServer: { command: 'node server.mjs', url: 'http://localhost:4173' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});`,'projects'],
['pipeline','ci','GitHub Actions cho pull request',17,'Pipeline e2e cần mã nguồn, Node, dependency đã khóa, browser và ứng dụng. Ghi báo cáo và trace để chẩn đoán khi job không còn chạy.',
'Cài dependencies bằng npm ci, dùng playwright install --with-deps trên runner Linux, chạy test và tải artifact khi cần. Dùng biến môi trường cho URL và quản lý secret bằng CI.',
'Pin phiên bản môi trường phù hợp với dự án. Nếu dùng Docker image Playwright, chọn tag tương ứng phiên bản package trong lockfile.',`# Các bước sau checkout và setup Node trên runner Ubuntu
- run: npm ci
- run: npx playwright install --with-deps chromium
- run: npx playwright test --project=chromium
- uses: actions/upload-artifact@v4
  if: \${{ !cancelled() }}
  with:
    name: playwright-report
    path: playwright-report/`,'ci'],
['shards','ci','Workers, sharding và báo cáo gộp',16,'Workers chia công việc trong một máy. Shards chia suite giữa các job hoặc máy. fullyParallel giúp chia chi tiết đến cấp test khi các test thật sự độc lập.',
'Đo thời gian và tài nguyên trước khi tăng worker. Chạy mỗi shard với blob reporter, thu các blob từ từng job và dùng merge-reports để mở báo cáo HTML hợp nhất.',
'Chia shard không tự chữa collision dữ liệu. Mỗi job cũng cần dữ liệu ghi riêng và tên artifact không trùng.',`npx playwright test --shard=1/3 --reporter=blob
# Sao chép báo cáo blob của cả ba shard vào all-blob-reports.
npx playwright merge-reports --reporter=html ./all-blob-reports`,'sharding'],
['report','ci','Reporters, test.step và artifacts',12,'Reporters biến kết quả chạy thành dữ liệu cho người đọc hoặc hệ thống CI. HTML thuận tiện để điều tra. JUnit có thể nhập vào nhiều hệ thống. test.step đặt tên cho các giai đoạn nghiệp vụ.',
'Đặt tên test và step mô tả điều kiện. Đính kèm JSON chẩn đoán đã lọc và dùng trace khi cần snapshot. Giữ thời hạn artifacts vừa đủ để đội xử lý lỗi.',
'Logs và trace có thể chứa request headers, dữ liệu tài khoản và ảnh giao diện. Dùng tài khoản thử và giới hạn người có quyền đọc.',`await test.step('Thêm bàn phím vào giỏ', async () => {
  const item = page.getByRole('listitem').filter({ hasText: 'Bàn phím cơ' });
  await item.getByRole('button', { name: 'Thêm vào giỏ' }).click();
});`,'reports','shop'],
['visual','quality','Visual regression có baseline ổn định',15,'toHaveScreenshot so sánh ảnh với baseline đã duyệt. Hữu ích với bố cục hoặc thành phần giao diện mà assertion text khó diễn tả. Môi trường, font và animation ảnh hưởng pixel.',
'Cố định kích thước, theme và dữ liệu. Tạo baseline ở cùng môi trường CI. Đọc ảnh expected, actual và diff trước khi chấp nhận cập nhật có chủ đích.',
'Cập nhật baseline hàng loạt để job xanh có thể chấp nhận lỗi giao diện. Review diff như review code.',`await expect(page.getByRole('main')).toHaveScreenshot('profile.png', {
  animations: 'disabled',
  mask: [page.getByTestId('current-time')],
});`,'visual'],
['a11y','quality','Accessibility và điều hướng bàn phím',15,'Role, accessible name, label và focus thể hiện cách công nghệ hỗ trợ hiểu giao diện. Axe phát hiện một số vi phạm có thể kiểm tra tự động. Kiểm thử bàn phím và screen reader vẫn cần thiết.',
'Kiểm tra Tab, Enter, thứ tự focus và dấu focus. Dùng axe cho vùng hoặc trang đã ổn định. Kết hợp với đánh giá thủ công luồng chính và xử lý lỗi dễ hiểu.',
'Một scan không có violation chỉ bao phủ các quy tắc và trạng thái đã chạy. Kiểm tra các trạng thái động như form lỗi và modal mở.',`import AxeBuilder from '@axe-core/playwright';

// Trong test, sau khi điều hướng đến giao diện cần kiểm tra:
const results = await new AxeBuilder({ page }).analyze();
expect(results.violations).toEqual([]);`,'a11y','keyboard'],
['matrix','quality','Thiết kế test matrix theo rủi ro',16,'Test matrix liên kết yêu cầu, điều kiện thử và tầng thực thi. Ưu tiên tác động tới người dùng, tần suất xảy ra, lịch sử lỗi và khả năng phục hồi khi thất bại.',
'Tách luồng release-blocking, regression mở rộng và kiểm thử khám phá. Thử phân vùng input và phân quyền. Dùng tag như @smoke để chọn tập chạy phù hợp.',
'Không nhân tất cả tổ hợp browser × locale × dữ liệu. Xem cặp có tương tác, chọn cấu hình đại diện và tăng độ phủ theo rủi ro.',`test('người mua thấy tổng tiền đúng @smoke', async ({ page }) => {
  // Luồng quan trọng, dùng dữ liệu có kiểm soát.
});
//
// npx playwright test --grep "@smoke"`,'practices','shop'],
['capstone','quality','Dự án tổng hợp: checkout',24,'Một dự án portfolio nên cho thấy cách chọn kịch bản, viết test dễ đọc, phân loại lỗi và cung cấp bằng chứng. Luồng demo gồm giỏ hàng, chọn sản phẩm, xóa và xác nhận đơn.',
'Dùng app giỏ hàng để viết ít nhất một happy path, một empty state và một case cập nhật tổng tiền. Đặt lệnh chạy trong README, bật HTML report, rồi chạy Chromium và một browser thứ hai.',
'Đưa cả dữ liệu, cách tái hiện và kết quả mong đợi vào PR. Làm reviewer hiểu test lỗi do sản phẩm, môi trường hay chính test.',`test('tổng giỏ hàng và trạng thái sau checkout', async ({ page }) => {
  await page.goto('/practice.html?scenario=shop');
  // Chọn một sản phẩm, kiểm tra tổng, thanh toán.
  await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');
});`,'practices','shop'],
];

const allLessons = [...lessonData, ...careerLessons];
export const lessons = modules.flatMap(({ id }) => allLessons.filter(row => row[1] === id))
  .map(([id, module, title, time, explanation, workflow, pitfall, code, doc, lab, language]) => ({
    id, module, title, time, explanation, workflow, pitfall, code, doc, lab, language,
  }));

export const reference = [
  ['Locators','Tìm nút theo tên',`page.getByRole('button', { name: 'Lưu' })`,'locators'],
  ['Locators','Định vị input theo nhãn',`page.getByLabel('Email')`,'locators'],
  ['Locators','Dùng test id ổn định',`page.getByTestId('order-status')`,'locators'],
  ['Locators','Lọc danh sách theo nội dung',`page.getByRole('listitem').filter({ hasText: 'Bàn phím cơ' })`,'locators'],
  ['Locators','Truy cập nội dung iframe',`page.frameLocator('iframe[title="Biểu mẫu nhúng"]').getByLabel('Mã xác nhận')`,'frames'],
  ['Actions','Nhập dữ liệu',`await page.getByLabel('Email').fill('qa@example.test');`,'input'],
  ['Actions','Nhấn Enter',`await page.getByLabel('Việc mới').press('Enter');`,'input'],
  ['Actions','Chọn mục trong select',`await page.getByLabel('Vai trò').selectOption('qa');`,'input'],
  ['Actions','Gán tệp upload',`await page.getByLabel('Tệp đính kèm').setInputFiles('fixtures/note.txt');`,'input'],
  ['Assertions','Chờ thông báo hiển thị',`await expect(page.getByRole('status')).toBeVisible();`,'assertions'],
  ['Assertions','So khớp nội dung chính xác',`await expect(page.getByRole('status')).toHaveText('Đã lưu');`,'assertions'],
  ['Assertions','Đếm số phần tử',`await expect(page.getByRole('listitem')).toHaveCount(3);`,'assertions'],
  ['Assertions','Kiểm tra input có focus',`await expect(page.getByLabel('Email')).toBeFocused();`,'assertions'],
  ['Assertions','Kiểm tra phần tử đã biến mất',`await expect(page.getByText('Đang tải…')).toBeHidden();`,'assertions'],
  ['Assertions','Chờ điều kiện bên ngoài UI',`await expect.poll(async () => (await request.get('/health')).status()).toBe(200);`,'assertions'],
  ['Network','Giả lập phản hồi API',`await page.route('**/api/products.json', route => route.fulfill({ json: [] }));`,'mock'],
  ['Network','Chờ response trước thao tác',`const response = page.waitForResponse(r => r.url().endsWith('/api/products.json'));`,'network'],
  ['Network','Gọi API không qua UI',`const response = await request.get('/api/products.json');`,'api'],
  ['CLI','Chạy theo tên test',`npx playwright test --grep "đăng nhập"`,'cli'],
  ['CLI','Chạy lại để tìm flaky test',`npx playwright test --repeat-each=20 --workers=1`,'cli'],
  ['CLI','Mở giao diện chạy và debug',`npx playwright test --ui`,'debug'],
  ['CLI','Mở trace trên máy',`npx playwright show-trace path/to/trace.zip`,'trace'],
  ['CLI','Cài Chromium cho CI Linux',`npx playwright install --with-deps chromium`,'ci'],
  ['CLI','Chạy một shard của suite',`npx playwright test --shard=2/4`,'sharding'],
  ['CLI','Ghi thao tác thành mã',`npx playwright codegen "http://localhost:4173/practice.html?scenario=login"`,'codegen'],
  ['CLI','Liệt kê smoke test đã được chọn',`npx playwright test tests/release.spec.ts --grep "@smoke" --list`,'cli'],
  ['CLI','Chặn smoke CI khi có flaky test',`npx playwright test --grep "@smoke" --retries=1 --fail-on-flaky-tests`,'cli'],
  ['Network','Chỉ mock lỗi của request đầu tiên',`await page.route('**/api/products.json', route => route.fulfill({ status: 503 }), { times: 1 });`,'network'],
  ['Network','Phát lại một endpoint từ HAR',`await page.routeFromHAR('fixtures/catalog.har', { url: '**/api/products.json' });`,'mock'],
  ['Cấu hình','Lưu trace tại lần retry đầu',`use: { trace: 'on-first-retry' }`,'config'],
  ['Cấu hình','Chặn test.only trên CI',`forbidOnly: !!process.env.CI`,'config'],
  ['Cấu hình','Tái sử dụng đăng nhập',`use: { storageState: 'playwright/.auth/user.json' }`,'auth'],
  ['Cấu hình','Dùng timezone nhất quán',`use: { timezoneId: 'Asia/Bangkok', locale: 'vi-VN' }`,'emulation'],
];

export const glossary = [
  ['Acceptance criteria','Điều kiện để một hành vi đáp ứng yêu cầu, kèm kết quả có thể quan sát hoặc kiểm tra.'],
  ['API contract','Tập kỳ vọng client và server cùng dựa vào, chẳng hạn mã trạng thái, schema và quy tắc lỗi.'],
  ['Actionability','Nhóm điều kiện để hành động như click có thể diễn ra, ví dụ phần tử hiển thị, ổn định, nhận sự kiện và được bật.'],
  ['Assertion','Phép kiểm tra kết quả thực tế so với kỳ vọng. Web-first assertion có thể chờ trạng thái UI đạt điều kiện.'],
  ['Baseline','Ảnh chụp đã duyệt dùng làm mốc so sánh trong visual testing.'],
  ['BrowserContext','Phiên browser cô lập cookie và storage, có thể chứa một hoặc nhiều Page.'],
  ['Decision table','Bảng kết hợp các điều kiện đầu vào với kết quả mong đợi để phát hiện kịch bản còn thiếu.'],
  ['Fixture','Tài nguyên cấp cho test, đi kèm setup và teardown theo scope.'],
  ['Flaky test','Test có kết quả thay đổi giữa các lần chạy trong cùng điều kiện kỳ vọng.'],
  ['HAR','Định dạng lưu bản ghi request và response HTTP, có thể dùng để tái hiện lưu lượng phù hợp.'],
  ['Locator','Mô tả cách tìm phần tử, được phân giải tại thời điểm tương tác hoặc assertion.'],
  ['Mock','Phản hồi thay thế có kiểm soát, ví dụ API trả lỗi 503 để kiểm tra giao diện xử lý lỗi.'],
  ['Project','Một nhóm cấu hình chạy test, chẳng hạn browser, thiết bị hoặc quyền người dùng.'],
  ['Quality gate','Điều kiện CI cần đạt trước khi chuyển sang bước như merge hoặc phát hành.'],
  ['Reporter','Thành phần xuất kết quả test dưới dạng HTML, JUnit, JSON hoặc định dạng khác.'],
  ['Shard','Một phần bộ test có thể chạy ở CI job riêng để giảm tổng thời gian.'],
  ['Smoke test','Tập kiểm tra ngắn cho các hành vi quan trọng cần có trước khi chạy sâu hơn.'],
  ['Storage state','Bản lưu trạng thái browser có thể tái sử dụng cho các test cần đăng nhập.'],
  ['Trace','Bản ghi lần chạy gồm hành động, trạng thái DOM và dữ liệu chẩn đoán tùy chế độ cấu hình.'],
  ['Worker','Tiến trình runner thực thi test và quản lý tài nguyên của nó.'],
];
