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
    expected: 'Lần đầu cố ý đỏ. Trong trace của ca lỗi, chọn bước Thêm vào giỏ rồi xem snapshot và Expected/Received của tổng tiền. Dữ liệu niêm yết và giao diện đều là 750.000 ₫, nên ở tình huống này cần sửa kỳ vọng của test.',
  },
  flake: {
    title: 'Tái hiện ca báo cáo lúc xanh lúc đỏ khi máy CI bận',
    context: 'Một test cũ ngủ một giây rồi đọc kết quả đúng một lần. Demo hoàn tất tải sau khoảng 1,2 giây. Thay khoảng ngủ bằng điều kiện sẵn sàng, sau đó chạy lặp để tìm thêm bằng chứng.',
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
    context: 'Đội thống nhất báo cáo phải sẵn sàng trong vòng 4 giây kể từ lúc người dùng bấm tải. Spec giới hạn phép chờ trạng thái, đồng thời giữ thời gian đủ cho các bước còn lại.',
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
    expected: 'Khi bước tải treo, assertion báo trạng thái cuối cùng đã thấy và điều kiện 4 giây. Đây là ngân sách chờ của test chức năng; đo SLA hiệu năng cần phép đo có mốc bắt đầu và kết thúc riêng.',
  },
  clock: {
    title: 'Kiểm tra hai phía của mốc hẹn giờ mà không chờ thời gian thật',
    context: 'Demo lập lịch mở nút kết quả sau 1.200 mili giây. QA cần kiểm tra cả thời điểm ngay trước hạn và đúng thời điểm callback chạy.',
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
    expected: 'Ở 1.199 ms nút vẫn bị khóa, sau một mili giây mô phỏng tiếp theo nút mở. Cố định đồng hồ trước khi click giữ cho kết quả không phụ thuộc tốc độ máy chạy.',
  },
  'failure-evidence': {
    title: 'Viết ghi chú lỗi để đồng nghiệp tái hiện ngay từ PR',
    context: 'Ca AC-05 báo danh mục không phục hồi sau 503. Chạy đúng case, ghi trace cả khi xanh rồi phân biệt lỗi ở lần bấm thứ nhất với lỗi khi thử lại.',
    blocks: [block('Terminal', `npx playwright test tests/release.spec.ts --grep "AC-05" --project=chromium --trace on
npx playwright show-report
# Trong HTML report, mở AC-05 rồi chọn Trace.
# Ở tab Network, đối chiếu hai GET products.json với snapshot sau mỗi click.`),
    block('Ví dụ ghi nhận nếu tái hiện được lỗi', `Case: AC-05 · retry danh mục sau 503, Chromium.
Đầu vào: GET lần một trả 503, lần hai trả 200 với ba sản phẩm.
Mong đợi: Sau lần hai danh sách có ba dòng, thông báo lỗi được xóa.
Quan sát giả định: GET lần hai có ba sản phẩm, DOM vẫn chứa thông báo lỗi.
Bằng chứng cần gắn: Link run, commit và trace tại click lần hai.`)],
    expected: 'Trên demo hiện tại case đạt. Khi ghi ticket thật, thay phần quan sát giả định bằng dữ liệu của run cụ thể. Nếu chỉ có một GET, kiểm tra trước xem nút thử lại có nhận click hay không.',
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
    expected: 'Có một yêu cầu tạo tác vụ, có thể có nhiều lượt đọc. Case chỉ đạt khi tác vụ hoàn tất trong ngân sách chờ và số dòng xuất bằng ba.',
  },
  config: {
    title: 'Chạy cùng một ca checkout trên Chromium và Firefox',
    context: 'Một lỗi ở trang giỏ chỉ xuất hiện trên Firefox. Dùng hai project chạy cùng spec và cùng dữ liệu để có kết quả riêng theo engine mà vẫn dùng server của bộ demo.',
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
    expected: 'Report có hai kết quả cho cùng hành vi đặt hàng. Nếu chỉ Firefox lỗi, tên project và trace cho phép tái hiện trên đúng engine.',
  },
  pipeline: {
    title: 'Pull request thay logic giá phải có smoke report để review',
    context: 'Đội cho chạy hai ca smoke trong release.spec.ts trên mỗi PR. Reviewer cần đọc được HTML report ngay cả khi một assertion thất bại trên runner Linux.',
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
    expected: 'Job trả trạng thái theo kết quả test. Nếu một ca trượt, bước artifact vẫn chạy và reviewer tải checkout-smoke-report từ tab Actions. Có thể chọn smoke làm required check trong quy tắc bảo vệ nhánh của repo.',
  },
  shards: {
    title: 'Chia bộ phát hành thành hai phần và giữ đủ kết quả trong một report',
    context: 'Hai runner của CI mỗi máy chạy một nửa suite. Có thể mô phỏng cả hai trên máy Windows bằng cách giữ blob ZIP của từng lượt trước khi chạy lượt kế tiếp.',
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
    expected: 'Thư mục tạm có hai ZIP phân biệt theo shard. HTML report gộp chứa toàn bộ case của release.spec.ts. Trong CI, dùng tên artifact riêng cho mỗi shard và tải cả hai ZIP về job gộp.',
  },
  report: {
    title: 'Đọc được bước giỏ hàng bị sai ngay từ HTML report',
    context: 'Một lỗi checkout có thể nằm ở chọn hàng hoặc xác nhận đơn. Đặt tên từng bước theo nghiệp vụ và đính kèm số tiền UI thực sự hiển thị trước khi assert.',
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
    expected: 'Mở npx playwright show-report để xem hai bước. Tệp đính kèm chứa số tiền tại thời điểm kiểm tra, kể cả khi assertion giá làm dừng luồng trước bước đặt đơn.',
  },
  'smoke-gates': {
    title: 'Quyết định PR thay khuyến mãi có đủ điều kiện merge',
    context: 'Thời gian phản hồi PR có giới hạn. Đội chọn hai kiểm tra quan trọng nhất của bộ phát hành là đúng giá tại ngưỡng và đúng hợp đồng danh mục. Một test trượt ở lần đầu rồi xanh khi retry vẫn cần được điều tra.',
    blocks: [block('Terminal', `# Kiểm kê các case thực sự được chọn trước khi dùng làm gate
npx playwright test tests/release.spec.ts --grep "@smoke" --list

# Chính sách PR của ví dụ: flaky cũng làm job lỗi
npx playwright test tests/release.spec.ts --grep "@smoke" --retries=1 --fail-on-flaky-tests

# Chạy rộng hơn trước khi phát hành
npx playwright test tests/release.spec.ts --project=chromium
npx playwright show-report`)],
    expected: 'Bộ demo liệt kê hai ca smoke là AC-01 tại 500.000 ₫ và AC-06. Lệnh đầy đủ chạy cả trường hợp mã sai, ranh giới, vai trò và phục hồi sau 503. Dùng exit code của lệnh smoke làm trạng thái job.',
  },
  'docker-ci': {
    title: 'Tái hiện môi trường Chromium của CI trong container Linux',
    context: 'Spec xanh trên laptop nhưng runner báo thiếu browser executable sau khi nâng Playwright. Lấy phiên bản thực từ lockfile, sau đó dùng image cùng phiên bản và cài dependency dự án bên trong container.',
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
    context: 'Số tiền vẫn đúng nhưng nút đặt hàng bị đẩy xuống dòng sau đợt đổi font. Chụp riêng vùng tổng tiền và các nút ở một viewport cố định sau khi chọn một sản phẩm.',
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
    expected: 'Lần đối chiếu sau dùng baseline của đúng project và nền tảng. Nếu CSS làm lệch cụm nút, xem ảnh expected, actual và diff trong báo cáo trước khi quyết định cập nhật baseline.',
  },
  a11y: {
    title: 'Đăng ký nhận tin bằng bàn phím và kiểm tra trạng thái sau khi gửi',
    context: 'Đội marketing đổi giao diện form đăng ký. Người dùng bàn phím phải đi từ email tới đúng nút và gửi được bằng Enter. Quét thêm trạng thái thành công bằng axe để tìm lỗi tự động nhận diện được.',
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
    expected: 'Focus đi từ email sang nút, Enter gửi được form và thông báo thành công xuất hiện. Nếu axe báo lỗi, mở violations để tra rule và phần tử liên quan. Trải nghiệm đọc thông báo bằng screen reader cần thử thủ công.',
  },
  matrix: {
    title: 'Chọn lớp kiểm thử cho đợt phát hành thay đổi giá',
    context: 'QA có ít phút cho PR và một lượt regression trước release. Tập trung ca smoke vào rủi ro thu sai tiền, dùng bộ rộng hơn để kiểm tra điều kiện biên và gián đoạn danh mục.',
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
    context: 'Sau một lần sửa checkout, khách báo giỏ giữ lại số tiền đơn trước. Hãy đi hết vòng đời của một đơn gồm bàn phím và chuột rồi thử bắt đầu một đơn khác trong cùng phiên.',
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
    expected: 'Đơn đầu cộng đúng 1.070.000 ₫. Sau checkout tổng về 0, nút bị khóa, và giỏ mới chỉ tính 540.000 ₫ cho tai nghe. Ca này bắt được cả lỗi cộng tiền lẫn lỗi giữ dữ liệu của lần mua trước.',
  },
  'release-project': {
    title: 'Bàn giao quyết định phát hành cho phiên bản có SAVE10',
    context: 'Bạn phụ trách QA cho một PR thay logic khuyến mãi và tải danh mục. Người duyệt cần biết smoke nào đã chạy, regression còn gì và chứng cứ nào hỗ trợ quyết định. Dùng nguyên spec có sẵn trong bộ demo.',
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
    expected: 'Bộ demo hiện có bảy case trong release.spec.ts, trong đó hai case thuộc nhóm smoke. Phiếu bàn giao gắn kết quả với đúng phiên bản và nêu rõ phạm vi UI mô phỏng của phần hoàn tiền.',
  },
};
