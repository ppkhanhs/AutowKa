# Bộ demo Playwright Academy

Bộ này gồm trang demo cục bộ và các bài test mẫu về đăng nhập, giỏ hàng, iframe, hộp thoại, popup, tải tệp và API.

## Chạy test trên máy

Yêu cầu Node.js theo [tài liệu cài đặt Playwright](https://playwright.dev/docs/intro).

```bash
npm ci
npx playwright install chromium
npm test
npx playwright show-report
```

Playwright tự khởi động server demo. Để thao tác bằng tay, chạy `node server.mjs` rồi mở http://localhost:4173/practice.html?scenario=login. Thay `login` bằng `shop`, `dynamic`, `table`, `network`, `upload`, `frame`, `popup` hoặc `dialog` để khám phá tình huống tương ứng.

Bạn có thể tải spec từ lab trên Playwright Academy và đặt vào thư mục `tests`. Mở UI Mode với `npx playwright test --ui` để chọn test và theo dõi từng bước.

## Dự án đi làm

`tests/release.spec.ts` minh họa một bộ kiểm tra phát hành có các tiêu chí chấp nhận sau.

| Tiêu chí | Kỳ vọng |
| --- | --- |
| AC-01 | SAVE10 đủ ngưỡng và tổng thanh toán giảm 10% theo cách làm tròn đến đồng. |
| AC-02 | Dưới 500.000 ₫, tổng giữ nguyên và giao diện báo chưa đủ ngưỡng. |
| AC-03 | Mã sai, tổng giữ nguyên và giao diện báo mã không hợp lệ. |
| AC-04 | Người xem bị khóa nút và Quản lý có thể phê duyệt một lần trên demo. |
| AC-05 | Danh mục báo lỗi 503 và hiển thị đúng kết quả khi thử lại. |
| AC-06 | API danh mục trả JSON, giá không âm và ID hợp lệ, duy nhất. |

```bash
npx playwright test tests/release.spec.ts --grep "@smoke"
npx playwright test tests/release.spec.ts
npx playwright show-report
```

Bài thực hành PR mô phỏng gồm bảng case, lệnh tái hiện và một ghi chú giải thích cách đọc lỗi từ report hoặc trace. Để thử quy trình này, thay đổi kỳ vọng trong một case biên, chạy đúng spec và dùng report để lập ghi chú. Sau đó trả kỳ vọng về giá trị đúng và chạy lại.

Ứng dụng demo phân quyền trên UI. Một dự án dùng backend thật cần kiểm tra quyền và dữ liệu bằng tài khoản thử tại môi trường được phép.

Bản tải về có workflow mẫu trong `.github/workflows/playwright.yml`. Khi dùng bộ này làm repo luyện tập trên GitHub, pull request chạy nhóm `@smoke` và bạn có thể chạy toàn bộ suite từ **Actions → Playwright release checks → Run workflow**. Mở artifact `playwright-report` để xem báo cáo của job.
