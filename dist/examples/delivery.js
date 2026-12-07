import { block, exampleTest, specFile } from './format.js';

export const deliveryExamples = {
  debugging: {
    title: 'Theo dấu một lỗi tính tiền đến đúng thao tác gây lỗi',
    context: 'CI báo tổng giỏ sai. Để luyện điều tra, mở bản sao bộ demo và tạm đổi kỳ vọng 750.000 ₫ thành 750.001 ₫ trong ca “đặt hàng với đúng tổng giá”. Giữ nguyên giá bán trong ứng dụng.',
    prep: 'Mở terminal ở gốc bản sao bộ demo. Đóng trình xem report trước khi chạy lệnh tiếp theo.',
    blocks: [block('Terminal', `# Ghi trace ngay ở lần chạy đang điều tra
npx playwright test tests/practice.spec.ts --grep "đặt hàng với đúng tổng giá" --trace on
npx playwright show-report

# Chạy lại cùng case và bước qua từng thao tác trong Inspector
npx playwright test tests/practice.spec.ts --grep "đặt hàng với đúng tổng giá" --debug

# Sau khi trả kỳ vọng về 750.000 ₫, xác nhận lại riêng ca này
npx playwright test tests/practice.spec.ts --grep "đặt hàng với đúng tổng giá"`)],
    expected: 'Ở lần chạy đầu, test sẽ báo lỗi như dự kiến. Mở trace, chọn bước thêm hàng rồi so số tiền trong ảnh chụp trạng thái trang với hai giá trị Expected và Received. Giá niêm yết và tổng trên giao diện đều là 750.000 ₫. Trong tình huống này, dòng cần sửa là số tiền mong đợi trong test.',
  },
  flake: {
    title: 'Tái hiện ca báo cáo lúc xanh lúc đỏ khi máy CI bận',
    context: 'Bài test cũ đợi đúng một giây rồi đọc kết quả một lần. Demo mất khoảng 1,2 giây để tải xong nên test có thể đọc quá sớm. Hãy chờ nút “Xem kết quả” bật lên rồi chạy lặp để kiểm tra cách sửa.',
    scenario: 'dynamic',
    blocks: [exampleTest('Báo cáo sẵn sàng trước khi người dùng mở', 'page', `
await page.goto('/practice.html?scenario=dynamic');
await page.getByRole('button', { name: 'Tải dữ liệu' }).click();
const open = page.getByRole('button', { name: 'Xem kết quả' });
await expect(open).toBeEnabled();
await open.click();
await expect(page.getByText('Kết quả kiểm thử', { exact: true })).toBeVisible();`),
    block('Terminal', `# Đo khả năng tái hiện khi chạy tuần tự, rồi khi có cạnh tranh tài nguyên
npx playwright test tests/flake.spec.ts --repeat-each=10 --workers=1 --retries=0
npx playwright test tests/flake.spec.ts --repeat-each=10 --workers=3 --retries=0`)],
    expected: 'Báo cáo của mỗi lệnh có mười kết quả. Nếu chỉ nhóm nhiều worker còn lỗi, mở trace của ca trượt và kiểm tra dữ liệu dùng chung hay giới hạn tài nguyên trước khi điều chỉnh retry.',
  },
  timeouts: {
    title: 'Cho bước tải báo cáo một ngân sách chờ riêng',
    context: 'Nhóm thống nhất rằng sau khi khách bấm tải, báo cáo phải sẵn sàng trong 4 giây. Hãy đặt giới hạn riêng cho bước chờ báo cáo và dành đủ thời gian để test hoàn tất các bước còn lại.',
    scenario: 'dynamic',
    blocks: [exampleTest('Báo cáo đạt trạng thái sẵn sàng trong thời hạn của bước tải', 'page', `
test.setTimeout(15_000);
await page.goto('/practice.html?scenario=dynamic');
await page.getByRole('button', { name: 'Tải dữ liệu' }).click();

const status = page.getByRole('status');
await expect(status, 'Sau khi bấm tải, báo cáo cần sẵn sàng trong 4 giây')
  .toHaveText('Dữ liệu đã sẵn sàng', { timeout: 4_000 });
await page.getByRole('button', { name: 'Xem kết quả' }).click();
await expect(page.getByRole('listitem')).toHaveCount(2);`)],
    expected: 'Nếu báo cáo tải mãi, thông báo lỗi cho biết trạng thái cuối cùng test đọc được và giới hạn chờ 4 giây. Muốn đo thời gian đáp ứng theo cam kết hiệu năng (SLA), cần xác định riêng mốc bắt đầu và kết thúc phép đo.',
  },
  clock: {
    title: 'Kiểm tra hai phía của mốc hẹn giờ mà không chờ thời gian thật',
    context: 'Trong demo, nút “Xem kết quả” được bật sau 1.200 mili giây. Bạn cần kiểm tra nút ngay trước mốc này và đúng lúc hàm hẹn giờ chạy.',
    scenario: 'dynamic',
    blocks: [exampleTest('Nút xem mở đúng tại mốc 1.200 ms', 'page', `
await page.clock.install({ time: new Date('2026-01-01T08:00:00Z') });
await page.clock.pauseAt(new Date('2026-01-01T08:01:00Z'));
await page.goto('/practice.html?scenario=dynamic');
await page.getByRole('button', { name: 'Tải dữ liệu' }).click();

const open = page.getByRole('button', { name: 'Xem kết quả' });
await page.clock.runFor(1_199);
await expect(open).toBeDisabled();
await page.clock.runFor(1);
await expect(open).toBeEnabled();
await expect(page.getByRole('status')).toHaveText('Dữ liệu đã sẵn sàng');`)],
    expected: 'Tại 1.199 ms, nút vẫn bị khóa. Cho đồng hồ mô phỏng chạy thêm 1 ms thì nút phải bật. Việc dừng đồng hồ trước khi bấm tải giúp kiểm tra đúng hai mốc đó trên cả máy nhanh và máy chậm.',
  },
  'failure-evidence': {
    title: 'Viết ghi chú lỗi để đồng nghiệp tái hiện ngay từ PR',
    context: 'Test AC-05 báo rằng sau lỗi 503, khách bấm thử lại vẫn chưa thấy danh mục. Chạy riêng test này và lưu trace cả khi test đạt. Trong trace, xem lần gọi đầu và lần thử lại để biết lỗi xảy ra ở đâu.',
    blocks: [block('Terminal', `npx playwright test tests/release.spec.ts --grep "AC-05" --project=chromium --trace on
npx playwright show-report
# Trong HTML report, mở AC-05 rồi chọn Trace.
# Ở tab Network, đối chiếu hai GET products.json với snapshot sau mỗi click.`),
    block('Ví dụ ghi nhận nếu tái hiện được lỗi', `Case: AC-05 · retry danh mục sau 503, Chromium.
Đầu vào: GET lần một trả 503, lần hai trả 200 với ba sản phẩm.
Mong đợi: Sau lần hai danh sách có ba dòng, thông báo lỗi được xóa.
Quan sát giả định: GET lần hai có ba sản phẩm, DOM vẫn chứa thông báo lỗi.
Bằng chứng cần gắn: Link run, commit và trace tại click lần hai.`)],
    expected: 'Ví dụ trong bộ demo hiện chạy đạt. Khi báo lỗi thực tế, điền điều bạn quan sát được ở chính lần chạy đó. Nếu chỉ có một yêu cầu GET, hãy kiểm tra nút thử lại đã nhận cú bấm chưa.',
  },
  'eventual-consistency': {
    title: 'Chờ hệ thống kết xuất xong một báo cáo bất đồng bộ',
    context: 'Người dùng yêu cầu xuất CSV. API trả mã tác vụ ngay, worker hoàn thành sau. Chỉ gửi yêu cầu xuất một lần và dùng GET theo đúng mã khi thăm dò tiến độ.',
    project: true,
    prep: 'Đặt baseURL về môi trường thử có POST /api/exports trả 202 và {id}, GET /api/exports/:id trả state cùng rowsWritten khi xong. Ví dụ dùng bộ dữ liệu mẫu ba dòng và các tác vụ thử tự hết hạn.',
    blocks: [exampleTest('Xuất đủ ba dòng sau khi worker hoàn tất', 'request', `
const created = await request.post('/api/exports', { data: { dataset: 'qa-three-rows' } });
expect(created.status()).toBe(202);
const { id } = await created.json();
expect(typeof id).toBe('string');
const url = '/api/exports/' + encodeURIComponent(id);

await expect.poll(async () => {
  const progress = await request.get(url);
  expect(progress.status()).toBe(200);
  return (await progress.json()).state;
}, { timeout: 15_000, intervals: [250, 500, 1_000], message: 'Chờ hoàn tất tác vụ ' + id })
  .toBe('completed');

const report = await request.get(url);
await expect(report).toBeOK();
expect(await report.json()).toMatchObject({ state: 'completed', rowsWritten: 3 });`)],
    expected: 'Test gửi đúng một yêu cầu tạo tác vụ và có thể đọc trạng thái nhiều lần. Khi hết thời gian chờ mà tác vụ chưa xong, test phải báo lỗi. Nếu tác vụ đã xong, kết quả cần có đúng ba dòng dữ liệu.',
  },
  config: {
    title: 'Chạy cùng một ca checkout trên Chromium và Firefox',
    context: 'Giỏ hàng chỉ gặp lỗi trên Firefox. Dùng hai project để chạy cùng một test với cùng dữ liệu trên Chromium và Firefox. Cả hai đều truy cập máy chủ của bộ demo.',
    prep: 'Lưu file cấu hình sau ở gốc bộ demo cùng playwright.config.ts. Cấu hình mới kế thừa baseURL, webServer và reporter của bộ demo.',
    blocks: [block('playwright.browsers.config.ts', `import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

export default defineConfig({
  ...base,
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], locale: 'vi-VN' } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], locale: 'vi-VN' } },
  ],
});`), block('Terminal', `npx playwright install chromium firefox
npx playwright test -c playwright.browsers.config.ts tests/practice.spec.ts --grep "đặt hàng với đúng tổng giá"
npx playwright show-report`)],
    expected: 'Báo cáo ghi hai kết quả cho cùng thao tác đặt hàng. Nếu chỉ Firefox báo lỗi, mở trace của project Firefox để xem lại đúng lần chạy.',
  },
  pipeline: {
    title: 'Pull request thay logic giá phải có smoke report để review',
    context: 'Mỗi khi có PR, nhóm chạy hai smoke test trong release.spec.ts. Người duyệt cần mở được báo cáo HTML kể cả khi một phép kiểm tra thất bại trên máy Linux chạy CI.',
    prep: 'Lưu YAML trong repo GitHub chứa bộ demo, lockfile và spec phát hành. Runner cần quyền đọc mã nguồn. Playwright khởi động server bằng cấu hình sẵn có.',
    blocks: [block('.github/workflows/checkout-smoke.yml', `name: Checkout smoke
on: [pull_request]
permissions:
  contents: read
jobs:
  smoke:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: '22'
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test tests/release.spec.ts --grep "@smoke" --project=chromium
      - uses: actions/upload-artifact@v5
        if: '!cancelled()'
        with:
          name: checkout-smoke-report
          path: playwright-report/
          retention-days: 7`)],
    expected: 'Trạng thái của công việc smoke cho biết test đạt hay thất bại. Nếu test lỗi, CI vẫn lưu báo cáo để người duyệt tải checkout-smoke-report trong thẻ Actions. Nhóm có thể đặt smoke làm bước bắt buộc phải đạt trước khi gộp mã.',
  },
  shards: {
    title: 'Chia bộ phát hành thành hai phần và giữ đủ kết quả trong một report',
    context: 'Mỗi máy chạy CI phụ trách một nửa bộ test phát hành. Bạn có thể thử cách chia này trên một máy Windows. Sau lượt đầu, giữ lại tệp ZIP của báo cáo blob trước khi chạy lượt tiếp theo.',
    prep: 'Chạy đoạn PowerShell tại gốc bộ demo đã cài dependency và Chromium. Mỗi lần chạy tạo một thư mục báo cáo mới dưới thư mục tạm.',
    blocks: [block('PowerShell', `$reports = Join-Path ([IO.Path]::GetTempPath()) ('pw-shards-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $reports | Out-Null

foreach ($part in 1, 2) {
  npx playwright test tests/release.spec.ts --shard="$part/2" --reporter=blob
  # Lưu ZIP ngay vì blob-report được reporter làm mới ở lượt sau.
  Copy-Item -Path 'blob-report/*.zip' -Destination $reports
}
npx playwright merge-reports --reporter=html "$reports"
npx playwright show-report`)],
    expected: 'Trong thư mục tạm có hai tệp ZIP, mỗi tệp của một shard. Báo cáo HTML sau khi gộp phải có đủ các test trong release.spec.ts. Trên CI, đặt tên riêng cho kết quả từng shard rồi tải cả hai tệp ZIP về công việc phụ trách gộp báo cáo.',
  },
  report: {
    title: 'Đọc được bước giỏ hàng bị sai ngay từ HTML report',
    context: 'Khi đặt hàng thất bại, người đọc báo cáo cần biết lỗi xảy ra lúc thêm hàng hay lúc xác nhận đơn. Đặt tên cho hai bước đó và đính kèm số tiền đang hiển thị trước khi so với giá mong đợi.',
    scenario: 'shop',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

test('Báo cáo lưu bằng chứng số tiền trước khi đặt', async ({ page }, testInfo) => {
  await page.goto('/practice.html?scenario=shop');
  await test.step('Thêm tai nghe và đối chiếu giá', async () => {
    const row = page.getByRole('listitem').filter({ hasText: 'Tai nghe' });
    await row.getByRole('button', { name: 'Thêm vào giỏ' }).click();
    const total = page.getByTestId('total');
    await testInfo.attach('tong-truoc-khi-dat', {
      body: await total.innerText(), contentType: 'text/plain',
    });
    await expect(total).toHaveText('Tổng tiền: 540.000 ₫');
  });

  await test.step('Đặt đơn và kiểm tra xác nhận', async () => {
    await page.getByRole('button', { name: 'Đặt hàng' }).click();
    await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');
  });
});`)],
    expected: 'Chạy npx playwright show-report để xem hai bước trong báo cáo. Tệp đính kèm vẫn ghi lại được số tiền hiển thị nếu phép kiểm tra giá thất bại trước bước đặt đơn.',
  },
  'smoke-gates': {
    title: 'Quyết định PR thay khuyến mãi có đủ điều kiện merge',
    context: 'Người duyệt PR cần biết sớm hai việc: đơn vừa đủ ngưỡng có được tính đúng giá không và danh mục có trả đúng kiểu dữ liệu không. Theo quy ước của nhóm trong ví dụ này, test chỉ đạt sau khi chạy lại vẫn cần được điều tra.',
    blocks: [block('Terminal', `# Kiểm kê các case thực sự được chọn trước khi dùng làm gate
npx playwright test tests/release.spec.ts --grep "@smoke" --list

# Chính sách PR của ví dụ: flaky cũng làm job lỗi
npx playwright test tests/release.spec.ts --grep "@smoke" --retries=1 --fail-on-flaky-tests

# Chạy rộng hơn trước khi phát hành
npx playwright test tests/release.spec.ts --project=chromium
npx playwright show-report`)],
    expected: 'Bộ demo chọn hai ca smoke: AC-01 với đơn 500.000 ₫ và AC-06. Khi chạy cả bộ, bạn kiểm tra thêm mã sai, giá trị biên, vai trò và khả năng tải lại sau lỗi 503. Công việc CI dùng mã thoát của lệnh smoke để báo đạt hoặc lỗi.',
  },
  'docker-ci': {
    title: 'Tái hiện môi trường Chromium của CI trong container Linux',
    context: 'Bài test chạy được trên máy cá nhân nhưng sau khi nâng Playwright, CI báo không tìm thấy tệp chạy trình duyệt. Đọc phiên bản trong lockfile, chọn Docker image tương ứng và cài các thư viện của dự án bên trong container.',
    prep: 'Cần Docker chạy Linux containers và một terminal PowerShell ở gốc bản sao bộ demo. Dockerfile dưới đây chỉ chép những tệp mà suite demo cần.',
    blocks: [block('Dockerfile.qa', `ARG PW_VERSION
FROM mcr.microsoft.com/playwright:v\${PW_VERSION}-noble
WORKDIR /academy
COPY package.json package-lock.json ./
RUN npm ci
COPY dist ./dist
COPY tests ./tests
COPY playwright.config.ts server.mjs ./
CMD ["npx", "playwright", "test", "tests/release.spec.ts", "--project=chromium"]`),
    block('PowerShell', `$version = node -p "require('./package-lock.json').packages['node_modules/@playwright/test'].version"
docker build -f Dockerfile.qa --build-arg "PW_VERSION=$version" -t academy-qa .
$report = Join-Path (Get-Location) 'playwright-report'
New-Item -ItemType Directory -Path $report -Force | Out-Null
docker run --rm --init --ipc=host --mount "type=bind,source=$report,target=/academy/playwright-report" academy-qa`)],
    expected: 'Container chạy Chromium có sẵn trong image. HTML report nằm trong playwright-report trên máy sau khi container kết thúc. Khi nâng phiên bản, kiểm tra tag noble tương ứng đã được phát hành.',
  },
  visual: {
    title: 'Phát hiện phần tổng tiền bị lệch sau khi đổi CSS',
    context: 'Sau khi đổi phông chữ, số tiền vẫn đúng nhưng nút đặt hàng bị đẩy xuống dòng. Chọn một sản phẩm rồi chụp riêng vùng tổng tiền và các nút ở kích thước màn hình cố định.',
    scenario: 'shop',
    prep: 'Lần đầu tạo ảnh chuẩn bằng lệnh bên dưới. Mở ảnh và duyệt bố cục trước khi giữ làm baseline. Những lần chạy sau dùng cùng browser, hệ điều hành và font.',
    blocks: [specFile(`import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 800, height: 600 } });
test('Bố cục vùng thanh toán sau khi thêm tai nghe', async ({ page }) => {
  await page.goto('/practice.html?scenario=shop');
  const item = page.getByRole('listitem').filter({ hasText: 'Tai nghe' });
  await item.getByRole('button', { name: 'Thêm vào giỏ' }).click();
  await expect(page.getByTestId('total')).toHaveText('Tổng tiền: 540.000 ₫');

  const summary = page.locator('.summary');
  await expect(summary).toHaveScreenshot('checkout-summary.png', { animations: 'disabled' });
});`), block('Terminal', `# Lần đầu, tạo các ảnh còn thiếu
npx playwright test tests/visual.spec.ts --update-snapshots=missing
# Chạy lại để so sánh với ảnh đã duyệt
npx playwright test tests/visual.spec.ts`)],
    expected: 'Playwright so ảnh mới với ảnh chuẩn của đúng project và nền tảng. Nếu CSS làm cụm nút lệch vị trí, mở cả ảnh chuẩn, ảnh mới và ảnh đánh dấu khác biệt trước khi quyết định cập nhật mẫu.',
  },
  a11y: {
    title: 'Đăng ký nhận tin bằng bàn phím và kiểm tra trạng thái sau khi gửi',
    context: 'Nhóm marketing vừa sửa biểu mẫu đăng ký. Hãy thử đi từ ô email đến nút đăng ký bằng Tab rồi gửi bằng Enter. Sau khi trang báo đã đăng ký, quét vùng này bằng axe để tìm những lỗi công cụ có thể phát hiện.',
    scenario: 'keyboard',
    prep: 'Trong bộ demo, cài thư viện quét bằng npm install -D @axe-core/playwright rồi lưu spec.',
    blocks: [specFile(`import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Dùng bàn phím hoàn tất form nhận bản tin', async ({ page }) => {
  await page.goto('/practice.html?scenario=keyboard');
  const email = page.getByLabel('Email nhận tin');
  await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await page.keyboard.type('qa@example.test');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Đăng ký' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Đã đăng ký nhận tin');

  const result = await new AxeBuilder({ page }).include('main').analyze();
  expect(result.violations).toEqual([]);
});`)],
    expected: 'Tiêu điểm phải đi từ ô email sang nút đăng ký. Nhấn Enter phải gửi được biểu mẫu và làm xuất hiện thông báo thành công. Nếu axe báo lỗi, mở violations để xem quy tắc và phần tử liên quan. Việc người dùng có nghe được thông báo qua trình đọc màn hình hay không cần được thử thủ công.',
  },
  matrix: {
    title: 'Chọn lớp kiểm thử cho đợt phát hành thay đổi giá',
    context: 'Nhóm có ít phút để kiểm tra mỗi PR và thêm một lượt chạy hồi quy trước khi phát hành. Hãy đưa trường hợp có thể thu sai tiền vào nhóm smoke. Dùng bộ test đầy đủ để kiểm tra cả các giá trị biên và khả năng tải lại danh mục khi dịch vụ gặp lỗi.',
    blocks: [block('Ma trận của đợt phát hành', `Rủi ro                          Ca trong bộ demo                    Tần suất
Sai tiền tại ngưỡng khuyến mãi  AC-01 · 500000 VND / SAVE10 (UI)    Mỗi PR
Sai kiểu giá hoặc trùng ID      AC-06 · hợp đồng danh mục (API)    Mỗi PR
Giảm sai khi dưới ngưỡng        AC-02 · 499999 VND / SAVE10 (UI)   Trước release
Mất danh mục sau lỗi dịch vụ    AC-05 · thử lại sau 503 (UI)       Trước release`),
    block('Terminal', `# Xem tên các ca trên PR và toàn bộ ca của đợt phát hành
npx playwright test tests/release.spec.ts --grep "@smoke" --list
npx playwright test tests/release.spec.ts --list

# Điều tra riêng rủi ro phục hồi khi dịch vụ lỗi
npx playwright test tests/release.spec.ts --grep "AC-05" --trace on`)],
    expected: 'Mỗi rủi ro trong bảng có tiêu chí, lớp kiểm tra và lịch chạy. Nếu chỉ chạy smoke, đội biết chính xác khả năng phục hồi sau 503 vẫn cần kiểm tra trước release.',
  },
  capstone: {
    title: 'Đặt hai sản phẩm và xác nhận giỏ sẵn sàng cho đơn tiếp theo',
    context: 'Sau khi sửa bước đặt hàng, nhóm nhận phản ánh rằng giỏ mới vẫn cộng cả tiền của đơn trước. Thử mua bàn phím và chuột, đặt đơn, rồi thêm tai nghe vào giỏ ngay trong cùng phiên.',
    scenario: 'shop',
    blocks: [exampleTest('Đơn thứ hai bắt đầu từ giỏ trống sau checkout', 'page', `
await page.goto('/practice.html?scenario=shop');
const total = page.getByTestId('total');
const checkout = page.getByRole('button', { name: 'Đặt hàng' });
await expect(checkout).toBeDisabled();

for (const name of ['Bàn phím cơ', 'Chuột không dây']) {
  const row = page.getByRole('listitem').filter({ hasText: name });
  await row.getByRole('button', { name: 'Thêm vào giỏ' }).click();
}
await expect(total).toHaveText('Tổng tiền: 1.070.000 ₫');
await checkout.click();
await expect(page.getByRole('status')).toHaveText('Đặt hàng thành công');
await expect(total).toHaveText('Tổng tiền: 0 ₫');
await expect(checkout).toBeDisabled();

const headset = page.getByRole('listitem').filter({ hasText: 'Tai nghe' });
await headset.getByRole('button', { name: 'Thêm vào giỏ' }).click();
await expect(total).toHaveText('Tổng tiền: 540.000 ₫');`)],
    expected: 'Đơn đầu có tổng 1.070.000 ₫. Đặt hàng xong, tổng phải về 0 và nút đặt hàng bị khóa. Khi thêm tai nghe cho lần mua tiếp theo, giỏ chỉ có 540.000 ₫. Kiểm tra ở từng bước giúp phân biệt lỗi cộng giá với lỗi giữ lại tiền của đơn trước.',
  },
  'release-project': {
    title: 'Bàn giao quyết định phát hành cho phiên bản có SAVE10',
    context: 'Bạn phụ trách kiểm thử một PR thay đổi cả quy tắc khuyến mãi lẫn cách tải danh mục. Trước khi duyệt, đồng đội cần biết những luồng chính nào đã được kiểm tra, còn phần nào phải chạy hồi quy và có thể xem kết quả ở đâu. Dùng tệp spec có sẵn trong bộ demo để chuẩn bị thông tin bàn giao.',
    blocks: [block('Terminal', `# Kiểm lại phạm vi, chạy gate nhanh rồi chạy đủ bốn nhóm rủi ro
npx playwright test tests/release.spec.ts --list
npx playwright test tests/release.spec.ts --grep "@smoke" --project=chromium
npx playwright test tests/release.spec.ts --project=chromium --trace retain-on-failure
npx playwright show-report`),
    block('Phiếu bàn giao để điền sau khi chạy', `Phiên bản / commit: điền mã của bản vừa kiểm tra.
Giá và khuyến mãi: AC-01 tại 500.000 và 500.001 ₫, AC-02 dưới ngưỡng, AC-03 mã sai.
Hoàn tiền: AC-04, nút phê duyệt theo vai trò trên UI mô phỏng.
Danh mục: AC-05 phục hồi sau 503, AC-06 kiểm tra hợp đồng dữ liệu.
Kết quả: ghi số đạt / trượt và liên kết HTML report của đúng lần chạy.
Quyết định: nếu ca sai tiền trượt, ghi case, số tiền thực nhận và điều kiện chạy lại.`)],
    expected: 'Tệp release.spec.ts trong bộ demo có bảy test, trong đó hai test mang nhãn smoke. Ghi kết quả của đúng phiên bản đã thử vào phiếu bàn giao. Ở phần hoàn tiền, nêu rõ bạn đã kiểm tra quyền trên giao diện mô phỏng.',
  },
};
