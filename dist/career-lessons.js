// Practice-oriented lessons added after comparing published course outlines with QA role requirements.
export const careerLessons = [
  ['git-workflow','start','Git, npm và quy trình review spec',16,
    'Automation test là mã nguồn của đội. Lockfile giúp máy phát triển và CI cài cùng cây dependency. Một pull request cần mô tả hành vi được kiểm tra, cách chạy lại và dữ liệu dành riêng cho test.',
    'Tạo nhánh trong một repo luyện tập. Chạy npm ci và chỉ định file spec cần kiểm tra. Xem git status, git diff và kiểm tra nội dung đã stage trước khi commit. Khi mở PR, ghi điều kiện test, kết quả và một lệnh tái hiện ngắn.',
    'Một thay đổi selector đi kèm nhiều thay đổi baseline khiến người review khó nhận ra hành vi nào đã đổi. Tách theo mục tiêu. Giữ file phiên đăng nhập, bí mật và trace có dữ liệu thật ngoài commit.',
    `git switch -c qa/checkout-boundary
npm ci
npx playwright test tests/release.spec.ts --project=chromium
git diff -- tests/release.spec.ts
git add tests/release.spec.ts
git diff --cached
git commit -m "test: cover coupon threshold"`,'git','discount','Terminal'],
  ['web-devtools','start','Đọc DOM và HTTP bằng DevTools',15,
    'Tab Elements hiển thị cấu trúc DOM và nhãn của control. Tab Network cho biết method, status, URL và payload. Console cho thấy lỗi phía client. Ghép ba góc nhìn để xác định bước hỏng trong một luồng E2E.',
    'Mở bài danh mục, chọn phản hồi 200 và gọi API. Tìm products.json trong Network, đối chiếu dữ liệu với danh sách render. Sau đó lặp lại với route mock trong Playwright Test để tập đọc lỗi 503 và kiểm tra thông báo trên UI.',
    'Chế độ lỗi của demo trình duyệt dựng phản hồi trong mã client, nên có thể không xuất hiện một request 503 thật trong DevTools. Với bài dùng page.route, gửi hành động thực thì Network và trace mới có request tương ứng.',
    `await page.goto('/practice.html?scenario=network');
const pending = page.waitForResponse(r =>
  r.url().endsWith('/api/products.json') && r.request().method() === 'GET');
await page.getByRole('button', { name: 'Gọi API' }).click();
expect((await pending).status()).toBe(200);
await expect(page.getByRole('status')).toHaveText('Đã tải 3 sản phẩm');`,'network','api-recovery'],
  ['responsive-locale','browser','Viewport, ngôn ngữ và múi giờ',17,
    'Viewport, locale và timezone ảnh hưởng đến menu, định dạng số và ngày. Device profiles mô phỏng nhiều thuộc tính như touch và kích thước màn hình. Chọn cấu hình theo người dùng thật và những điều kiện có khả năng thay đổi hành vi.',
    'Tạo một project desktop và một cấu hình điện thoại. Kiểm tra hành động người dùng cần thực hiện ở bề rộng hẹp. Cố định locale và timezone cho dữ liệu theo ngày. Đưa các biến thể định dạng thuần logic xuống unit test.',
    'Mobile emulation chạy trên engine trình duyệt được chọn. Những hành vi phụ thuộc bàn phím hệ thống, phần cứng hoặc app native cần kiểm tra trên thiết bị thật khi sản phẩm yêu cầu.',
    `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  projects: [{
    name: 'mobile-vi',
    use: { ...devices['iPhone 13'], locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' },
  }],
});`,'emulation','keyboard'],
  ['http-contract','api','Hợp đồng API và kiểm tra schema',20,
    'Hợp đồng API mô tả status, kiểu nội dung, trường dữ liệu và quy tắc nghiệp vụ mà client dựa vào. JSON hợp lệ vẫn có thể phá UI nếu đổi price từ số thành chuỗi hoặc bỏ trường id. OpenAPI hoặc JSON Schema có ích khi nhiều dịch vụ cần cùng một hợp đồng.',
    'Bắt đầu bằng một test GET với fixture request. Kiểm tra HTTP, content type, kiểu dữ liệu, giá không âm và tính duy nhất của ID. Thêm case request sai và lỗi quyền trong hệ thống test có hỗ trợ. Chạy một test tích hợp để phát hiện mock đã lệch với API thật.',
    'So khớp nguyên response với một JSON cố định rất dễ hỏng khi server thêm trường hợp lệ. Xác định đâu là trường bắt buộc, đâu là dữ liệu biến động và trường nào cần khoá đúng giá trị nghiệp vụ.',
    `const response = await request.get('/api/products.json');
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
expect(new Set(products.map(product => product.id)).size).toBe(products.length);`,'api','api-contract'],
  ['har-replay','api','Phát lại HAR để cô lập phụ thuộc',15,
    'HAR lưu đặc tả request và response đã ghi. Playwright có thể phát lại một nhóm request từ HAR để tạo điều kiện tái hiện lỗi hoặc chạy UI test với phản hồi ổn định. Cách này hữu ích khi cần giữ một cụm phản hồi liên quan.',
    'Ghi lưu lượng trên môi trường thử với dữ liệu giả, giới hạn URL cần ghi. Soát tệp và xoá dữ liệu phiên, header và nội dung nhạy cảm trước khi đưa vào repo. Phát lại theo endpoint cần thiết. Vẫn duy trì test tích hợp với dịch vụ thật cho hành vi quan trọng.',
    'Phát lại HAR cũ có thể giấu thay đổi schema. Dùng route.fulfill với phản hồi nhỏ khi chỉ cần một case rõ ràng. Khi cập nhật HAR, xem diff các request, body và giá trị nghiệp vụ trước khi chấp nhận.',
    `// Dùng fixture HAR đã ghi và được xem lại từ môi trường thử.
await page.routeFromHAR('fixtures/catalog.har', {
  url: '**/api/products.json',
  notFound: 'abort',
});
await page.goto('/practice.html?scenario=network');`,'mock','api-recovery'],
  ['graphql-contract','api','GraphQL responses và lỗi nghiệp vụ',15,
    'GraphQL có thể trả HTTP thành công đồng thời đưa lỗi vào trường errors. Một response có thể có cả data và errors khi một phần truy vấn thất bại. Kỳ vọng phải phản ánh chính sách của API và giao diện với dữ liệu một phần.',
    'Nếu dự án dùng GraphQL, test query với variables rõ ràng. Kiểm tra status HTTP theo hợp đồng, errors và các trường được yêu cầu. Với mutation, kiểm tra dữ liệu sau thao tác và dọn bản ghi. Thêm case dữ liệu một phần nếu client cần xử lý.',
    'Chỉ kiểm tra status 200 có thể bỏ sót truy vấn lỗi. Tránh dùng cùng fixture ghi cho nhiều worker khi chạy mutation. Ví dụ áp dụng cho hệ thống thử có schema trường product đã khai báo.',
    `const response = await request.post('/graphql', {
  data: {
    query: 'query Product($id: ID!) { product(id: $id) { id name } }',
    variables: { id: '1' },
  },
});
await expect(response).toBeOK();
const payload = await response.json();
expect(payload.errors).toBeUndefined();
expect(payload.data.product).toMatchObject({
  id: '1',
  name: expect.any(String),
});`,'graphql'],
  ['role-matrix','architecture','Ma trận vai trò và nhiều phiên đăng nhập',19,
    'Ma trận quyền mô tả vai trò nào được xem, tạo, chỉnh sửa hoặc phê duyệt từng loại tài nguyên. Dùng BrowserContext riêng cho từng phiên khi cần mô phỏng nhiều người. Một bài kiểm tra UI cho thấy điều khiển hiển thị đúng, còn test API xác nhận backend thực thi quyền.',
    'Viết hai dòng ma trận cho Người xem và Quản lý. Trong UI demo, xác minh hai trạng thái của nút phê duyệt. Với backend thực tế, dùng tài khoản thử có quyền tương ứng, gọi API trong môi trường cho phép và kiểm tra trạng thái dữ liệu sau yêu cầu bị từ chối.',
    'File storageState có thể chứa dữ liệu phiên đăng nhập. Tách theo vai trò và worker khi cần. Demo của Academy là mô phỏng phía client, vì vậy chỉ dùng nó để tập viết test hành vi UI.',
    `const approve = page.getByRole('button', { name: 'Phê duyệt hoàn tiền' });
await page.getByLabel('Vai trò thử nghiệm').selectOption('viewer');
await expect(approve).toBeDisabled();
await page.getByLabel('Vai trò thử nghiệm').selectOption('manager');
await expect(approve).toBeEnabled();`,'auth','permissions'],
  ['acceptance-criteria','work','Chuyển yêu cầu thành tiêu chí chấp nhận',18,
    'Tiêu chí chấp nhận mô tả điều kiện để một hành vi đáp ứng yêu cầu. Ghi rõ trạng thái trước, hành động và kết quả quan sát được. Đặt tên hoặc ID cho các quy tắc quan trọng để team có thể liên kết test với ticket và báo cáo lỗi.',
    'Đọc yêu cầu giảm giá, hỏi rõ giá trị tối thiểu có bao gồm chính ngưỡng hay không và cách làm tròn. Viết ví dụ giảm giá, thiếu điều kiện và mã sai. Chọn lớp kiểm tra cho mỗi ví dụ và xác định smoke case cần chạy trên pull request.',
    'Tên “Kiểm tra coupon” không cho biết điều kiện nào thất bại. Một rule nghiệp vụ cần dữ liệu ví dụ cụ thể, kết quả tính được và bằng chứng về nơi có thể quan sát.',
    `AC-01: SAVE10 giảm 10% khi tạm tính từ 500.000 ₫.
  Với 500.000 ₫, tổng thanh toán là 450.000 ₫.
AC-02: Dưới 500.000 ₫, giá giữ nguyên và UI báo chưa đạt ngưỡng.
AC-03: Với mã sai, giá giữ nguyên và UI báo mã không hợp lệ.

Smoke UI: AC-01
Kiểm tra quy tắc đầy đủ: unit hoặc API có dữ liệu theo từng case`,'istqb','discount','Văn bản'],
  ['boundaries','work','Phân vùng, giá trị biên và bảng quyết định',20,
    'Phân vùng tương đương gom đầu vào có cùng kỳ vọng xử lý. Kiểm thử biên tập trung vào điểm chuyển giữa các vùng. Bảng quyết định kết hợp nhiều điều kiện, chẳng hạn mã có đúng không và đơn có đạt ngưỡng không.',
    'Với quy tắc SAVE10, kiểm tra 499.999, 500.000 và 500.001 đồng. Đổi mã ở cùng một mức giá để cô lập điều kiện mã hợp lệ. Đặt từng case trong test riêng để report chỉ đúng dòng dữ liệu bị lỗi.',
    'Random dữ liệu khó tái hiện và có thể không chạm ngưỡng. Ghi giá trị chính xác vào tên test. Khi có ưu tiên giữa lỗi mã và lỗi ngưỡng, thống nhất bảng quyết định trước khi viết assertion.',
    `const cases = [
  ['499999', 'SAVE10', 'Đơn hàng chưa đạt 500.000 ₫', '499.999'],
  ['500000', 'SAVE10', 'Áp dụng mã SAVE10', '450.000'],
  ['500001', 'SAVE10', 'Áp dụng mã SAVE10', '450.001'],
  ['500000', 'WRONG', 'Mã ưu đãi không hợp lệ', '500.000'],
];

for (const [subtotal, code, status, total] of cases) {
  test(subtotal + ' / ' + code, async ({ page }) => {
    await page.goto('/practice.html?scenario=discount');
    await page.getByLabel('Tạm tính (VND)').fill(subtotal);
    await page.getByLabel('Mã ưu đãi').fill(code);
    await page.getByRole('button', { name: 'Áp dụng mã' }).click();
    await expect(page.getByRole('status')).toHaveText(status);
    await expect(page.getByTestId('payable')).toHaveText('Tổng thanh toán: ' + total + ' ₫');
  });
}`,'istqb','discount'],
  ['sql-verification','work','Đối chiếu dữ liệu bằng SQL chỉ đọc',15,
    'Trong dự án cho phép QA đọc database test, SQL giúp xác minh trạng thái lưu trữ hoặc điều tra nhiều bản ghi trùng sau một thao tác. Truy vấn theo ID do chính test tạo và giới hạn các cột cần đối chiếu.',
    'Bắt đầu bằng kết quả UI và hợp đồng API. Nếu cần điều tra sâu hơn, dùng quyền đọc trên database của môi trường thử và truy vấn mã đơn cụ thể. Chú ý replica có thể cập nhật chậm và chọn nguồn dữ liệu đúng cho kiểm tra.',
    'Đưa mọi cột nội bộ vào assertion khiến test phụ thuộc schema. Giữ phép kiểm database cho dữ liệu cần thiết và tránh lưu thông tin cá nhân hoặc dữ liệu thật vào artifacts.',
    `-- Ví dụ với schema orders ở môi trường thử.
SELECT order_number, status, total_vnd
FROM orders
WHERE order_number = 'QA-ORDER-001';`,'sql',undefined,'SQL'],
  ['failure-evidence','debug','Đọc lỗi trên CI và viết bằng chứng tái hiện',19,
    'Khi một lần chạy thất bại, xác định bước đầu tiên có kỳ vọng sai. Trace cung cấp ảnh DOM, thao tác, Network và Console. Một ghi chú điều tra hữu ích ghi commit, project, môi trường, số lần tái hiện và artifact cần mở.',
    'Chọn test đã fail trong HTML report. Xem trạng thái trước và sau thao tác, đối chiếu response với UI. Chạy lại đúng tên test trên cùng project. Phân loại vấn đề thành lỗi ứng dụng, dữ liệu, môi trường hoặc chính test rồi ghi bước sửa tiếp.',
    'Dùng một lần retry đỗ làm bằng chứng đã sửa có thể bỏ qua lỗi không đều. Kiểm tra nhiều lần sau khi sửa và ghi rõ thay đổi nào loại bỏ nguyên nhân. Soát ảnh và network logs trước khi chia sẻ ra ngoài đội.',
    `npx playwright test tests/release.spec.ts --project=chromium --repeat-each=5
npx playwright show-report
npx playwright show-trace path/to/trace.zip`,'trace','api-recovery','Terminal'],
  ['eventual-consistency','debug','Chờ trạng thái hội tụ với expect.poll',17,
    'Các hệ thống dùng hàng đợi hoặc cập nhật bất đồng bộ có thể trả trạng thái trung gian trước khi tác vụ hoàn tất. expect.poll đọc lại một giá trị cho đến khi điều kiện đạt trong thời hạn xác định.',
    'Dùng web-first assertion khi trạng thái đã có trong DOM. Với API trạng thái, dùng request GET không làm thay đổi dữ liệu bên trong callback poll. Đặt timeout theo cam kết của hệ thống. Xác nhận cuối cùng trên lớp thực sự sở hữu hành vi.',
    'Đưa POST tạo đơn hoặc click gửi biểu mẫu vào callback retry sẽ lặp tác động phụ. Tạo một lần, giữ ID rồi đọc trạng thái bằng bước riêng. Dùng timeout có giới hạn để CI phát hiện sự cố.',
    `// statusUrl là endpoint chỉ đọc của tác vụ vừa tạo.
await expect.poll(async () => {
  const response = await request.get(statusUrl);
  const result = await response.json();
  return result.state;
}, { timeout: 10_000, intervals: [250, 500, 1_000] }).toBe('completed');`,'assertions','api-recovery'],
  ['smoke-gates','ci','Tags, smoke suite và điều kiện chặn phát hành',18,
    'Tag giúp tách smoke kiểm tra luồng cốt lõi và regression kiểm tra rộng hơn. Một lần chạy trong CI có thể phân loại test đã đỗ, flaky hoặc thất bại. Đội cần quyết định nhóm nào chặn merge và cách xử lý flaky.',
    'Gắn @smoke cho vài hành vi có tác động lớn và chạy trên pull request. Chạy toàn bộ định kỳ. Dùng grep --list để rà đúng tập test. Lưu trace ở lần lỗi, và chỉ bật fail-on-flaky-tests cho suite đã có quy trình điều tra phù hợp.',
    'Nếu mọi test đều mang tag smoke, phản hồi sẽ chậm. Nếu test bị bỏ qua kéo dài mà thiếu chủ sở hữu và tiêu chí khôi phục, rủi ro mất độ phủ tăng theo thời gian.',
    `npx playwright test --grep "@smoke" --list
npx playwright test --grep "@smoke" --retries=1 --fail-on-flaky-tests
npx playwright test --project=chromium`,'annotations','discount','Terminal'],
  ['docker-ci','ci','Chạy Playwright trong Docker trên CI',18,
    'Image Playwright chứa browser và phụ thuộc hệ thống. npm ci vẫn cài Playwright Test theo lockfile trong project. Khớp phiên bản image với package giúp tránh lỗi báo thiếu browser executable hoặc khác biệt khi tạo ảnh baseline.',
    'Lấy phiên bản chính xác của @playwright/test từ lockfile. Chọn tag image chính thức trùng phiên bản. Chạy cùng suite trên CI và giữ HTML report, trace khi job thất bại. Trên máy local, cài browser của dự án bằng CLI nếu chạy ngoài container.',
    'Một tag image theo bản mới nhất có thể đổi giữa hai lần chạy. Nếu CI dùng Docker, xem lockfile và tag cùng lúc trong PR nâng phiên bản Playwright.',
    `# Khớp phiên bản image với package-lock.json trước khi chạy.
node -p "require('./package-lock.json').packages['node_modules/@playwright/test'].version"

# Trong runner đã dùng image Playwright tương ứng
npm ci
npx playwright test --project=chromium
npx playwright show-report`,'docker',undefined,'Terminal'],
  ['release-project','quality','Dự án đi làm: kiểm tra phát hành checkout',32,
    'Một bộ test phục vụ phát hành cần cho reviewer biết đã kiểm tra quy tắc gì, bằng chứng ở đâu và còn rủi ro nào. Bài tổng hợp có bốn trục: giá trị biên của mã giảm, phân quyền hoàn tiền, phục hồi khi API lỗi và hợp đồng dữ liệu danh mục.',
    'Tải bộ thực hành. Đọc tests/release.spec.ts và đối chiếu các case với tiêu chí chấp nhận. Chạy smoke, rồi chạy toàn bộ spec. Chép thử spec vào repo luyện tập, thêm case mã sai hoặc người xem thiếu quyền, và đính kèm báo cáo HTML trong bài PR mô phỏng.',
    'Điểm quan trọng của bài portfolio là giải thích cách tái hiện, dữ liệu và phạm vi. Demo role là UI mô phỏng. Nếu ứng dụng thật có backend, bổ sung bài kiểm tra quyền API và trạng thái dữ liệu trên môi trường được phép.',
    `npx playwright test tests/release.spec.ts --grep "@smoke"
npx playwright test tests/release.spec.ts
npx playwright show-report`,'practices','discount','Terminal'],
];
