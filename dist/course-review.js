export const courseTracks = ['Cơ bản', 'Dùng trong dự án', 'Theo stack'];

export const courseCatalog = [
  {
    id:'ms-first', platform:'Microsoft Learn', title:'Build your first end-to-end test with Playwright', track:'Cơ bản',
    url:'https://learn.microsoft.com/en-us/training/modules/build-with-playwright/',
    topics:'Cài đặt, đọc cấu trúc spec, chạy test, xem report và sử dụng extension VS Code.',
    fit:'Phù hợp để làm quen với một dự án Playwright và đọc kết quả chạy lần đầu.',
  },
  {
    id:'ms-series', platform:'Microsoft Learn', title:'Getting started with end-to-end testing with Playwright', track:'Cơ bản',
    url:'https://learn.microsoft.com/en-us/shows/getting-started-with-end-to-end-testing-with-playwright/',
    topics:'Chuỗi bài giảng về cài đặt, viết và debug test, cùng một tập về chạy Playwright trong CI.',
    fit:'Phù hợp khi muốn xem luồng thao tác hoàn chỉnh trước khi tự dựng project.',
  },
  {
    id:'tau-intro', platform:'Test Automation University', title:'Introduction to Playwright', track:'Cơ bản',
    url:'https://testautomationu.applitools.com/playwright-intro/',
    topics:'TypeScript, cấu hình runner, Page Objects, báo cáo, UI Mode và visual regression với Applitools.',
    fit:'Hữu ích để học cấu trúc suite. Tích hợp Applitools phù hợp khi đội đang dùng công cụ đó.',
  },
  {
    id:'tau-advanced', platform:'Test Automation University', title:'Advanced Playwright', track:'Dùng trong dự án',
    url:'https://testautomationu.applitools.com/playwright-advanced/',
    topics:'Tái sử dụng phiên, Page Objects, fixtures, seed dữ liệu qua API, mock, visual regression và quan sát lỗi trong CI.',
    fit:'Sát công việc bảo trì suite, đặc biệt là rút ngắn setup và chuẩn hóa dữ liệu cho mỗi test.',
  },
  {
    id:'fem-playwright', platform:'Master.dev (Frontend Masters)', title:'Playwright: Automated Testing & AI Workflows', track:'Dùng trong dự án',
    url:'https://master.dev/courses/playwright/',
    topics:'Locators theo ngữ nghĩa, tái sử dụng auth, project dependencies, HAR và chặn request theo route.',
    fit:'Phần cô lập network và auth hữu ích khi nhiều test cần trạng thái ổn định. Nội dung về agent phù hợp với quy trình có người review.',
  },
  {
    id:'fcc-playwright', platform:'freeCodeCamp', title:'Software Testing with Playwright', track:'Cơ bản',
    url:'https://www.freecodecamp.org/news/software-testing-with-playwright',
    topics:'Tháp kiểm thử, TDD, cấu trúc test Playwright và bài tập trên ứng dụng thương mại điện tử.',
    fit:'Giúp người mới giải thích vì sao một số quy tắc nên kiểm tra bằng unit hoặc integration thay vì chạy hết qua UI.',
  },
  {
    id:'linkedin-playwright', platform:'LinkedIn Learning', title:'Learning Playwright', track:'Cơ bản',
    url:'https://www.linkedin.com/learning/learning-playwright',
    topics:'Thiết lập, viết, chạy, phân tích và debug bài test đầu tiên bằng Playwright.',
    fit:'Phù hợp cho QA thủ công đang chuyển sang automation và muốn một bài nhập môn có hướng dẫn.',
  },
  {
    id:'coursera-power', platform:'Coursera', title:'Playwright Power Techniques: Fast and Reliable Web Testing', track:'Dùng trong dự án',
    url:'https://www.coursera.org/learn/playwright-power-techniques-fast-and-reliable-web-testing',
    topics:'Browser contexts, phiên theo vai trò, tải tệp, workers, visual comparison, GitHub Actions hoặc GitLab CI.',
    fit:'Hữu ích khi đã biết viết test cơ bản và cần kiểm tra cùng suite ở nhiều cấu hình.',
  },
  {
    id:'coursera-python', platform:'Coursera', title:'Playwright Python and Pytest for Web Automation Testing', track:'Theo stack',
    url:'https://www.coursera.org/learn/packt-playwright-python-and-pytest-for-web-automation-testing-la7nu',
    topics:'Playwright Python, pytest fixtures, data-driven test, BDD và GitHub Actions.',
    fit:'Phù hợp khi repo hoặc vị trí dùng Python. Các khái niệm test design và isolation cũng áp dụng sang TypeScript.',
  },
  {
    id:'udemy-rsa', platform:'Udemy', title:'Playwright JS/TS Automation Testing from Scratch & Framework', track:'Dùng trong dự án',
    url:'https://www.udemy.com/course/playwright-tutorials-automation-testing/',
    topics:'JavaScript và TypeScript, web và API, network interception, framework, CI trong Docker, Cucumber và mobile emulation.',
    fit:'Phần UI, API và CI có giá trị rộng. Ưu tiên Cucumber khi nhóm có quy trình duyệt và duy trì kịch bản Gherkin.',
  },
  {
    id:'pw-labs', platform:'Playwright Labs', title:'Playwright Automation Training Tracks', track:'Theo stack',
    url:'https://playwrightlabs.com/courses.html',
    topics:'Các nhánh TypeScript, Python/pytest, Java/TestNG hoặc JUnit, C#/NUnit và kiểm thử API.',
    fit:'Dùng để đối chiếu runner và ngôn ngữ theo yêu cầu công việc. Nền tảng TypeScript giúp người mới tập trung vào một stack.',
  },
];

export const careerSignals = [
  {
    company:'Transcenda', role:'Automation QA Engineer (TypeScript)',
    url:'https://www.transcenda.com/careers/automation-qa-engineer-typescript',
    focus:'E2E bằng TypeScript, fixtures, test data, API tích hợp, test case và vận hành bộ test trong CI.',
  },
  {
    company:'JustMarkets', role:'QA Automation Engineer (Web)',
    url:'https://job-boards.greenhouse.io/justmarkets/jobs/5039509101',
    focus:'Kỹ thuật thiết kế test, REST, HTTP/JSON, SQL, Git, CI và phân loại lỗi.',
  },
  {
    company:'Fanatics Collectibles', role:'Senior QA Engineer',
    url:'https://job-boards.greenhouse.io/fanaticscollectibles/jobs/4516670009',
    focus:'Hợp đồng REST/GraphQL, phân quyền, dữ liệu độc lập, tình huống bất đồng bộ và smoke, regression, quality gate.',
  },
];

export const curriculumAudit = [
  ['E2E, locator và debug', 'Đã có cài đặt, locator, auto-wait, report và Trace Viewer.',
    'Thêm Git/PR, đọc DOM và Network, viewport và locale để xử lý luồng thực tế.', 'web-devtools'],
  ['Thiết kế test từ yêu cầu', 'Đã có test matrix theo rủi ro và ví dụ data-driven.',
    'Thêm tiêu chí chấp nhận, lớp tương đương, bảng quyết định và lab ngưỡng giảm giá.', 'boundaries'],
  ['API và dữ liệu kiểm thử', 'Đã có APIRequestContext, mocking, chờ response, seed và cleanup.',
    'Thêm test hợp đồng, phục hồi 503, HAR, GraphQL và SQL chỉ đọc theo stack.', 'http-contract'],
  ['Phiên, quyền và tính ổn định', 'Đã có storageState, fixtures, retries, timeout và Clock.',
    'Thêm ma trận vai trò và cách chờ tác vụ bất đồng bộ bằng expect.poll.', 'role-matrix'],
  ['Vận hành CI và bằng chứng', 'Đã có CI, chia shard và báo cáo.',
    'Thêm smoke gate, Docker, hướng dẫn tái hiện lỗi và một bộ spec theo ngữ cảnh phát hành.', 'release-project'],
];
