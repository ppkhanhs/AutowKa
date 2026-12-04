# Playwright Academy

Web học automation testing bằng tiếng Việt. Mã ứng dụng tĩnh nằm trong thư mục `dist`. Mọi tiến độ, điểm quiz và bài đánh dấu được lưu trong trình duyệt.

## Chạy web ở máy

Yêu cầu Node.js theo [tài liệu cài đặt Playwright](https://playwright.dev/docs/intro).

```bash
node server.mjs
```

Mở http://localhost:4173. App demo trực tiếp nằm tại http://localhost:4173/practice.html?scenario=login.

## Chạy các spec Playwright

```bash
npm ci
npx playwright install chromium
npm test
npx playwright show-report
```

Playwright tự khởi động server thử nghiệm nếu cổng `4173` chưa được sử dụng. Bạn cũng có thể đặt `BASE_URL` thành origin phục vụ demo của mình. Dùng `npm test -- tests/practice.spec.ts` để chạy riêng các ví dụ học tập hoặc `npx playwright test --ui` để mở UI Mode.

Tải một spec từ phòng lab và đặt vào thư mục `tests` để tiếp tục chỉnh sửa. Bộ chạy trên web đọc tập con cú pháp mô tả trong nút **Cú pháp hỗ trợ**. Các bài popup và dialog chạy bằng Playwright Test để nhận sự kiện thật từ browser.

Trang **Đối chiếu khóa học** tổng hợp đề cương và kỹ năng nghề nghiệp theo nguồn gốc. Dự án luyện tập trong `tests/release.spec.ts` gồm quy tắc mã giảm giá, ma trận quyền trên UI và phục hồi API. Dùng `npm test -- tests/release.spec.ts --grep "@smoke"` để thử tập kiểm tra cho pull request. Bản ZIP trong **Tài liệu & Thuật ngữ** có thêm workflow CI mẫu.
