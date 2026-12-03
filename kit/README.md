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
