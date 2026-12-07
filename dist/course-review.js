export const courseTracks = ['Cơ bản', 'Dùng trong dự án', 'Theo stack'];

export const courseCatalog = [
  {
    id:'ms-first', platform:'Microsoft Learn', title:'Build your first end-to-end test with Playwright', track:'Cơ bản',
    url:'https://learn.microsoft.com/en-us/training/modules/build-with-playwright/',
    topics:'Cài Playwright, đọc một tệp spec, chạy test, mở báo cáo và dùng tiện ích Playwright trong VS Code.',
    fit:'Nếu vừa mở một dự án Playwright lần đầu, bài này hướng dẫn bạn từ lúc cài đặt đến lúc đọc kết quả chạy.',
  },
  {
    id:'ms-series', platform:'Microsoft Learn', title:'Getting started with end-to-end testing with Playwright', track:'Cơ bản',
    url:'https://learn.microsoft.com/en-us/shows/getting-started-with-end-to-end-testing-with-playwright/',
    topics:'Chuỗi video hướng dẫn cài đặt, viết test và tìm lỗi. Có một tập riêng về cách chạy Playwright trên CI.',
    fit:'Bạn có thể xem trọn một lần thao tác trước khi tự tạo dự án.',
  },
  {
    id:'tau-intro', platform:'Test Automation University', title:'Introduction to Playwright', track:'Cơ bản',
    url:'https://testautomationu.applitools.com/playwright-intro/',
    topics:'TypeScript, cấu hình bộ chạy test, Page Object, báo cáo, UI Mode và so sánh ảnh giao diện với Applitools.',
    fit:'Dùng khóa này để học cách tổ chức một bộ test. Phần Applitools dành cho nhóm có dùng công cụ này để kiểm tra giao diện.',
  },
  {
    id:'tau-advanced', platform:'Test Automation University', title:'Advanced Playwright', track:'Dùng trong dự án',
    url:'https://testautomationu.applitools.com/playwright-advanced/',
    topics:'Dùng lại phiên đăng nhập, tổ chức Page Object và fixture, tạo dữ liệu qua API, giả lập phản hồi, so sánh ảnh giao diện và tìm lỗi trên CI.',
    fit:'Nếu đang bảo trì bộ test, bạn có thể áp dụng phần chuẩn bị dữ liệu để rút ngắn thời gian thiết lập và cho mỗi test một bộ dữ liệu nhất quán.',
  },
  {
    id:'fem-playwright', platform:'Master.dev (Frontend Masters)', title:'Playwright: Automated Testing & AI Workflows', track:'Dùng trong dự án',
    url:'https://master.dev/courses/playwright/',
    topics:'Tìm phần tử theo vai trò và tên, dùng lại phiên đăng nhập, đặt quan hệ phụ thuộc giữa các project, dùng HAR và chặn yêu cầu mạng bằng route.',
    fit:'Phần mạng và đăng nhập giúp các test bắt đầu với trạng thái ổn định. Phần về tác nhân AI phù hợp với quy trình có người kiểm tra lại kết quả.',
  },
  {
    id:'fcc-playwright', platform:'freeCodeCamp', title:'Software Testing with Playwright', track:'Cơ bản',
    url:'https://www.freecodecamp.org/news/software-testing-with-playwright',
    topics:'Tháp kiểm thử, TDD, cấu trúc test Playwright và bài tập trên ứng dụng thương mại điện tử.',
    fit:'Qua ví dụ mua hàng, người mới có thể giải thích quy tắc nào nên kiểm tra bằng unit test, quy tắc nào cần test tích hợp và khi nào cần đi qua giao diện.',
  },
  {
    id:'linkedin-playwright', platform:'LinkedIn Learning', title:'Learning Playwright', track:'Cơ bản',
    url:'https://www.linkedin.com/learning/learning-playwright',
    topics:'Thiết lập môi trường, viết và chạy test đầu tiên, đọc kết quả rồi tìm nguyên nhân khi test lỗi.',
    fit:'Khóa nhập môn có hướng dẫn cho người đã kiểm thử thủ công và muốn bắt đầu viết test tự động.',
  },
  {
    id:'coursera-power', platform:'Coursera', title:'Playwright Power Techniques: Fast and Reliable Web Testing', track:'Dùng trong dự án',
    url:'https://www.coursera.org/learn/playwright-power-techniques-fast-and-reliable-web-testing',
    topics:'Phiên trình duyệt theo vai trò, tải tệp, chạy nhiều worker, so sánh ảnh giao diện và chạy trên GitHub Actions hoặc GitLab CI.',
    fit:'Phù hợp khi bạn đã viết được test cơ bản và muốn chạy cùng bộ test với nhiều cấu hình.',
  },
  {
    id:'coursera-python', platform:'Coursera', title:'Playwright Python and Pytest for Web Automation Testing', track:'Theo stack',
    url:'https://www.coursera.org/learn/packt-playwright-python-and-pytest-for-web-automation-testing-la7nu',
    topics:'Dùng Playwright với Python, fixture của pytest, chạy test với nhiều bộ dữ liệu, BDD và GitHub Actions.',
    fit:'Chọn khóa này nếu dự án hoặc công việc yêu cầu Python. Cách thiết kế test và giữ các test độc lập vẫn áp dụng được khi chuyển sang TypeScript.',
  },
  {
    id:'udemy-rsa', platform:'Udemy', title:'Playwright JS/TS Automation Testing from Scratch & Framework', track:'Dùng trong dự án',
    url:'https://www.udemy.com/course/playwright-tutorials-automation-testing/',
    topics:'Kiểm thử web và API với JavaScript hoặc TypeScript, chặn yêu cầu mạng, tổ chức bộ khung kiểm thử, chạy CI trong Docker, dùng Cucumber và mô phỏng thiết bị di động.',
    fit:'Các phần giao diện, API và CI dùng được trong nhiều dự án. Nên ưu tiên phần Cucumber khi nhóm có người duyệt và duy trì các kịch bản Gherkin.',
  },
  {
    id:'pw-labs', platform:'Playwright Labs', title:'Playwright Automation Training Tracks', track:'Theo stack',
    url:'https://playwrightlabs.com/courses.html',
    topics:'Các nhánh TypeScript, Python/pytest, Java/TestNG hoặc JUnit, C#/NUnit và kiểm thử API.',
    fit:'Các lộ trình giúp bạn chọn ngôn ngữ và bộ chạy test theo công việc. Nếu mới bắt đầu, có thể theo nhánh TypeScript để làm quen với một bộ công cụ trước.',
  },
];

export const careerSignals = [
  {
    company:'Transcenda', role:'Automation QA Engineer (TypeScript)',
    url:'https://www.transcenda.com/careers/automation-qa-engineer-typescript',
    focus:'Viết test đầu cuối bằng TypeScript, chuẩn bị fixture và dữ liệu, kiểm tra tích hợp qua API, thiết kế ca kiểm thử và vận hành bộ test trên CI.',
  },
  {
    company:'JustMarkets', role:'QA Automation Engineer (Web)',
    url:'https://job-boards.greenhouse.io/justmarkets/jobs/5039509101',
    focus:'Kỹ thuật thiết kế test, REST, HTTP/JSON, SQL, Git, CI và phân loại lỗi.',
  },
  {
    company:'Fanatics Collectibles', role:'Senior QA Engineer',
    url:'https://job-boards.greenhouse.io/fanaticscollectibles/jobs/4516670009',
    focus:'Kiểm tra hợp đồng REST và GraphQL, phân quyền và các tác vụ bất đồng bộ. Dùng dữ liệu thử độc lập, chạy smoke test và test hồi quy, đặt điều kiện cho phép phát hành.',
  },
];

export const curriculumAudit = [
  ['E2E, locator và debug', 'Cài Playwright, tìm phần tử bằng locator, chờ giao diện, đọc báo cáo và dùng Trace Viewer.',
    'Dùng Git và pull request, xem DOM và thẻ Network, thử các kích thước màn hình và thiết lập ngôn ngữ.', 'web-devtools'],
  ['Thiết kế test từ yêu cầu', 'Lập bảng kiểm thử theo rủi ro và chạy cùng một kịch bản với nhiều bộ dữ liệu.',
    'Viết tiêu chí chấp nhận, chọn lớp tương đương, lập bảng quyết định và thử các đơn hàng sát ngưỡng giảm giá.', 'boundaries'],
  ['API và dữ liệu kiểm thử', 'Gọi API bằng APIRequestContext, giả lập và chờ phản hồi, tạo dữ liệu trước khi chạy rồi dọn sau khi thử.',
    'Kiểm tra hợp đồng API, thử tải lại sau lỗi 503, dùng HAR, kiểm tra GraphQL và đối chiếu dữ liệu bằng SQL chỉ đọc khi dự án cần.', 'http-contract'],
  ['Phiên, quyền và tính ổn định', 'Dùng storageState và fixture, chạy lại test, đặt thời gian chờ và điều khiển đồng hồ bằng Clock.',
    'Lập bảng quyền theo vai trò và chờ tác vụ bất đồng bộ hoàn tất bằng expect.poll.', 'role-matrix'],
  ['Vận hành CI và bằng chứng', 'Chạy test trên CI, chia bộ test thành các shard và xuất báo cáo.',
    'Dùng kết quả smoke test để quyết định có cho gộp mã, chạy test trong Docker, tái hiện lỗi và thực hành kiểm tra một bản phát hành.', 'release-project'],
];
