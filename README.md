# Playwright Academy

Web học automation testing bằng tiếng Việt. Giao diện nằm trong `dist`. API tài khoản dùng chung giữa máy phát triển và Vercel ở `api/academy.js`.

## Chạy web ở máy

Dùng Node.js 22.16 trở lên. Từ thư mục `playwright-academy` chạy

```bash
npm ci
npm run dev
```

Mở http://localhost:4173. App demo trực tiếp nằm tại http://localhost:4173/practice.html?scenario=login.

### Tài khoản và dữ liệu học

Chọn **Đăng nhập → Đăng ký tài khoản** để tạo học viên bằng tên hiển thị, email và mật khẩu. Mỗi học viên lưu bài đã học, bài đánh dấu, bài lab, bản nháp và kết quả quiz vào database của mình. Đăng nhập trên thiết bị khác để mở lại tiến độ đã đồng bộ. Khách vẫn có thể học với tiến độ cũ trên trình duyệt. Khi đăng xuất, website trở lại dữ liệu khách trên máy đó.

Ở máy phát triển, ứng dụng tự tạo database SQLite ở `.data/academy.sqlite` trên lần truy cập API đầu tiên. Dữ liệu tồn tại khi khởi động lại server. Có thể chọn thư mục khác bằng `ACADEMY_DATA_DIR`.

### Cấp quyền quản trị

1. Đăng ký và đăng nhập tài khoản bạn muốn dùng làm admin.
2. Mở **Tài khoản** và sao chép **Mã tài khoản**.
3. Ở terminal trong repo, chạy lệnh sau với mã vừa sao chép.

```bash
npm run admin:grant -- <ma-tai-khoan>
```

4. Tải lại trang rồi mở **Quản trị** trong menu. Lệnh cấp quyền dùng database đang cấu hình cho terminal đó. Khi cấp quyền trên production, dùng thông tin kết nối production trên máy quản trị.

Quản trị viên xem lượt xem trang, số trình duyệt truy cập, số đăng ký mới theo 7 hoặc 30 ngày và tổng tài khoản. Mở **Thống kê từng ngày** để xem số liệu chi tiết theo UTC+7. Một lượt xem được ghi khi mở, tải lại hoặc chuyển trang học viện. Số trình duyệt được tính theo cookie riêng của website. Cùng một trình duyệt quay lại trong khoảng đã chọn chỉ tính một lần ở chỉ số này.

Trong **Tài khoản đăng ký**, admin có thể tìm theo tên hoặc email, chuyển trang, khóa hoặc mở khóa học viên và tạm dừng hoặc mở lại đăng ký mới. Khóa tài khoản thu hồi các phiên đăng nhập hiện tại. Sau khi mở khóa, học viên có thể đăng nhập lại và tiếp tục với tiến độ đã lưu.

### Dùng database chung trên Vercel

1. Tạo database libSQL trên Turso và lấy URL cùng database token có quyền ghi. [Hướng dẫn tạo database](https://docs.turso.tech/cli/db/create) · [Tạo database token](https://docs.turso.tech/cli/db/tokens/create)
2. Trong **Vercel → Project → Settings → Environment Variables**, thêm hai biến phía server là `TURSO_DATABASE_URL` và `TURSO_AUTH_TOKEN` cho Production. URL có dạng `libsql://ten-database.turso.io`. Nếu cần chạy Preview với dữ liệu thử, gán hai biến cho Preview trỏ tới database thử riêng. [Biến môi trường Vercel](https://vercel.com/docs/environment-variables)
3. Deploy phiên bản này từ Git hoặc redeploy sau khi thay đổi biến. Vercel phục vụ giao diện từ `dist` và API từ thư mục `api` ở gốc repo. Lần đầu mở API, ứng dụng tự tạo bảng trên database đã chọn.
4. Đăng ký trên tên miền Vercel, lấy mã tài khoản và cấp quyền với lệnh ở trên. Để CLI dùng đúng database, đặt hai biến tương ứng trong môi trường của terminal hoặc file `.env` cục bộ ở gốc repo. Lưu token trong phần cấu hình server; `.env` đã được loại khỏi Git và gói deploy.

Mật khẩu được băm bằng scrypt với salt riêng. Phiên đăng nhập dùng cookie HttpOnly và tự hết hạn sau 14 ngày. API kiểm tra quyền của quản trị viên trên database ở mỗi yêu cầu quản trị.

## Chạy các spec Playwright

```bash
npm ci
npx playwright install chromium
npm test
npx playwright show-report
```

Khi chạy từ repo, Playwright khởi động server ở cổng `4273` với database test trong thư mục tạm riêng để lượt truy cập thử và tài khoản thử không đi vào dữ liệu học viện. Có thể đặt `BASE_URL` thành origin phục vụ demo của bạn; các ca tự động tạo tài khoản và thay đổi quyền chỉ chạy với database test cục bộ. Dùng `npm test -- tests/practice.spec.ts` để chạy riêng các ví dụ học tập hoặc `npx playwright test --ui` để mở UI Mode.

Tải một spec từ phòng lab và đặt vào thư mục `tests` để tiếp tục chỉnh sửa. Bộ chạy trên web đọc tập con cú pháp mô tả trong nút **Cú pháp hỗ trợ**. Các bài popup và dialog chạy bằng Playwright Test để nhận sự kiện thật từ browser.

Trang **Đối chiếu khóa học** tổng hợp đề cương và kỹ năng nghề nghiệp theo nguồn gốc. Dự án luyện tập trong `tests/release.spec.ts` gồm quy tắc mã giảm giá, ma trận quyền trên UI và phục hồi API. Dùng `npm test -- tests/release.spec.ts --grep "@smoke"` để thử tập kiểm tra cho pull request. Bản ZIP trong **Tài liệu & Thuật ngữ** có thêm workflow CI mẫu.
